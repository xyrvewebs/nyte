-- Development seed: 28 sample vendors with store items across all 6 categories.
-- Intentionally no owner_id — these are admin-curated venues for local dev/demo.
-- Photo URLs use picsum.photos (deterministic by seed string, no API key needed).

do $$
declare
  v_velvet         uuid;
  v_obsidian       uuid;
  v_blackcat       uuid;
  v_summit         uuid;
  v_haven          uuid;
  v_eclipse        uuid;
  v_saison         uuid;
  v_omakase        uuid;
  v_roast          uuid;
  v_oro            uuid;
  v_botanica       uuid;
  v_nakamura       uuid;
  v_marlowe        uuid;
  v_grandvela      uuid;
  v_meridian       uuid;
  v_harborview     uuid;
  v_studionoir     uuid;
  v_ritual         uuid;
  v_atelier        uuid;
  v_aura           uuid;
  v_prestige       uuid;
  v_cavalier       uuid;
  v_altitude       uuid;
  v_gallery22      uuid;
  v_terrace        uuid;
  v_vault          uuid;
  v_luminary       uuid;
  v_circuit        uuid;

  nightlife_hours  jsonb := '{"tuesday":{"open":"20:00","close":"03:00"},"wednesday":{"open":"20:00","close":"03:00"},"thursday":{"open":"20:00","close":"03:00"},"friday":{"open":"18:00","close":"04:00"},"saturday":{"open":"18:00","close":"04:00"},"sunday":{"open":"18:00","close":"02:00"}}';
  club_hours       jsonb := '{"friday":{"open":"22:00","close":"05:00"},"saturday":{"open":"22:00","close":"05:00"}}';
  restaurant_hours jsonb := '{"monday":{"open":"17:30","close":"23:00"},"tuesday":{"open":"17:30","close":"23:00"},"wednesday":{"open":"17:30","close":"23:00"},"thursday":{"open":"17:30","close":"23:00"},"friday":{"open":"17:30","close":"23:30"},"saturday":{"open":"12:00","close":"23:30"},"sunday":{"open":"12:00","close":"22:00"}}';
  omakase_hours    jsonb := '{"monday":{"open":"18:00","close":"22:00"},"tuesday":{"open":"18:00","close":"22:00"},"wednesday":{"open":"18:00","close":"22:00"},"thursday":{"open":"18:00","close":"22:00"},"friday":{"open":"18:00","close":"22:30"},"saturday":{"open":"18:00","close":"22:30"}}';
  allday_hours     jsonb := '{"monday":{"open":"00:00","close":"23:59"},"tuesday":{"open":"00:00","close":"23:59"},"wednesday":{"open":"00:00","close":"23:59"},"thursday":{"open":"00:00","close":"23:59"},"friday":{"open":"00:00","close":"23:59"},"saturday":{"open":"00:00","close":"23:59"},"sunday":{"open":"00:00","close":"23:59"}}';
  salon_hours      jsonb := '{"monday":{"open":"09:00","close":"20:00"},"tuesday":{"open":"09:00","close":"20:00"},"wednesday":{"open":"09:00","close":"20:00"},"thursday":{"open":"09:00","close":"20:00"},"friday":{"open":"09:00","close":"20:00"},"saturday":{"open":"09:00","close":"19:00"}}';
  spa_hours        jsonb := '{"monday":{"open":"09:00","close":"21:00"},"tuesday":{"open":"09:00","close":"21:00"},"wednesday":{"open":"09:00","close":"21:00"},"thursday":{"open":"09:00","close":"21:00"},"friday":{"open":"09:00","close":"21:00"},"saturday":{"open":"09:00","close":"21:00"},"sunday":{"open":"10:00","close":"20:00"}}';
  events_hours     jsonb := '{"thursday":{"open":"19:00","close":"02:00"},"friday":{"open":"19:00","close":"03:00"},"saturday":{"open":"19:00","close":"03:00"}}';
