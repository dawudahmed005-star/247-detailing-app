-- One detailer for now: switch off the untouched "Second detailer" placeholder so a booked
-- time is no longer offered to anyone else. Only the starter profile is changed, and only if
-- it has no jobs still to come. Turn it back on under Detailers in the back office when a
-- second person starts.
update detailers d
set active = false
where d.name = 'Second detailer'
  and d.bio = 'Edit or switch off this profile in the back office.'
  and not exists (
    select 1 from bookings b
    where b.detailer_id = d.id and b.ends_at > now() and b.status <> 'cancelled'
  );

-- Customers see the detailer's name at checkout and when tracking: use the owner's name
-- on the starter profile, only if it hasn't been renamed already.
update detailers set name = 'Dawud' where name = 'Lead detailer';
