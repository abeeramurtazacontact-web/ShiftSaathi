-- ShiftSaathi seed script
-- Clearly labeled ILLUSTRATIVE rate cards matching data/rate-cards.fallback.json.
-- DO NOT seed fake quotes into production!

insert into public.rate_cards (
  city, vehicle, base_pkr, per_km_pkr,
  local_base_pkr, local_per_room_pkr, local_per_km_pkr,
  packing_per_room_pkr, packing_per_item_pkr,
  labour_base_pkr, labour_per_room_pkr,
  loading_base_pkr, loading_per_room_pkr,
  floor_charge_pkr, insurance_rate,
  source, effective_date, status
)
values
  (
    '*', '16 ft truck (Mazda)', 2500, 120,
    5000, 3500, 70,
    4500, 150,
    3500, 2500,
    2500, 2000,
    800, 0.0150,
    'ILLUSTRATIVE_SEED — replace with verified market survey', '2026-01-01', 'active'
  ),
  (
    'Karachi', '16 ft truck (Mazda)', 3000, 125,
    5500, 3800, 75,
    4800, 160,
    3800, 2700,
    2800, 2200,
    900, 0.0150,
    'ILLUSTRATIVE_SEED — replace with verified market survey', '2026-01-01', 'active'
  ),
  (
    'Lahore', '16 ft truck (Mazda)', 2500, 120,
    5000, 3500, 70,
    4500, 150,
    3500, 2500,
    2500, 2000,
    800, 0.0150,
    'ILLUSTRATIVE_SEED — replace with verified market survey', '2026-01-01', 'active'
  ),
  (
    'Islamabad', '16 ft truck (Mazda)', 2800, 122,
    5200, 3600, 72,
    4600, 155,
    3600, 2600,
    2600, 2100,
    850, 0.0150,
    'ILLUSTRATIVE_SEED — replace with verified market survey', '2026-01-01', 'active'
  )
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- LOCAL DEV ONLY: clearly labeled FAKE quote examples (commented out by default)
-- Uncomment ONLY in a disposable local/staging database to test quote_stats()
-- and /cost/lahore-to-islamabad indexing.
-- ---------------------------------------------------------------------------
-- insert into public.quotes (
--   city_from, city_to, home_size, distance_band, price_pkr, month, has_lift, floors, notes, status, ip_hash
-- ) values
--   ('Lahore', 'Islamabad', '2 Bedroom', '151-450km', 68000, '2026-10', false, 2, 'FAKE_SEED_DATA', 'approved', repeat('a', 64)),
--   ('Lahore', 'Islamabad', '2 Bedroom', '151-450km', 72000, '2026-10', false, 1, 'FAKE_SEED_DATA', 'approved', repeat('b', 64)),
--   ('Lahore', 'Islamabad', '2 Bedroom', '151-450km', 75000, '2026-11', true,  3, 'FAKE_SEED_DATA', 'approved', repeat('c', 64)),
--   ('Lahore', 'Islamabad', '2 Bedroom', '151-450km', 79000, '2026-11', false, 2, 'FAKE_SEED_DATA', 'approved', repeat('d', 64)),
--   ('Lahore', 'Islamabad', '2 Bedroom', '151-450km', 84000, '2026-11', false, 3, 'FAKE_SEED_DATA', 'approved', repeat('e', 64));