begin

  -- ─── Nightlife ───────────────────────────────────────────────────────────

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Velvet Rooftop', 'nightlife',
    array['gold','platinum','diamond']::public.tier[],
    nightlife_hours,
    array[
      'https://picsum.photos/seed/velvet-1/800/533',
      'https://picsum.photos/seed/velvet-2/800/533'
    ],
    'verified')
  returning id into v_velvet;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Obsidian', 'nightlife',
    array['platinum','diamond']::public.tier[],
    club_hours,
    array[
      'https://picsum.photos/seed/obsidian-1/800/533',
      'https://picsum.photos/seed/obsidian-2/800/533'
    ],
    'verified')
  returning id into v_obsidian;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('The Black Cat', 'nightlife',
    array['silver','gold','platinum','diamond']::public.tier[],
    nightlife_hours,
    array[
      'https://picsum.photos/seed/blackcat-1/800/533',
      'https://picsum.photos/seed/blackcat-2/800/533'
    ],
    'verified')
  returning id into v_blackcat;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Summit Sky Bar', 'nightlife',
    array['gold','platinum','diamond']::public.tier[],
    nightlife_hours,
    array[
      'https://picsum.photos/seed/summit-1/800/533',
      'https://picsum.photos/seed/summit-2/800/533'
    ],
    'verified')
  returning id into v_summit;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Haven Social Club', 'nightlife',
    array['silver','gold','platinum','diamond']::public.tier[],
    nightlife_hours,
    array[
      'https://picsum.photos/seed/haven-1/800/533',
      'https://picsum.photos/seed/haven-2/800/533'
    ],
    'verified')
  returning id into v_haven;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Eclipse', 'nightlife',
    array['diamond']::public.tier[],
    club_hours,
    array[
      'https://picsum.photos/seed/eclipse-1/800/533',
      'https://picsum.photos/seed/eclipse-2/800/533'
    ],
    'verified')
  returning id into v_eclipse;

  -- ─── Restaurants ─────────────────────────────────────────────────────────

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Saison', 'restaurant',
    array['silver','gold','platinum','diamond']::public.tier[],
    restaurant_hours,
    array[
      'https://picsum.photos/seed/saison-1/800/533',
      'https://picsum.photos/seed/saison-2/800/533'
    ],
    'verified')
  returning id into v_saison;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Omakase 17', 'restaurant',
    array['gold','platinum','diamond']::public.tier[],
    omakase_hours,
    array[
      'https://picsum.photos/seed/omakase-1/800/533',
      'https://picsum.photos/seed/omakase-2/800/533'
    ],
    'verified')
  returning id into v_omakase;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('The Roast', 'restaurant',
    array['silver','gold','platinum','diamond']::public.tier[],
    restaurant_hours,
    array[
      'https://picsum.photos/seed/theroast-1/800/533',
      'https://picsum.photos/seed/theroast-2/800/533'
    ],
    'verified')
  returning id into v_roast;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Oro', 'restaurant',
    array['platinum','diamond']::public.tier[],
    omakase_hours,
    array[
      'https://picsum.photos/seed/oro-1/800/533',
      'https://picsum.photos/seed/oro-2/800/533'
    ],
    'verified')
  returning id into v_oro;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Botanica', 'restaurant',
    array['silver','gold','platinum','diamond']::public.tier[],
    restaurant_hours,
    array[
      'https://picsum.photos/seed/botanica-1/800/533',
      'https://picsum.photos/seed/botanica-2/800/533'
    ],
    'verified')
  returning id into v_botanica;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Nakamura', 'restaurant',
    array['gold','platinum','diamond']::public.tier[],
    omakase_hours,
    array[
      'https://picsum.photos/seed/nakamura-1/800/533',
      'https://picsum.photos/seed/nakamura-2/800/533'
    ],
    'verified')
  returning id into v_nakamura;

  -- ─── Hotels ──────────────────────────────────────────────────────────────

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('The Marlowe', 'hotel',
    array['gold','platinum','diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/marlowe-1/800/533',
      'https://picsum.photos/seed/marlowe-2/800/533'
    ],
    'verified')
  returning id into v_marlowe;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Grand Vela', 'hotel',
    array['silver','gold','platinum','diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/grandvela-1/800/533',
      'https://picsum.photos/seed/grandvela-2/800/533'
    ],
    'verified')
  returning id into v_grandvela;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('The Meridian', 'hotel',
    array['platinum','diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/meridian-1/800/533',
      'https://picsum.photos/seed/meridian-2/800/533'
    ],
    'verified')
  returning id into v_meridian;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Harborview Inn', 'hotel',
    array['silver','gold','platinum','diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/harborview-1/800/533',
      'https://picsum.photos/seed/harborview-2/800/533'
    ],
    'verified')
  returning id into v_harborview;

  -- ─── Beauty ──────────────────────────────────────────────────────────────

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Studio Noir', 'beauty',
    array['silver','gold','platinum','diamond']::public.tier[],
    salon_hours,
    array[
      'https://picsum.photos/seed/studionoir-1/800/533',
      'https://picsum.photos/seed/studionoir-2/800/533'
    ],
    'verified')
  returning id into v_studionoir;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('The Ritual Spa', 'beauty',
    array['gold','platinum','diamond']::public.tier[],
    spa_hours,
    array[
      'https://picsum.photos/seed/ritual-1/800/533',
      'https://picsum.photos/seed/ritual-2/800/533'
    ],
    'verified')
  returning id into v_ritual;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Atelier Beauty', 'beauty',
    array['silver','gold','platinum','diamond']::public.tier[],
    salon_hours,
    array[
      'https://picsum.photos/seed/atelier-1/800/533',
      'https://picsum.photos/seed/atelier-2/800/533'
    ],
    'verified')
  returning id into v_atelier;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Aura Wellness', 'beauty',
    array['platinum','diamond']::public.tier[],
    spa_hours,
    array[
      'https://picsum.photos/seed/aura-1/800/533',
      'https://picsum.photos/seed/aura-2/800/533'
    ],
    'verified')
  returning id into v_aura;

  -- ─── Transportation ──────────────────────────────────────────────────────

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Prestige Rides', 'transportation',
    array['silver','gold','platinum','diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/prestige-1/800/533',
      'https://picsum.photos/seed/prestige-2/800/533'
    ],
    'verified')
  returning id into v_prestige;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Cavalier Limo', 'transportation',
    array['gold','platinum','diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/cavalier-1/800/533',
      'https://picsum.photos/seed/cavalier-2/800/533'
    ],
    'verified')
  returning id into v_cavalier;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Altitude Charters', 'transportation',
    array['diamond']::public.tier[],
    allday_hours,
    array[
      'https://picsum.photos/seed/altitude-1/800/533',
      'https://picsum.photos/seed/altitude-2/800/533'
    ],
    'verified')
  returning id into v_altitude;

  -- ─── Events ──────────────────────────────────────────────────────────────

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Gallery 22', 'events',
    array['silver','gold','platinum','diamond']::public.tier[],
    events_hours,
    array[
      'https://picsum.photos/seed/gallery22-1/800/533',
      'https://picsum.photos/seed/gallery22-2/800/533'
    ],
    'verified')
  returning id into v_gallery22;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('The Terrace', 'events',
    array['gold','platinum','diamond']::public.tier[],
    events_hours,
    array[
      'https://picsum.photos/seed/terrace-1/800/533',
      'https://picsum.photos/seed/terrace-2/800/533'
    ],
    'verified')
  returning id into v_terrace;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Vault Events', 'events',
    array['silver','gold','platinum','diamond']::public.tier[],
    events_hours,
    array[
      'https://picsum.photos/seed/vault-1/800/533',
      'https://picsum.photos/seed/vault-2/800/533'
    ],
    'verified')
  returning id into v_vault;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Luminary', 'events',
    array['platinum','diamond']::public.tier[],
    events_hours,
    array[
      'https://picsum.photos/seed/luminary-1/800/533',
      'https://picsum.photos/seed/luminary-2/800/533'
    ],
    'verified')
  returning id into v_luminary;

  insert into public.vendors (name, category, tier_eligibility, hours, photo_urls, kyb_status)
  values ('Circuit', 'events',
    array['silver','gold','platinum','diamond']::public.tier[],
    events_hours,
    array[
      'https://picsum.photos/seed/circuit-1/800/533',
      'https://picsum.photos/seed/circuit-2/800/533'
    ],
    'verified')
  returning id into v_circuit;

  -- ─── Store items ─────────────────────────────────────────────────────────

  -- Velvet Rooftop
  insert into public.store_items (vendor_id, name, description, price) values
    (v_velvet, 'Rooftop Table (2 guests)', 'Reserved rooftop table with welcome cocktails. Thu–Sat only.', 150.00),
    (v_velvet, 'VIP Booth Package', 'Private booth, bottle service, and dedicated host. Fri–Sat.', 750.00),
    (v_velvet, 'Signature Cocktail Flight', '5 house cocktails curated by our bar director.', 75.00),
    (v_velvet, 'Sunset Hour Reserve', 'Pre-opening access at golden hour, before doors open to general admission.', 95.00);

  -- Obsidian
  insert into public.store_items (vendor_id, name, description, price) values
    (v_obsidian, 'Platinum Entry Pass', 'Priority entry with coat check and welcome drink. Fri–Sat.', 120.00),
    (v_obsidian, 'VIP Table Reservation', 'Private table, 2 bottles, dedicated concierge service.', 1800.00),
    (v_obsidian, 'Main Room Bottle Service', 'Premium bottle service on the main floor, minimum spend applies.', 600.00);

  -- The Black Cat
  insert into public.store_items (vendor_id, name, description, price) values
    (v_blackcat, 'Jazz Night Table', 'Reserved table for 2 with live jazz performance.', 85.00),
    (v_blackcat, 'Late Night Tasting', 'Guided whiskey and cocktail tasting after the 11pm set.', 65.00),
    (v_blackcat, 'Private Listening Room', 'Book the intimate back room for a private set (up to 8 guests).', 400.00),
    (v_blackcat, 'Cocktail Masterclass', '90-minute class with our head bartender. Tue/Wed only.', 110.00);

  -- Summit Sky Bar
  insert into public.store_items (vendor_id, name, description, price) values
    (v_summit, 'Skyline Table (4 guests)', 'Floor-to-ceiling window table with panoramic city views.', 200.00),
    (v_summit, 'Champagne Brunch Package', 'Weekend brunch with free-flow champagne for 2.', 180.00),
    (v_summit, 'Private Terrace Hour', 'Exclusive terrace access for 45 minutes, 6 guests max.', 350.00);

  -- Haven Social Club
  insert into public.store_items (vendor_id, name, description, price) values
    (v_haven, 'Monthly Social Pass', 'Unlimited entry for 30 days with 2 guest passes.', 250.00),
    (v_haven, 'Private Event Room (2h)', '2-hour exclusive use of the event room. Up to 20 guests.', 500.00),
    (v_haven, 'Welcome Cocktail Package', 'Pre-event cocktail package for up to 10 guests.', 95.00),
    (v_haven, 'Dinner & Lounge Bundle', '3-course dinner followed by lounge access until close.', 145.00);

  -- Eclipse
  insert into public.store_items (vendor_id, name, description, price) values
    (v_eclipse, 'Diamond Access Pass', 'All-inclusive pass with priority entry and premium open bar.', 500.00),
    (v_eclipse, 'Celestial Suite', 'Private second-floor suite with panoramic dance floor views. 6 guests.', 4500.00),
    (v_eclipse, 'Prestige Bottle Package', '2 premium bottles, private table, dedicated host.', 2200.00);

  -- Saison
  insert into public.store_items (vendor_id, name, description, price) values
    (v_saison, 'Tasting Menu (2 guests)', '7-course seasonal tasting menu for two, wine pairing optional.', 320.00),
    (v_saison, 'Chef''s Table Experience', 'Kitchen counter seats, interact with the team during service.', 280.00),
    (v_saison, 'Wine Pairing Add-on', 'Sommelier-selected pairing for the full tasting menu.', 120.00),
    (v_saison, 'Private Dining Room (8)', '8-person private room with bespoke menu.', 1200.00),
    (v_saison, 'Weekend Brunch for 2', '3-course brunch with welcome mimosas.', 140.00);

  -- Omakase 17
  insert into public.store_items (vendor_id, name, description, price) values
    (v_omakase, 'Omakase Seat — Standard', '17-course omakase by Chef Tanaka. Mon–Thu.', 285.00),
    (v_omakase, 'Omakase Seat — Premium', 'Full 22-course experience with sake pairing. Fri–Sat only.', 420.00),
    (v_omakase, 'Private Counter (4 seats)', 'Exclusive 4-seat counter with private chef experience.', 1400.00);

  -- The Roast
  insert into public.store_items (vendor_id, name, description, price) values
    (v_roast, 'Prime Ribeye (40 oz)', 'Dry-aged 40oz prime bone-in ribeye, serves 2. With two sides.', 175.00),
    (v_roast, 'Wagyu Tasting Flight', '3-cut A5 wagyu tasting with truffle sauce and accompaniments.', 225.00),
    (v_roast, 'Steakhouse Table for 4', 'Reserved table with bread service and a shared appetizer platter.', 95.00),
    (v_roast, 'Sunday Roast for 2', 'Slow-roasted Sunday special with Yorkshire pudding and all sides.', 110.00);

  -- Oro
  insert into public.store_items (vendor_id, name, description, price) values
    (v_oro, 'Degustation Menu (2)', '9-course Italian degustation with Barolo pairing. Wed–Sat.', 480.00),
    (v_oro, 'Truffled Pasta Masterclass', 'Make fresh pasta with white truffle with our chef. Thu afternoons.', 220.00),
    (v_oro, 'Private Cantina Table', 'Wine cellar dining room for 2, bespoke 5-course menu.', 650.00);

  -- Botanica
  insert into public.store_items (vendor_id, name, description, price) values
    (v_botanica, 'Farm Table Dinner for 2', '5-course seasonal menu, entirely sourced from partner farms.', 190.00),
    (v_botanica, 'Weekend Forager''s Brunch', '3-course brunch featuring foraged ingredients and natural wines.', 105.00),
    (v_botanica, 'Garden Tasting (4 guests)', 'Outdoor table tasting for groups of four. Summer season only.', 360.00),
    (v_botanica, 'Herb & Cocktail Workshop', 'Learn to craft botanical cocktails using kitchen garden herbs.', 85.00);

  -- Nakamura
  insert into public.store_items (vendor_id, name, description, price) values
    (v_nakamura, 'Kaiseki Dinner — 8 Courses', 'Traditional Japanese kaiseki following the seasonal calendar.', 310.00),
    (v_nakamura, 'Sake Pairing Journey', 'Curated sake pairing alongside the full kaiseki menu.', 140.00),
    (v_nakamura, 'Private Tatami Room', 'Authentic tatami dining room, up to 6 guests, full kaiseki service.', 1100.00);

  -- The Marlowe
  insert into public.store_items (vendor_id, name, description, price) values
    (v_marlowe, 'Deluxe King Room (1 night)', 'Luxury king room with city views and evening turndown service.', 480.00),
    (v_marlowe, 'Signature Suite (1 night)', 'Corner suite with sitting room, butler service, and welcome champagne.', 1200.00),
    (v_marlowe, 'Spa & Stay Package', 'Deluxe room + 90-min couples massage + in-room breakfast.', 850.00),
    (v_marlowe, 'Date Night Package', 'Deluxe room, champagne, in-room dinner for 2, late checkout.', 680.00);

  -- Grand Vela
  insert into public.store_items (vendor_id, name, description, price) values
    (v_grandvela, 'Classic Room (1 night)', 'Elegantly appointed room with premium amenities.', 320.00),
    (v_grandvela, 'Grand Suite (1 night)', 'Full suite with ocean-facing views and personal butler.', 890.00),
    (v_grandvela, 'All-Inclusive Weekend', '2 nights all-inclusive with dining, spa credits, and activities.', 1400.00),
    (v_grandvela, 'Rooftop Poolside Day Pass', 'Full day rooftop pool access with food & beverage credit.', 120.00);

  -- The Meridian
  insert into public.store_items (vendor_id, name, description, price) values
    (v_meridian, 'Meridian Suite (1 night)', 'Signature suite with panoramic terrace, in-room bar, and concierge.', 2400.00),
    (v_meridian, 'Presidential Suite Weekend', 'Two-night Presidential Suite with private chef and 24/7 service.', 8500.00),
    (v_meridian, 'Spa Immersion Day', 'Full-day spa package: hydrotherapy, four treatments, lunch.', 750.00);

  -- Harborview Inn
  insert into public.store_items (vendor_id, name, description, price) values
    (v_harborview, 'Harbor Room (1 night)', 'Boutique room with direct harbor views and breakfast.', 290.00),
    (v_harborview, 'Loft Suite (1 night)', 'Two-floor loft with private terrace overlooking the water.', 560.00),
    (v_harborview, 'Waterfront Dinner Package', 'Room + 4-course waterfront dinner for 2.', 480.00);

  -- Studio Noir
  insert into public.store_items (vendor_id, name, description, price) values
    (v_studionoir, 'Signature Haircut & Style', 'Precision cut and blow-dry by a senior stylist.', 95.00),
    (v_studionoir, 'Color Treatment (Full)', 'Full color service including toner and styling.', 220.00),
    (v_studionoir, 'Balayage Package', 'Hand-painted balayage with gloss treatment and style.', 310.00),
    (v_studionoir, 'Bridal Hair Trial', '90-minute bridal hair trial with 2 looks.', 185.00),
    (v_studionoir, 'Scalp & Glow Treatment', 'Deep cleanse scalp ritual followed by a glossing treatment.', 130.00);

  -- The Ritual Spa
  insert into public.store_items (vendor_id, name, description, price) values
    (v_ritual, 'Signature 90-min Massage', 'Custom-blended full-body massage using house botanical oils.', 195.00),
    (v_ritual, 'Couples Ritual Package', 'Side-by-side 90-min massages + private hot tub + light bites.', 560.00),
    (v_ritual, 'Gold Facial', '75-minute gold-leaf and collagen facial with lymphatic drainage.', 285.00),
    (v_ritual, 'Half-Day Sanctuary', '4h spa journey: sauna, hammam, body scrub, express facial.', 450.00);

  -- Atelier Beauty
  insert into public.store_items (vendor_id, name, description, price) values
    (v_atelier, 'Brow Sculpting Session', 'Expert brow mapping, shaping, and tinting.', 75.00),
    (v_atelier, 'Full Glam Makeup', 'Foundation through finishing for a special occasion.', 145.00),
    (v_atelier, 'Lash Lift & Tint', 'Keratin lash lift with tint. Lasts 6–8 weeks.', 95.00),
    (v_atelier, 'Bridal Glam Package', 'Trial + day-of makeup and hair styling.', 380.00);

  -- Aura Wellness
  insert into public.store_items (vendor_id, name, description, price) values
    (v_aura, 'Platinum Restore Day', 'Full-day wellness program: breathwork, 4 treatments, raw lunch.', 900.00),
    (v_aura, 'Infrared Sauna Session', '45-minute private infrared sauna with cold plunge access.', 120.00),
    (v_aura, 'Holistic Facial Ritual', '90-minute crystal and sound therapy facial experience.', 340.00),
    (v_aura, 'Monthly Wellness Pass', 'Unlimited monthly access to sauna, steam, and daily yoga.', 650.00);

  -- Prestige Rides
  insert into public.store_items (vendor_id, name, description, price) values
    (v_prestige, 'Airport Transfer', 'One-way private car service to or from any major airport.', 95.00),
    (v_prestige, 'Hourly City Service (3h)', '3-hour chauffeured sedan — city errands, meetings, or events.', 210.00),
    (v_prestige, 'Night Out Package', 'Drop-off + wait + return home. Up to 6 hours.', 320.00),
    (v_prestige, 'SUV Upgrade', 'Upgrade any booking to a luxury SUV for extra space.', 45.00);

  -- Cavalier Limo
  insert into public.store_items (vendor_id, name, description, price) values
    (v_cavalier, 'Stretch Limo (4h)', 'Classic stretch limousine, champagne on arrival.', 600.00),
    (v_cavalier, 'Party Bus (6h)', 'Party bus for up to 20 guests. Sound system and bar included.', 1400.00),
    (v_cavalier, 'Wedding Day Package', 'Full-day wedding transport: bridal suite, ceremony, reception.', 1800.00),
    (v_cavalier, 'Rolls-Royce Experience', '2-hour Rolls-Royce Ghost or Phantom with personal chauffeur.', 850.00);

  -- Altitude Charters
  insert into public.store_items (vendor_id, name, description, price) values
    (v_altitude, 'Light Jet Charter (up to 5)', 'One-way private flight, light jet, up to 5 passengers.', 5500.00),
    (v_altitude, 'Midsize Jet Charter (up to 8)', 'One-way private flight, midsize jet, up to 8 passengers.', 9200.00),
    (v_altitude, 'Helicopter Transfer', 'Private helicopter city-to-airport transfer.', 2800.00),
    (v_altitude, 'Weekend Getaway Package', 'Round-trip light jet + ground transport + hotel booking assistance.', 12000.00);

  -- Gallery 22
  insert into public.store_items (vendor_id, name, description, price) values
    (v_gallery22, 'Opening Night Ticket', 'Priority access to gallery opening events with champagne reception.', 75.00),
    (v_gallery22, 'Art Collector Dinner', 'Private collector dinner with artists and curators. Quarterly.', 350.00),
    (v_gallery22, 'Private Gallery Tour', '90-minute after-hours private tour of the current exhibition.', 200.00),
    (v_gallery22, 'Curator Masterclass', 'Half-day workshop on contemporary art curation. Max 12 attendees.', 145.00);

  -- The Terrace
  insert into public.store_items (vendor_id, name, description, price) values
    (v_terrace, 'Evening Event Ticket', 'General admission to curated rooftop events. Seasonal.', 85.00),
    (v_terrace, 'VIP Terrace Table', 'Reserved terrace table for 4 with open bar and priority service.', 480.00),
    (v_terrace, 'Private Rooftop Evening', 'Full rooftop buyout for 50 guests. Bar package included.', 6500.00),
    (v_terrace, 'Cocktail & Sunset Package', 'Exclusive sunset viewing with curated cocktail flight for 2.', 140.00);

  -- Vault Events
  insert into public.store_items (vendor_id, name, description, price) values
    (v_vault, 'General Admission', 'Entry to the underground event space for select NYTE events.', 50.00),
    (v_vault, 'Elevated Experience Ticket', 'Mezzanine access with dedicated bar and lounge seating.', 110.00),
    (v_vault, 'Private Booth (6 guests)', 'Velvet-roped private booth with dedicated bottle service.', 650.00),
    (v_vault, 'After Party Access', 'Exclusive access to the after party in The Crypt (below the main floor).', 200.00);

  -- Luminary
  insert into public.store_items (vendor_id, name, description, price) values
    (v_luminary, 'Black Tie Gala Ticket', 'One seat at the annual NYTE Luminary Gala. Formal dress required.', 750.00),
    (v_luminary, 'Gala Table for 10', 'Reserved table for 10 at the gala with premium open bar.', 6500.00),
    (v_luminary, 'Benefactor Package', 'Front-row table + private cocktail hour with performers.', 12000.00),
    (v_luminary, 'Soirée Evening Ticket', 'Curated intimate evening event. Cocktail attire. Monthly.', 280.00);

  -- Circuit
  insert into public.store_items (vendor_id, name, description, price) values
    (v_circuit, 'General Concert Ticket', 'Floor access to upcoming live performances.', 65.00),
    (v_circuit, 'VIP Balcony Package', 'Balcony section with table service and 2 drinks included.', 175.00),
    (v_circuit, 'Backstage Experience', 'Pre-show artist meet & greet and backstage access for 2.', 450.00),
    (v_circuit, 'Private Box (8 guests)', 'Private box with panoramic stage view, dedicated attendant.', 1200.00),
    (v_circuit, 'Season Pass — VIP', 'VIP balcony access to all Circuit shows for 3 months.', 890.00);

end $$;
