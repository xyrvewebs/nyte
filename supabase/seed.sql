-- Phase 0 tier_entitlements seed. Placeholder values standing in for PRD
-- §5.1's prose descriptions — sanity-check exact numbers before Phase 1
-- builds real UI/booking logic on top of these.
insert into public.tier_entitlements (tier, feature_key, value) values
  ('silver',   'discount_pct',         '5'),
  ('gold',     'discount_pct',         '10'),
  ('platinum', 'discount_pct',         '15'),
  ('diamond',  'discount_pct',         '20'),

  ('silver',   'nytecoin_multiplier',  '1.0'),
  ('gold',     'nytecoin_multiplier',  '2.0'),
  ('platinum', 'nytecoin_multiplier',  '3.0'),
  ('diamond',  'nytecoin_multiplier',  '5.0'),

  ('silver',   'reservation_priority', '"standard"'),
  ('gold',     'reservation_priority', '"priority"'),
  ('platinum', 'reservation_priority', '"concierge"'),
  ('diamond',  'reservation_priority', '"concierge"'),

  ('silver',   'concierge_access',     'false'),
  ('gold',     'concierge_access',     'false'),
  ('platinum', 'concierge_access',     'true'),
  ('diamond',  'concierge_access',     'true'),

  ('silver',   'event_eligibility',    '["public"]'),
  ('gold',     'event_eligibility',    '["public", "member_only"]'),
  ('platinum', 'event_eligibility',    '["public", "member_only", "platinum_exclusive"]'),
  ('diamond',  'event_eligibility',    '["public", "member_only", "platinum_exclusive", "diamond_exclusive"]')
on conflict (tier, feature_key) do update set value = excluded.value;
