-- Packages v2: prices by car size band, full "read more" details, day-only packages, new extras,
-- a price breakdown on bookings and ETA messages from the detailer.
alter table services add column if not exists price_small integer;
alter table services add column if not exists price_medium integer;
alter table services add column if not exists price_large integer;
alter table services add column if not exists price_xl integer;
alter table services add column if not exists category text not null default 'valet';
alter table services add column if not exists details text;
alter table services add column if not exists night_ok boolean not null default true;

alter table bookings add column if not exists vehicle_type text;
alter table bookings add column if not exists breakdown jsonb not null default '[]';
alter table bookings add column if not exists eta_minutes integer;
alter table bookings add column if not exists eta_at timestamptz;

-- Retire the old packages (kept for past bookings) and the extras we no longer offer.
update services set active = false;
update addons set active = false;

insert into services (slug, name, summary, includes, details, duration_mins, price_standard, price_suv, price_supercar,
  price_small, price_medium, price_large, price_xl, deposit_type, deposit_value, featured, sort, category, night_ok, active) values
('exterior-only', 'Exterior Valet', 'The outside only: wheels, paint and glass brought back to a clean, glossy finish.',
 E'Snow foam pre-wash and two-bucket hand wash\nWheels, tyres and arches deep cleaned\nHand dried, door shuts wiped\nGlass, tyre dressing and spray wax',
 E'# Wheels and tyres\n- Non-acid wheel cleaner on faces and barrels\n- Tyres and arches scrubbed and rinsed\n- Tyre dressing for a clean satin finish\n# Paint\n- Citrus pre-wash on lower panels, badges and grilles\n- Thick snow foam to lift dirt before any contact\n- Two-bucket hand wash with fresh microfibre mitts\n- Rinsed with spotless purified water, so no water spots\n- Dried with plush drying towels and an air blower\n- Spray wax for gloss and a few weeks of protection\n# Finishing\n- Door, boot and fuel-cap shuts wiped down\n- Exterior glass and mirrors cleaned streak-free\n- Exterior plastics dressed',
 60, 5000, 5500, 6000, 4500, 5000, 5500, 6000, 'flat', 1000, false, 1, 'valet', true, true),
('interior-only', 'Interior Valet', 'A thorough inside-only clean: every surface, seat and carpet, done properly.',
 E'Full vacuum: seats, carpets, mats and boot\nDash, console, door cards and vents cleaned\nInterior glass and mirrors streak-free\nPlastics dressed, mats cleaned',
 E'# Vacuum\n- Seats, carpets, footwells and boot vacuumed\n- Crevices and seat rails done with brushes and air\n- Mats removed, beaten, vacuumed and cleaned\n# Surfaces\n- Dashboard, centre console and door cards cleaned\n- Air vents and switches brushed out\n- Door pockets, cup holders and glovebox wiped\n- Plastics dressed with a non-greasy UV protectant\n# Glass and finishing\n- Interior glass and mirrors cleaned streak-free\n- Leather wiped with a pH-neutral cleaner\n- Light fresh scent (or none, if you prefer)\nStains, heavy pet hair and seat shampoo are available as extras.',
 105, 8000, 9000, 9500, 7000, 7500, 8500, 9500, 'flat', 1500, false, 2, 'valet', true, true),
('mini-valet', 'Mini Valet', 'The regular keep-it-clean: a safe hand wash outside and a tidy inside.',
 E'Snow foam and two-bucket hand wash\nWheels and tyres cleaned and dressed\nInterior vacuum and wipe-down\nGlass inside and out',
 E'# Outside\n- Snow foam pre-wash\n- Two-bucket hand wash with fresh mitts\n- Wheels and tyres cleaned, tyres dressed\n- Rinsed with spotless purified water\n- Hand dried with plush towels\n- Exterior glass cleaned\n# Inside\n- Seats, carpets and mats vacuumed\n- Dashboard, console and door cards wiped\n- Interior glass and mirrors cleaned\n- Bins and door pockets emptied\nBest for cars that are cleaned regularly. If it has been a while, choose a Full Valet.',
 90, 6000, 6500, 7500, 5500, 6000, 6500, 7500, 'flat', 1000, false, 3, 'valet', true, true),
