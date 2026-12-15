-- Personal invite links have no limit (owner, 16 Dec 2026). The links made
-- with 5 places before this get the same 1,000,000 places as new ones
-- (PLAYER_INVITE_USES in src/race/testSeason.ts). Team codes are untouched.
update test_invite_codes set max_uses = 1000000 where owner_wallet is not null and max_uses < 1000000;
