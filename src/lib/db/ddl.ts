// Creates the tables if they do not exist. Run by `npm run db:setup` and automatically on first use locally.
export const DDL = `
create table if not exists customers (
  id serial primary key, name text not null, email text not null, phone text not null, notes text,
  created_at timestamptz not null default now());
create index if not exists customers_email_idx on customers (lower(email));
create table if not exists vehicles (
  id serial primary key, customer_id integer not null references customers(id) on delete cascade,
  make text not null, model text not null, size text not null, colour text, reg text, notes text);
create table if not exists detailers (
  id serial primary key, name text not null, bio text, photo_url text, phone text, pin text not null,
  areas text, active boolean not null default true);
create table if not exists services (
  id serial primary key, slug text not null unique, name text not null, summary text not null, includes text not null,
  duration_mins integer not null, price_standard integer not null, price_suv integer not null, price_supercar integer not null,
  deposit_type text not null, deposit_value integer not null, featured boolean not null default false,
  sort integer not null default 0, active boolean not null default true);
create table if not exists addons (
  id serial primary key, name text not null, description text, price integer not null,
  duration_mins integer not null default 0, sort integer not null default 0, active boolean not null default true);
create table if not exists bookings (
  id serial primary key, code text not null unique, customer_id integer not null references customers(id),
  vehicle_id integer not null references vehicles(id), service_id integer not null references services(id),
  detailer_id integer references detailers(id), starts_at timestamptz not null, ends_at timestamptz not null,
  address text not null, postcode text not null, lat double precision, lng double precision, parking_notes text,
  addons jsonb not null default '[]', price_total integer not null, deposit_amount integer not null,
  deposit_paid boolean not null default false, balance_paid boolean not null default false,
  status text not null default 'pending_payment', stripe_session_id text, internal_notes text, completion_notes text,
  created_at timestamptz not null default now(), on_way_at timestamptz, arrived_at timestamptz,
  started_at timestamptz, completed_at timestamptz);
create index if not exists bookings_starts_idx on bookings (starts_at);
create table if not exists location_pings (
  id serial primary key, booking_id integer not null references bookings(id) on delete cascade,
  lat double precision not null, lng double precision not null, created_at timestamptz not null default now());
create index if not exists pings_booking_idx on location_pings (booking_id, created_at desc);
create table if not exists memberships (
  id serial primary key, customer_id integer not null references customers(id), vehicle_id integer references vehicles(id),
  plan text not null, price_monthly integer not null, status text not null default 'pending', postcode text,
  stripe_subscription_id text, started_at timestamptz not null default now());
create table if not exists enquiries (
  id serial primary key, name text not null, email text, phone text, postcode text, car text, service text,
  message text, photos jsonb not null default '[]', status text not null default 'new',
  created_at timestamptz not null default now());
create table if not exists enquiry_photos (
  id serial primary key, enquiry_id integer not null references enquiries(id) on delete cascade, mime text not null, data text not null);
create table if not exists messages (
  id serial primary key, booking_id integer, channel text not null, recipient text not null, body text not null,
  sent boolean not null default false, created_at timestamptz not null default now());
create table if not exists login_codes (
  id serial primary key, email text not null, code_hash text not null, expires_at timestamptz not null,
  attempts integer not null default 0, used boolean not null default false, created_at timestamptz not null default now());
create index if not exists login_codes_email_idx on login_codes (lower(email), created_at desc);
alter table customers add column if not exists stripe_customer_id text;
alter table vehicles add column if not exists hidden boolean not null default false;
create table if not exists settings (key text primary key, value text not null, updated_at timestamptz not null default now());
`;
