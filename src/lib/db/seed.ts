// Starting prices (pence). Edit any of these later in the back office under Services & prices.
/** On the live site starter PINs are random (the defaults are in the public code); on your computer they stay 2470 and 2471. */
const starterPin = (dev: string) => (process.env.NODE_ENV === "production" && (process.env.NETLIFY_DB_URL || process.env.DATABASE_URL) ? String(1000 + Math.floor(Math.random() * 9000)) : dev);

export const SEED_SERVICES = [
  { slug: "maintenance", name: "Maintenance", summary: "Keeps a cared-for car looking freshly detailed.", includes: "Safe two-bucket hand wash\nWheels, tyres and arches\nInterior vacuum and wipe-down\nGlass inside and out", durationMins: 90, priceStandard: 7900, priceSuv: 8900, priceSupercar: 10900, depositType: "flat", depositValue: 2000, featured: false, sort: 1 },
  { slug: "full-detail", name: "Full Detail", summary: "Inside and out, properly. Our most booked package.", includes: "Everything in Maintenance\nSnow foam and iron decontamination\nLeather clean and condition\nSpray sealant for gloss", durationMins: 210, priceStandard: 16900, priceSuv: 19900, priceSupercar: 23900, depositType: "flat", depositValue: 3000, featured: true, sort: 2 },
  { slug: "enhancement", name: "Enhancement", summary: "Brings the gloss back and removes light swirls.", includes: "Clay bar decontamination\nSingle-stage machine polish\nRemoves light swirls, restores gloss\n12-month paint sealant", durationMins: 480, priceStandard: 39900, priceSuv: 44900, priceSupercar: 54900, depositType: "percent", depositValue: 25, featured: false, sort: 3 },
  { slug: "paint-correction", name: "Paint Correction", summary: "Two-stage polish for paint that needs real work.", includes: "Two-stage machine polish\nRemoves most swirls and light scratches\nPaint depth readings throughout\nReady for ceramic coating", durationMins: 720, priceStandard: 64900, priceSuv: 74900, priceSupercar: 89900, depositType: "percent", depositValue: 25, featured: false, sort: 4 },
  { slug: "ceramic-coating", name: "Ceramic Coating", summary: "Long-term gloss and protection, applied on site.", includes: "Enhancement polish included\nMulti-year ceramic coating\nWheels and glass coated\nAftercare kit and guide", durationMins: 900, priceStandard: 89900, priceSuv: 99900, priceSupercar: 119900, depositType: "percent", depositValue: 25, featured: false, sort: 5 },
];

export const SEED_ADDONS = [
  { name: "Engine bay clean", description: "Degrease, rinse-free clean and dress", price: 3500, durationMins: 30, sort: 1 },
  { name: "Pet hair removal", description: "Seats, carpets and boot", price: 3000, durationMins: 30, sort: 2 },
  { name: "Headlight restoration", description: "Sand, polish and UV-seal both headlights", price: 6000, durationMins: 45, sort: 3 },
  { name: "Leather protection", description: "Ceramic leather coating on seats", price: 4500, durationMins: 30, sort: 4 },
  { name: "Wheels-off clean", description: "Barrels, calipers and arches, wheels sealed", price: 8000, durationMins: 90, sort: 5 },
];

export const SEED_DETAILERS = [
  { name: "Lead detailer", bio: "Edit this profile in the back office: add your name, photo and a line about you.", pin: starterPin("2470"), areas: "All areas", active: true },
  { name: "Second detailer", bio: "Edit or switch off this profile in the back office.", pin: starterPin("2471"), areas: "Central and West London", active: true },
];
