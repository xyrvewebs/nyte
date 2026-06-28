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

-- Phase 0 NYTECoin redemption catalog seed. nytecoin_catalog_items has no
-- natural unique key, so guard each insert with a NOT EXISTS check
-- (keyed on category + name) to keep re-running this file idempotent.
insert into public.nytecoin_catalog_items (category, name, description, cost_coins)
select * from (values
  ('drinks',      'House cocktail',          'One signature cocktail at a partner venue.', 250),
  ('drinks',      'Bottle service pour',     'A pour from a partner venue''s bottle service.', 600),
  ('restaurants', '$25 dining credit',       'Credit toward a meal at a partner restaurant.', 1000),
  ('restaurants', '$50 dining credit',       'Credit toward a meal at a partner restaurant.', 1900),
  ('hotels',      '$50 hotel credit',        'Credit toward a stay at a partner hotel.', 2200),
  ('hotels',      'One night stay credit',   'A full night at a partner hotel.', 6000),
  ('rideshare',   '$15 rideshare credit',    'Credit for your next ride.', 700),
  ('rideshare',   '$30 rideshare credit',    'Credit for your next ride.', 1350),
  ('tickets',     'Event ticket credit',     'Credit toward a partner event ticket.', 1500),
  ('tickets',     'VIP event upgrade',       'Upgrade an event ticket to VIP access.', 3500),
  ('flights',     '$50 flight credit',       'Credit toward a partner airline booking.', 2400),
  ('flights',     '$150 flight credit',      'Credit toward a partner airline booking.', 6800),
  ('cruises',     'Cruise cabin credit',     'Credit toward a partner cruise cabin.', 9000),
  ('cruises',     'Cruise excursion credit', 'Credit toward an onboard cruise excursion.', 4000)
) as v(category, name, description, cost_coins)
where not exists (
  select 1 from public.nytecoin_catalog_items existing
  where existing.category = v.category and existing.name = v.name
);
