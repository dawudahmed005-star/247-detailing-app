-- One person does every job: keep a single detailer profile, named simply "Detailer".
-- Keeps the profile that was renamed Dawud (or the first active one), moves any upcoming
-- jobs onto it, and switches the other profiles off (they can be switched back on under
-- Detailers in the back office). Each step picks the same profile: after the second step it
-- is the only active one.
update bookings
set detailer_id = (select id from detailers where active order by (name = 'Dawud') desc, id limit 1)
where exists (select 1 from detailers where active)
  and detailer_id is distinct from (select id from detailers where active order by (name = 'Dawud') desc, id limit 1)
  and ends_at > now()
  and status <> 'cancelled';

update detailers
set active = false
where active
  and id <> (select id from detailers where active order by (name = 'Dawud') desc, id limit 1);

update detailers
set name = 'Detailer'
where id = (select id from detailers where active order by id limit 1);
