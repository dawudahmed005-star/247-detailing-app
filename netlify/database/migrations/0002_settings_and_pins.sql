-- Settings the app keeps for itself: the signing key and the back-office password (stored hashed).
create table if not exists settings (key text primary key, value text not null, updated_at timestamptz not null default now());
-- The starter detailer PINs (2470, 2471) are in the public code, so give each detailer a random PIN instead.
-- See and change PINs in the back office under Detailers.
update detailers set pin = lpad((1000 + floor(random() * 9000))::int::text, 4, '0') where pin in ('2470', '2471');
