-- Database load fix (25 Dec 2026). The Nano database stopped answering for two days:
-- 1. Every `me` call rebuilt the whole season board (test_leaderboard aggregates every race entry)
--    to count the racers ahead: ~0.5 s each, ~80% of all database time.
-- 2. test_sessions held 1.39M rows (393 MB of a 536 MB database): scripted wallets sign in every
--    ~10 minutes, sessions last 30 days, nothing ever removed them.
-- 3. cron.job_run_details keeps one row per minute forever.
-- Apply BEFORE deploying the test-season function that reads test_leaderboard_snap.

-- The one-time session cleanup removes ~1.4M rows.
set statement_timeout = '15min';

-- 1. The board as a snapshot, rebuilt once a minute. Points show up to a minute after a race ends
--    on screen (they already wait for that), and `me` counts the racers ahead on ~550 rows.
create materialized view if not exists test_leaderboard_snap as select * from test_leaderboard;
create unique index if not exists test_leaderboard_snap_wallet on test_leaderboard_snap (wallet);
create index if not exists test_leaderboard_snap_order on test_leaderboard_snap (points desc, wins desc, last_race);
revoke all on test_leaderboard_snap from anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'pangs-leaderboard-snap';
select cron.schedule('pangs-leaderboard-snap', '* * * * *',
  $$ refresh materialized view concurrently test_leaderboard_snap; $$);

-- 2. Sessions: a wallet keeps its newest 5 (the function trims on every sign-in), expired ones go.
create index if not exists test_sessions_wallet_created on test_sessions (wallet, created_at desc);
delete from test_sessions s
using (
  select token_hash, row_number() over (partition by wallet order by created_at desc) as rn
  from test_sessions
) x
where x.token_hash = s.token_hash and (x.rn > 5 or s.expires_at < now());

select cron.unschedule(jobid) from cron.job where jobname = 'pangs-session-cleanup';
select cron.schedule('pangs-session-cleanup', '17 3 * * *',
  $$ delete from test_sessions where expires_at < now(); $$);

-- 3. Cron history: keep two days.
delete from cron.job_run_details where end_time < now() - interval '2 days';
select cron.unschedule(jobid) from cron.job where jobname = 'pangs-cron-history-cleanup';
select cron.schedule('pangs-cron-history-cleanup', '27 3 * * *',
  $$ delete from cron.job_run_details where end_time < now() - interval '2 days'; $$);
