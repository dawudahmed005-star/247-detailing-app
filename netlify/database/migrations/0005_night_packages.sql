-- After 7pm only the quick packages can be booked: Exterior, Interior and Mini Valet.
update services set night_ok = (slug in ('exterior-only', 'interior-only', 'mini-valet'));
