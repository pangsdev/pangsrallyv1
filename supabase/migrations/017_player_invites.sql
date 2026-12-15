-- Personal invite links: every Beta racer gets one code of their own
-- (INVITE_PLACES places, src/race/testSeason.ts). Friends who join with it are
-- in test_players.invite_code as before; the Scout badges count the ones who
-- have finished a race. Team codes keep owner_wallet null.
alter table test_invite_codes add column if not exists owner_wallet text;
create unique index if not exists test_invite_codes_owner on test_invite_codes (owner_wallet) where owner_wallet is not null;
create index if not exists test_players_invite_code on test_players (invite_code);
