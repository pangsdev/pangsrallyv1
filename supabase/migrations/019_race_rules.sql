-- Race rules version (SIM_RULES in src/race/simulation.ts).
-- 1: pangolins curl into a ball after 2.4-3.6 s of running (every race so far).
-- 2: they run 100-150 m in the open pose first (Dec 2026).
-- A replay runs with the rules its race ran with, so old replays keep their result.
-- Apply BEFORE deploying the test-season function that writes this column.
alter table test_races add column if not exists sim smallint not null default 1;