('full-valet', 'Full Valet', 'Our most booked package: a deep clean inside and out with lasting protection.',
 E'Everything washed, decontaminated and protected\nSeats shampooed, leather cleaned and conditioned\nVents, crevices and door shuts detailed\nPaint sealant for months of gloss',
 E'# Wheels and tyres\n- Wheel faces and barrels deep cleaned\n- Arches degreased and rinsed\n- Tyres scrubbed and dressed\n# Paint\n- Citrus pre-wash and snow foam\n- Two-bucket hand wash\n- Iron fallout and tar removed\n- Badges, grilles and door shuts degreased\n- Rinsed with spotless purified water and dried with towels and air\n- Paint sealant applied by hand for gloss and protection\n- Exterior trims dressed\n# Interior\n- Detailed vacuum including under seats and the boot\n- Fabric seats shampooed and extracted, light stains treated\n- Leather cleaned and conditioned\n- Vents, switches and crevices brushed out\n- Dashboard, console and door cards cleaned and dressed\n- Glass inside and out streak-free\n- Mats cleaned and dressed',
 180, 12000, 13000, 14500, 11000, 12000, 13000, 14500, 'flat', 2000, true, 4, 'valet', true, true),
('deep-clean-valet', 'Deep Clean Valet', 'For cars that need real work: heavy soiling, stains and grime, top to bottom.',
 E'Everything in a Full Valet, with extra time\nAll carpets and seats shampooed and extracted\nSteam cleaning of vents, consoles and seats\nClay bar and paint sealant outside',
 E'# Outside\n- Full wash, iron and tar decontamination\n- Clay bar to remove bonded contamination\n- Paint sealant applied by hand\n- Wheels, arches and tyres deep cleaned and dressed\n- Door, boot and bonnet shuts degreased\n# Inside\n- Every seat and carpet shampooed and hot-water extracted\n- Steam cleaning of vents, cup holders, seat rails and consoles\n- Headlining spot cleaned\n- Leather deep cleaned and conditioned\n- Boot fully cleaned, spare wheel well vacuumed\n- Odour neutraliser treatment\nTakes most of a day, so it is booked between 7am and 7pm.',
 270, 18000, 19500, 21500, 16500, 18000, 19500, 21500, 'flat', 3000, false, 5, 'valet', false, true),
('pre-sale-valet', 'Pre-Sale or End of Lease Valet', 'Look your best for a buyer or hand back a lease without avoidable charges.',
 E'Deep clean inside and out\nMarks and stains lifted from seats and carpets\nGloss enhancing finish for photos\nPet hair and odours removed',
 E'# Presentation\n- Full wash, decontamination and gloss sealant\n- Light marks polished out by hand where possible\n- Wheels, tyres and arches deep cleaned and dressed\n- Trims dressed and glass polished\n# Interior\n- Seats and carpets shampooed and extracted\n- Stains, pet hair and odours treated\n- Every surface cleaned, boot and spare well included\n# For lease returns\n- We focus on what inspectors check: interior stains, wheels, glass and general presentation\nTakes most of a day, so it is booked between 7am and 7pm.',
 300, 21000, 22500, 24500, 19500, 21000, 22500, 24500, 'flat', 3000, false, 6, 'valet', false, true),
('new-car-protection', 'New Car Protection', 'Protect a new car from day one: decontaminated, polished and sealed.',
 E'Full decontamination of the paint\nLight gloss polish to remove delivery marks\nCeramic sealant on paint, wheels and glass\nInterior fabric and leather protection',
 E'# Preparation\n- Full wash, iron and tar removal, clay bar\n- Light machine polish to remove dealer wash marks\n# Protection\n- Ceramic sealant on all paintwork\n- Wheel faces sealed so brake dust rinses off\n- Glass treated so rain beads away\n- Fabric and leather protector inside\nFor cars under about three months old. Booked between 7am and 7pm.',
 360, 33900, 37900, 41900, 29900, 33900, 37900, 41900, 'percent', 25, false, 7, 'detail', false, true),
