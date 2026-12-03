# 247 Detailing — website, booking, live tracking and back office

One app that runs the whole business:

| Part | Where | What it does |
| --- | --- | --- |
| Website | `/` and `/areas/mayfair` etc. | Brand site with live prices by car size, add-ons, memberships, FAQ, one page per London area for Google |
| Online booking | `/book` | 7 steps: car → package → extras → postcode check → detailer and time (24/7 slots, off-peak marked in the Congestion Charge zone) → details → deposit |
| Payments | Stripe | Deposit at booking (fixed or %), monthly memberships. Without Stripe keys it runs in **demo mode** (deposits marked paid) |
| Customer accounts | `/account` (email code, no password) | Customers see upcoming and past bookings, track today's job, move or cancel (free up to 24 hours before, deposit refunded through Stripe), book again in one tap, keep their cars and details, manage their membership and print receipts |
| Live tracking | `/track/<booking code>` | Customer's private page: status, map with the detailer's live position, arrival time |
| Detailer app | `/detailer` (PIN login) | Phone screen for each detailer: jobs, call, directions, “On my way” (shares location), Arrived, Start, Job done with notes and balance collected |
| Back office | `/admin` (password) | Dashboard, jobs, add phone bookings, weekly schedule per detailer, customers and cars, memberships, photo-quote enquiries, detailers, services and prices, message log |
| Messages | Email (Resend) and SMS (Twilio) | Confirmation, on the way, arrived, completed (with review link), cancelled. Without keys they are logged in the back office |

Built on Next.js 15, Drizzle ORM and Postgres. On Netlify it uses Netlify Database; on your computer it uses a built-in Postgres (PGlite) stored in `./.data`, so there is nothing to install.

## Run it on your computer

```bash
npm install
cp .env.example .env.local     # then set ADMIN_PASSWORD and AUTH_SECRET
npm run dev                    # http://localhost:3000
```

- Back office: http://localhost:3000/admin (password = `ADMIN_PASSWORD`)
- Detailer app: http://localhost:3000/detailer — starting PINs are **2470** (Lead detailer) and **2471** (Second detailer). Change them in the back office → Detailers.
- First thing to do: back office → Detailers, put in your real name, bio and photo; back office → Services & prices, check every price.

## Go live on Netlify

Everything runs on Netlify: the website, the back office and the database (Netlify Database, which Netlify creates for you).

1. **Import the repo.** In Netlify: Add new project → Import from Git → GitHub → this repo. Netlify detects Next.js; the settings in `netlify.toml` do the rest.
2. **Database.** Nothing to do. Because `@netlify/database` is installed, Netlify creates a Postgres database on the first deploy, applies `netlify/database/migrations`, and sets `NETLIFY_DB_URL`. Starting prices, add-ons and detailers are added on the first visit. To change the tables later, add a new numbered file such as `0002_add_gift_cards.sql`; never edit a migration that has already been deployed.
3. **Back-office password and secret key: nothing to set.** The first time you open `/admin` on the live site, it asks you to choose your back-office password (only a hash is stored; change it later under Settings). The key that signs logins is created automatically and kept in the database. You can still set `ADMIN_PASSWORD` and `AUTH_SECRET` in Netlify if you prefer; they then take over. On the live site the two starter detailers get random PINs: see them under Detailers in the back office.
   **Other environment variables** (Project configuration → Environment variables): `NEXT_PUBLIC_SITE_URL` (your domain), and your phone, WhatsApp, email and social links from `.env.example`. Redeploy after changing them.
4. **Your domain (bought on Wix).** In Netlify: Domain management → Add a domain. Netlify shows two records. In Wix: Domains → your domain → Manage DNS Records, set the A record (host `@`) and the CNAME (`www`) to Netlify's values and delete the old Wix ones. Don't touch MX records if you use email on the domain. HTTPS is switched on automatically once the domain connects.
5. **Plan.** The Free plan is fine for testing. Before taking real bookings, move to the Personal plan so the site can't pause when the free monthly credits run out.
6. **Stripe.** Add `STRIPE_SECRET_KEY`. In Stripe → Developers → Webhooks add `https://yourdomain/api/stripe/webhook` with events `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`. Turn on Apple Pay and Google Pay, and the customer portal (Settings → Billing → Customer portal) so members can change card, pause or cancel from their account.
7. **Messages.** Resend (email, free tier) → `RESEND_API_KEY` and `EMAIL_FROM` on your verified domain (Resend gives you records to add in Wix DNS too). **Customer sign-in codes are sent by email, so set this up before launch.** While testing without it, set `DEMO_LOGIN=1` and the code is shown on screen; remove it before going live, or anyone could sign in as any customer. Twilio (SMS, pay as you go) → `TWILIO_*`. Add `NEXT_PUBLIC_REVIEW_URL` with your Google review link.
8. **Insurance badge.** Set `NEXT_PUBLIC_INSURED=true` only once your motor trade policy (including vehicles worked upon) is in place.

Other hosts work too: set `DATABASE_URL` to any Postgres (Neon, Supabase) and the tables are created on first use.

## How things work

- **Availability**: hourly start times, 24 hours a day. A detailer is free if they have no booking within 30 minutes either side (travel buffer). Bookings must be at least 2 hours ahead. An unpaid checkout holds its slot for 30 minutes.
- **Detailer choice**: customers pick a detailer or “First available”; the server re-checks the slot before taking payment.
- **Live location**: only while a job is “On the way”, the detailer's phone sends its position every ~12 seconds; it stops automatically on arrival. Customers are never tracked.
- **Postcodes**: checked against the covered areas in `src/lib/geo.ts` and looked up with postcodes.io (free) for the map. Edit `COVERED_AREAS` to change where you work.
- **Prices and deposits**: stored in pence. Change them in the back office; the website updates straight away.
- **Customer sign-in**: customers enter the email they booked with and get a 6-digit code that works once, for 10 minutes, with 5 tries; at most 5 codes an hour per email. The form answers the same way for unknown emails, so it can't be used to find out who your customers are. Sign-in lasts 60 days.
- **Moving and cancelling**: customers can move a booking themselves up to 24 hours before, and cancel up to 2 hours before. Cancelling 24+ hours before refunds the deposit through Stripe automatically (or flags it in the job notes to refund by hand); inside 24 hours the deposit is kept, as the booking terms say. Change the hours in `src/lib/account.ts`.
- **Photo quotes**: photos are resized on the customer's phone and stored in the database, viewable in back office → Enquiries.

## Where to change things

| To change | Edit |
| --- | --- |
| Prices, packages, add-ons, deposits | Back office → Services & prices |
| Membership plans | `src/lib/pricing.ts` (`PLANS`) |
| Areas and area pages | `src/lib/areas.ts` |
| Service area postcodes | `src/lib/geo.ts` |
| Home page text and FAQ | `src/components/home/Sections.tsx` |
| Colours and fonts | `src/app/globals.css` |
| Logo | `src/components/Logo.tsx` |
| Booking terms and privacy | `src/app/(site)/terms` and `privacy` (templates: have them checked) |

## Not built yet (next steps)

- Before-and-after gallery and Google reviews on the home page (add once you have real photos and reviews)
- Automatic reminders the day before (needs a scheduled job on the host)
- Customer accounts to rebook and manage memberships themselves
- Route planning between jobs