('enhancement', 'Enhancement Detail', 'A single-stage machine polish that brings back gloss and removes light swirls.',
 E'Full decontamination: iron, tar and clay bar\nSingle-stage machine polish of every panel\nRemoves light swirls and haze\n12-month paint sealant',
 E'# Preparation\n- Snow foam and two-bucket hand wash\n- Iron fallout and tar removed, clay bar on every panel\n- Trims and rubbers masked\n# Correction\n- Single-stage machine polish with pads and compound matched to your paint\n- Typically removes 50 to 70 percent of light swirls\n# Protection\n- 12-month paint sealant\n- Wheels, glass and trims finished\nBooked between 7am and 7pm.',
 480, 38900, 42900, 46900, 34900, 38900, 42900, 46900, 'percent', 25, false, 8, 'detail', false, true),
('paint-correction', 'Paint Correction', 'Multi-stage polishing for paint with obvious swirls and light scratches.',
 E'Paint depth readings throughout\nTwo-stage machine correction\nRemoves most swirls and light scratches\nSealant, or ready for ceramic coating',
 E'# Inspection\n- Paint inspected under lights, depth measured on every panel\n# Correction\n- Full decontamination\n- Cutting stage to remove defects\n- Refining stage for clarity and gloss\n- Typically removes 80 to 90 percent of swirls and light scratches\n# Protection\n- Paint sealant, or add a ceramic coating\nPrice is from: we confirm after seeing the paint. Booked between 7am and 7pm.',
 720, 59900, 64900, 69900, 54900, 59900, 64900, 69900, 'percent', 25, false, 9, 'detail', false, true),
('ceramic-coating', 'Ceramic Coating', 'Years of gloss and protection, with an enhancement polish first.',
 E'Enhancement polish included\nMulti-year ceramic coating on paint\nWheels and glass coated\nAftercare guide',
 E'# Preparation\n- Full decontamination and clay bar\n- Enhancement machine polish so the coating locks in a great finish\n- Panel wipe to remove polishing oils\n# Coating\n- Professional multi-year ceramic coating on all paintwork\n- Wheel faces and glass coated\n- Cured before the car is used\n# Aftercare\n- Washing guide and a free check-up wash after 2 weeks\nBooked between 7am and 7pm, ideally under cover.',
 900, 54900, 59900, 64900, 49900, 54900, 59900, 64900, 'percent', 25, false, 10, 'detail', false, true)
on conflict (slug) do update set name = excluded.name, summary = excluded.summary, includes = excluded.includes, details = excluded.details,
  duration_mins = excluded.duration_mins, price_standard = excluded.price_standard, price_suv = excluded.price_suv, price_supercar = excluded.price_supercar,
  price_small = excluded.price_small, price_medium = excluded.price_medium, price_large = excluded.price_large, price_xl = excluded.price_xl,
  deposit_type = excluded.deposit_type, deposit_value = excluded.deposit_value, featured = excluded.featured, sort = excluded.sort,
  category = excluded.category, night_ok = excluded.night_ok, active = true;

insert into addons (name, description, price, duration_mins, sort, active) values
('Hand wax upgrade', 'Hand-applied carnauba wax for deeper gloss and longer protection', 3500, 30, 1, true),
('Pet hair removal', 'Seats, carpets and boot', 2000, 30, 2, true),
('Heavily soiled interior', 'Extra time for mud, sand, spills or a lot of rubbish', 3000, 30, 3, true),
('Seat shampoo and extraction', 'Fabric seats shampooed and hot-water extracted', 4000, 45, 4, true),
('Carpet shampoo and extraction', 'Carpets and mats shampooed and extracted', 3500, 40, 5, true),
('Leather clean and condition', 'pH-neutral clean and a conditioner to keep leather soft', 3500, 30, 6, true),
('Roof lining clean', 'Headlining gently cleaned and marks lifted', 3000, 30, 7, true),
('Child seat clean', 'Covers and straps cleaned, seat sanitised (per seat)', 2000, 20, 8, true),
('Ozone odour treatment', 'Neutralises smoke, pet and damp smells, not a perfume', 4500, 45, 9, true),
('Engine bay clean', 'Degreased, cleaned and dressed (top section)', 3000, 30, 10, true),
('Headlight restoration', 'Both headlights sanded, polished and UV sealed', 5500, 45, 11, true),
('Clay bar decontamination', 'Removes bonded grit so paint feels glass-smooth', 4000, 40, 12, true),
('Glass coating', 'Rain-repellent coating on the windscreen and front windows', 3500, 20, 13, true),
('Convertible roof clean and reproof', 'Fabric roof cleaned, algae removed and reproofed', 9000, 60, 14, true);
