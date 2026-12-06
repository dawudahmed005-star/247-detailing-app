// Service pages for search: one page per thing people search for, each with its own copy, FAQs and links.
// `service` ties a page to a bookable package (its live price and a pre-filled booking link);
// `addon` ties it to an extra. Edit the words here; prices always come from the back office.

import { MORE_SERVICES } from "./seoServicesMore";

export const SERVICE_GROUPS = ["Car wash", "Valeting", "Detailing", "Interior", "Repairs and extras", "Commercial and other vehicles"] as const;
export type ServiceGroup = (typeof SERVICE_GROUPS)[number];

export type SeoService = {
  slug: string;
  name: string; // what people search for
  title: string; // <title>
  description: string; // meta description, under ~155 characters
  kicker: string;
  h1: string;
  accent: string;
  intro: string;
  body: string[];
  includes: string[];
  goodFor: string[];
  faqs: [string, string][];
  service?: string;
  addon?: string;
  quoteOnly?: boolean;
  quoteNote?: string; // shown in the price box for quote-only pages
  related: string[];
  group: ServiceGroup;
};

export const SEO_SERVICES: SeoService[] = [
  {
    slug: "24-hour-car-detailing",
    name: "24-hour car detailing",
    title: "24-hour mobile car valeting and out-of-hours call-outs in London",
    description: "Mobile car valeting from Colindale, NW9: book online for 7am to 7pm, with out-of-hours and emergency call-outs 24/7 on WhatsApp.",
    kicker: "Open 24/7 · Out-of-hours call-outs",
    h1: "Need it done tonight?",
    accent: "We’re open 24/7.",
    intro: "Our standard hours are 7am to 7pm, every day. Outside those hours we still come out, for emergencies, events and early starts, as an out-of-hours call-out. Message us on WhatsApp to arrange one.",
    body: [
      "Out-of-hours call-outs suit urgent jobs: a car needed first thing for a wedding or a sale, a spill or sickness that can’t wait, or a car that is only free overnight. Call-outs between 7pm and 7am are arranged on WhatsApp. Out-of-hours prices vary with the job and the time, so we agree the price with you before we set off.",
      "Out of hours we offer the quick packages only: Exterior Valet, Interior Valet and Mini Valet. Full valets, deep cleans, polishing and coatings are daytime only so they are done properly. We bring our own water and power work quietly with battery tools and never run a petrol generator at night, and your detailer messages you with how many minutes away they are.",
    ],
    includes: ["Standard hours 7am to 7pm, every day", "Out-of-hours call-outs 7pm to 7am, arranged on WhatsApp", "Quick packages available any time", "A message with how many minutes away we are", "Own water and power"],
    goodFor: ["Urgent cleans before an event or sale", "Sickness and spills that can’t wait", "Cars only free overnight", "Early starts"],
    faqs: [
      ["Do you really come at night?", "Yes. Call-outs between 7pm and 7am are arranged on WhatsApp. The price varies with the job and the time, and we agree it with you before we set off."],
      ["Which packages can I book out of hours?", "The quick ones: Exterior Valet, Interior Valet and Mini Valet. Everything else, from the Full Valet to ceramic coating, is daytime only (7am to 7pm)."],
      ["Do I need to be there?", "No. Leave access details in your booking and we’ll message you when we’re on the way, when we arrive and when we finish."],
    ],
    service: "full-valet",
    related: ["mobile-car-valeting", "car-detailing", "supercar-detailing"],
    group: "Valeting",
  },
  {
    slug: "mobile-car-valeting",
    name: "Mobile car valeting",
    title: "Mobile car valeting in London",
    description: "Mobile car valeting at your home or office across London. Hand wash, interior vacuum and wipe-down, any hour. Book online in two minutes.",
    kicker: "Valeting · London · 24/7",
    h1: "Mobile valeting,",
    accent: "done properly.",
    intro: "A thorough inside-and-out valet at your home, office or car park, using a safe two-bucket hand wash and proper interior care. No queue at a car wash, no damage from brushes.",
    body: [
      "Our Maintenance valet keeps a car that’s already in good shape looking freshly detailed: wheels, tyres and arches, a careful hand wash, glass inside and out, and a full interior vacuum and wipe-down.",
      "For a car that needs more, the Full Detail adds snow foam and iron decontamination, leather cleaning and conditioning, and a spray sealant for gloss. Regular valets are cheaper on a membership, with the same detailer every visit.",
    ],
    includes: ["Two-bucket hand wash", "Wheels, tyres and arches", "Interior vacuum and wipe-down", "Glass inside and out", "Door shuts and sills"],
    goodFor: ["Regular upkeep", "Company and family cars", "Before selling or returning a lease"],
    faqs: [
      ["What’s the difference between valeting and detailing?", "Valeting keeps a car clean and tidy. Detailing goes deeper: decontaminating the paint, conditioning leather and protecting surfaces. We offer both."],
      ["How long does a valet take?", "Around an hour and a half for a Maintenance valet on a typical car."],
      ["Can I book a regular valet?", "Yes. Memberships give you a set number of valets each month with the same detailer."],
    ],
    service: "mini-valet",
    related: ["mobile-car-wash", "interior-cleaning", "car-detailing"],
    group: "Valeting",
  },
  {
    slug: "mobile-car-wash",
    name: "Mobile car wash",
    title: "Mobile car wash in London, at your door",
    description: "A hand car wash that comes to you anywhere in London, any hour. Safe two-bucket method, no brushes, no run-off into drains.",
    kicker: "Hand car wash · London",
    h1: "The car wash",
    accent: "comes to you.",
    intro: "A proper hand wash on your driveway or in your car park, without the swirls that brushes and jet washes leave behind.",
    body: [
      "We use the two-bucket method, pH-neutral shampoo and clean microfibre for every panel, so dirt is lifted off rather than dragged across the paint. Wheels and arches get their own brushes and buckets.",
      "We bring our own water and capture our run-off, so we can wash in mews, underground car parks and residents’ bays where a hose isn’t an option.",
    ],
    includes: ["Two-bucket hand wash", "Wheels and tyres", "Hand dry with plush microfibre", "Glass cleaned", "Interior vacuum"],
    goodFor: ["Weekly or fortnightly washes", "Underground car parks", "Cars that can’t go through a car wash"],
    faqs: [
      ["Do you need my water or electricity?", "No. We carry our own water and power."],
      ["Is a hand wash safe for ceramic-coated cars?", "Yes. We use pH-neutral products that won’t strip coatings or sealants."],
      ["Can you wash in an underground car park?", "Yes, as long as there’s room to work around the car. We capture our run-off."],
    ],
    service: "exterior-only",
    related: ["mobile-car-valeting", "24-hour-car-detailing"],
    group: "Car wash",
  },
  {
    slug: "car-detailing",
    name: "Car detailing",
    title: "Mobile car detailing in London",
    description: "Full car detailing at your home or office in London: decontamination, leather care and paint protection. Book any hour, track your detailer.",
    kicker: "Full detail · London",
    h1: "Inside and out,",
    accent: "properly.",
    intro: "Our Full Detail is the one most customers book: a deep clean of every surface, inside and out, finished with protection so it stays clean for longer.",
    body: [
      "Outside, the paint is snow-foamed, hand washed and decontaminated to lift iron fallout and tar, then sealed for gloss and water beading. Wheels, arches, glass and trim are cleaned and dressed.",
      "Inside, we vacuum every surface, clean and condition leather, wipe down the dash, doors and console, and clean the glass streak-free. Add engine bay cleaning, pet hair removal or leather protection when you book.",
    ],
    includes: ["Snow foam and hand wash", "Iron and tar decontamination", "Leather clean and condition", "Spray sealant for gloss", "Full interior clean"],
    goodFor: ["A seasonal deep clean", "After a winter of road salt", "Before selling", "New-to-you cars"],
    faqs: [
      ["How long does a Full Detail take?", "Usually three to four hours, depending on the car’s size and condition."],
      ["Do you detail SUVs and supercars?", "Yes. Prices are set by car size, and you see your exact price before you book."],
      ["What if my paint has swirls?", "A Full Detail cleans and protects. To remove swirls, book an Enhancement or Paint Correction."],
    ],
    service: "full-valet",
    related: ["paint-enhancement", "interior-cleaning", "ceramic-coating"],
    group: "Detailing",
  },
  {
    slug: "interior-cleaning",
    name: "Car interior cleaning",
    title: "Car interior cleaning and valeting in London",
    description: "Mobile car interior cleaning in London: vacuum, leather cleaning and conditioning, glass and trim. Add pet hair removal. Book any hour.",
    kicker: "Interior care · London",
    h1: "A cabin that",
    accent: "feels new again.",
    intro: "Seats, carpets, leather, trim and glass, cleaned properly at your home or office. Ideal for family cars, dog owners and cars about to be sold.",
    body: [
      "We vacuum every surface including under the seats and in the boot, clean and condition leather, clean plastics and trim without leaving a greasy finish, and clean the inside of the glass streak-free.",
      "Interior work is included in our Full Detail. If you have a dog, add pet hair removal; to keep leather looking new, add our leather protection coating.",
    ],
    includes: ["Full vacuum, seats to boot", "Leather clean and condition", "Dash, doors and console", "Interior glass", "Door shuts"],
    goodFor: ["Family cars", "Dog owners", "Before selling or a lease return", "Leather interiors"],
    faqs: [
      ["Can you remove dog hair?", "Yes. Add pet hair removal to your booking and we’ll treat seats, carpets and the boot."],
      ["Do you clean leather?", "Yes. Every Full Detail includes leather cleaning and conditioning."],
      ["How long does it take?", "Interior work is part of the Full Detail, which usually takes three to four hours."],
    ],
    service: "interior-only",
    related: ["pet-hair-removal", "leather-cleaning-and-protection", "car-detailing"],
    group: "Interior",
  },
  {
    slug: "paint-enhancement",
    name: "Paint enhancement and machine polishing",
    title: "Machine polishing and paint enhancement in London",
    description: "Single-stage machine polish at your home in London: removes light swirls and restores gloss, with a 12-month sealant. Book online any hour.",
    kicker: "Machine polishing · London",
    h1: "Bring the gloss",
    accent: "back.",
    intro: "A single-stage machine polish that removes light swirls and haze and restores depth to tired paint, finished with a sealant that lasts around a year.",
    body: [
      "The paint is decontaminated first with a clay bar so the polish works on clean paint. We then machine polish every panel, checking our work under inspection lights.",
      "An Enhancement suits cars with light wash marring. For deeper swirls and scratches, Paint Correction uses two stages and paint depth readings to take the finish further.",
    ],
    includes: ["Full wash and decontamination", "Clay bar treatment", "Single-stage machine polish", "Removes light swirls", "12-month paint sealant"],
    goodFor: ["Dull or hazy paint", "Light swirl marks", "Before a sale", "Dark colours"],
    faqs: [
      ["Will it remove scratches?", "It removes light swirls and haze. Deeper scratches need Paint Correction, and some can’t be polished out safely."],
      ["How long does an Enhancement take?", "About a day for most cars."],
      ["How long will the gloss last?", "The sealant protects for around 12 months with normal washing."],
    ],
    service: "enhancement",
    related: ["paint-correction", "ceramic-coating", "car-detailing"],
    group: "Detailing",
  },
  {
    slug: "paint-correction",
    name: "Paint correction",
    title: "Paint correction in London: swirl and scratch removal",
    description: "Two-stage paint correction at your home in London, with paint depth readings. Removes most swirls and light scratches. Ready for ceramic coating.",
    kicker: "Paint correction · London",
    h1: "Swirls out.",
    accent: "Depth back.",
    intro: "For paint that needs real work: a two-stage machine polish that removes most swirls, holograms and light scratches, done carefully at your home or garage.",
    body: [
      "We measure paint depth across the car before and during the work, so we only remove what’s safe. A heavier cutting stage takes out the defects, then a finishing stage brings back clarity and gloss.",
      "Correction is the ideal preparation for a ceramic coating, which locks the finish in for years. If you’re planning both, book Ceramic Coating and tell us about the paint.",
    ],
    includes: ["Full decontamination", "Paint depth readings throughout", "Two-stage machine polish", "Removes most swirls and light scratches", "Ready for ceramic coating"],
    goodFor: ["Heavy swirl marks", "Holograms from bad polishing", "Black and dark paint", "Cars about to be coated"],
    faqs: [
      ["Can every scratch be removed?", "Not always. If a scratch goes through the clear coat it can’t be polished out safely. Send photos for a quote and we’ll tell you honestly."],
      ["How long does paint correction take?", "Usually one to two days, depending on the car and condition."],
      ["Do you need a garage?", "Covered space helps but isn’t essential. We’ll talk it through when you book."],
    ],
    service: "paint-correction",
    related: ["ceramic-coating", "paint-enhancement", "supercar-detailing"],
    group: "Detailing",
  },
  {
    slug: "ceramic-coating",
    name: "Ceramic coating",
    title: "Ceramic coating in London, applied at your home",
    description: "Multi-year ceramic coating applied at your home in London, with an enhancement polish, wheels and glass coated, and an aftercare kit.",
    kicker: "Ceramic coating · London",
    h1: "Years of gloss,",
    accent: "in one visit.",
    intro: "A multi-year ceramic coating over freshly polished paint, plus wheels and glass, applied at your home, office or garage.",
    body: [
      "We wash, decontaminate and polish the paint first so the coating bonds to a clean, glossy surface. The coating then adds hardness, deep gloss and strong water beading, and makes the car far easier to keep clean.",
      "Wheels and glass are coated too, and you get an aftercare kit and guide. A maintenance wash every few weeks keeps the coating performing at its best.",
    ],
    includes: ["Enhancement polish included", "Multi-year ceramic coating", "Wheels and glass coated", "Aftercare kit and guide"],
    goodFor: ["New cars", "Freshly corrected paint", "Owners who want easier cleaning", "High-end and supercars"],
    faqs: [
      ["How long does a ceramic coating last?", "Several years with the right aftercare. We’ll explain exactly what to do in the aftercare guide."],
      ["Do you polish before coating?", "Yes. An enhancement polish is included; for heavy swirls, add Paint Correction first."],
      ["Can it be applied outdoors?", "It needs dry conditions while it cures. Covered space is best, and we’ll plan the timing around the weather."],
    ],
    service: "ceramic-coating",
    related: ["paint-correction", "new-car-protection", "mobile-car-wash"],
    group: "Detailing",
  },
  {
    slug: "new-car-protection",
    name: "New car protection",
    title: "New car paint protection in London",
    description: "Protect a new car from day one: light polish to remove delivery marks, then a multi-year ceramic coating, applied at your home in London.",
    kicker: "New cars · London",
    h1: "Protect it",
    accent: "from day one.",
    intro: "New cars often arrive with wash marks from the dealership. We correct those and coat the car before the first winter, so it stays looking new.",
    body: [
      "Even brand-new paint can carry swirls from handling and pre-delivery washes. Our Ceramic Coating package includes an enhancement polish to remove them before the coating goes on.",
      "Once coated, the car is far easier to wash, resists road grime and bird lime better, and keeps its gloss for years.",
    ],
    includes: ["Inspection of delivery condition", "Enhancement polish", "Multi-year ceramic coating", "Wheels and glass coated", "Aftercare guide"],
    goodFor: ["Brand-new cars", "Nearly-new purchases", "Leased cars you want to return in great condition"],
    faqs: [
      ["Does a new car need polishing?", "Often, yes. Delivery washes commonly leave light swirls, which are worth removing before coating."],
      ["When should I book?", "As soon as possible after collection, before the car has been washed by anyone else."],
      ["Will a coating affect my warranty?", "A coating sits on top of the clear coat rather than changing the paint. If you’re unsure, check your warranty terms or ask your dealer."],
    ],
    service: "new-car-protection",
    related: ["ceramic-coating", "paint-enhancement", "supercar-detailing"],
    group: "Detailing",
  },
  {
    slug: "supercar-detailing",
    name: "Supercar detailing",
    title: "Supercar and luxury car detailing in London",
    description: "Detailing for Ferrari, Lamborghini, McLaren, Porsche, Bentley and Rolls-Royce owners across London, any hour, at your home or garage.",
    kicker: "Supercars · Prestige · London",
    h1: "Detailing for cars",
    accent: "that deserve it.",
    intro: "Sports, performance and luxury cars are what we do. Careful methods, the right products and a detailer who treats your car like their own.",
    body: [
      "Supercars bring soft paint, matte finishes, exposed carbon, alcantara and complex wheels. We adjust methods and products to each car and never rush a job to fit the diary.",
      "From a weekly maintenance wash to paint correction and ceramic coating, every package is available for supercars, priced by size so you see the exact cost before you book.",
    ],
    includes: ["Safe-wash methods for soft paint", "Care for carbon, matte and alcantara", "Wheel and caliper detailing", "Choice of the same detailer every time"],
    goodFor: ["Ferrari, Lamborghini, McLaren", "Porsche 911 and GT models", "Bentley and Rolls-Royce", "Collections and garages"],
    faqs: [
      ["Do you work on matte paint and wraps?", "Yes. We use matte-safe products and never polish or wax matte finishes."],
      ["Can I have the same detailer every time?", "Yes. We’re a small, owner-run business, so the same detailer looks after your car every time."],
      ["Do you come to private garages?", "Yes, as well as homes, offices and underground car parks."],
    ],
    service: "full-valet",
    related: ["paint-correction", "ceramic-coating", "24-hour-car-detailing"],
    group: "Detailing",
  },
  {
    slug: "fleet-and-commercial",
    name: "Fleet and commercial detailing",
    title: "Fleet, dealership and commercial car detailing in London",
    description: "Car detailing for fleets, dealerships, prestige hire and chauffeur firms across London, out of hours if needed. Ask for a tailored quote.",
    kicker: "Fleets · Dealerships · Hire",
    h1: "Your fleet, ready",
    accent: "every morning.",
    intro: "We work overnight and out of hours, so cars are clean and ready before your working day starts. Ideal for chauffeur firms, prestige hire, dealerships and company fleets.",
    body: [
      "Tell us how many vehicles you have, where they’re kept and how often they need doing, and we’ll put together a schedule and a price. Because we’re mobile and open 24/7, we work around your operation rather than the other way round.",
      "Every job is tracked in our system, so you can see what was done, when and by whom.",
    ],
    includes: ["Overnight and out-of-hours slots", "Regular schedules", "Pre-sale and handover preparation", "Clear job records"],
    goodFor: ["Chauffeur and executive car firms", "Prestige and supercar hire", "Dealerships", "Company fleets"],
    faqs: [
      ["Do you offer contract pricing?", "Yes. Send us your fleet details for a tailored quote."],
      ["Can you work overnight?", "Yes. Message us on WhatsApp for 7pm to 7am call-outs: the price depends on the job, and evening work avoids the Congestion Charge in central London."],
      ["Do you handle vans?", "Send us the details and we’ll let you know."],
    ],
    quoteOnly: true,
    related: ["24-hour-car-detailing", "mobile-car-valeting", "supercar-detailing"],
    group: "Commercial and other vehicles",
  },
  {
    slug: "headlight-restoration",
    name: "Headlight restoration",
    title: "Headlight restoration in London",
    description: "Cloudy, yellow headlights restored at your home in London: sanded, polished and UV-sealed so they stay clear. Add to any detail.",
    kicker: "Extras · Headlights",
    h1: "Clear headlights,",
    accent: "brighter nights.",
    intro: "Yellow, cloudy headlights make a car look older and reduce light output. We sand, polish and UV-seal both lenses so they stay clear.",
    body: [
      "Headlight lenses are plastic and degrade in sunlight. Polishing alone wears off quickly, so we finish with a UV-resistant sealant to keep them clear for longer.",
      "Add headlight restoration to any package when you book.",
    ],
    includes: ["Wet sanding of both lenses", "Machine polishing", "UV-protective seal"],
    goodFor: ["Yellowed or hazy lenses", "Before an MOT", "Before selling"],
    faqs: [
      ["Can it help with an MOT?", "Restoring clarity can improve light output, but the MOT result depends on the full beam pattern and condition."],
      ["How long does it last?", "The UV seal helps the finish last much longer than polishing alone."],
      ["Can I book it on its own?", "It’s added to a package so we’re already there; pair it with a Maintenance valet for the lowest total."],
    ],
    addon: "Headlight restoration",
    service: "mini-valet",
    related: ["car-detailing", "engine-bay-cleaning", "paint-enhancement"],
    group: "Repairs and extras",
  },
  {
    slug: "engine-bay-cleaning",
    name: "Engine bay cleaning",
    title: "Engine bay cleaning and detailing in London",
    description: "Safe engine bay cleaning at your home in London: degreased, cleaned without flooding and dressed. Add to any package.",
    kicker: "Extras · Engine bay",
    h1: "Clean under",
    accent: "the bonnet too.",
    intro: "A clean engine bay looks great at a sale or a show and makes leaks easier to spot. We degrease and clean carefully, then dress plastics and rubbers.",
    body: [
      "We protect sensitive electrics, use a rinse-free method rather than flooding the bay, and finish with a non-greasy dressing.",
      "Add engine bay cleaning to any package when you book.",
    ],
    includes: ["Sensitive parts protected", "Degrease and rinse-free clean", "Plastics and rubbers dressed"],
    goodFor: ["Before selling", "Car shows", "Spotting leaks"],
    faqs: [
      ["Is it safe for my engine?", "Yes. We protect electrics and use a low-water method."],
      ["Do you do it on supercars?", "Yes, including mid-engined cars with engine covers."],
      ["How long does it add?", "About 30 minutes."],
    ],
    addon: "Engine bay clean",
    service: "full-valet",
    related: ["car-detailing", "headlight-restoration"],
    group: "Repairs and extras",
  },
  {
    slug: "pet-hair-removal",
    name: "Pet hair removal",
    title: "Dog hair removal from car seats and boots in London",
    description: "Stubborn dog and pet hair removed from seats, carpets and boot at your home in London. Add to any valet or detail.",
    kicker: "Extras · Pet hair",
    h1: "Dog hair,",
    accent: "gone.",
    intro: "Pet hair weaves into carpets and fabric and a normal vacuum won’t shift it. We use dedicated tools to lift it from seats, carpets and the boot.",
    body: [
      "Add pet hair removal to a Maintenance valet or Full Detail when you book. If your dog travels with you every day, a membership keeps on top of it.",
    ],
    includes: ["Seats and carpets", "Boot and parcel shelf", "Dedicated hair-removal tools"],
    goodFor: ["Dog owners", "Before selling", "Lease returns"],
    faqs: [
      ["Can you get all the hair out?", "We remove the vast majority, including embedded hair in carpets."],
      ["Do you clean dog-nose marks on windows?", "Yes, interior glass is included in every package."],
      ["How long does it add?", "About 30 minutes, depending on how much hair there is."],
    ],
    addon: "Pet hair removal",
    service: "mini-valet",
    related: ["interior-cleaning", "mobile-car-valeting", "leather-cleaning-and-protection"],
    group: "Interior",
  },
  {
    slug: "leather-cleaning-and-protection",
    name: "Leather cleaning and protection",
    title: "Car leather cleaning and protection in London",
    description: "Leather seats cleaned, conditioned and protected with a ceramic leather coating at your home in London. Keeps leather looking new.",
    kicker: "Extras · Leather",
    h1: "Leather that",
    accent: "stays soft.",
    intro: "Every Full Detail cleans and conditions leather. Add our leather coating to protect light-coloured and high-wear seats from dye transfer and wear.",
    body: [
      "We clean leather with a gentle, pH-balanced cleaner, condition it, and then apply a ceramic leather coating that resists denim dye transfer and makes future cleaning easier.",
    ],
    includes: ["Gentle leather clean", "Conditioning", "Ceramic leather coating"],
    goodFor: ["Light-coloured leather", "Bolsters that show wear", "New cars"],
    faqs: [
      ["Will it change how the leather feels?", "No. The coating is thin and keeps the natural feel."],
      ["Does it stop jeans staining the seats?", "It greatly reduces dye transfer and makes marks easy to wipe off."],
      ["How often should leather be cleaned?", "A light clean every few months keeps it in good condition."],
    ],
    addon: "Leather clean and condition",
    service: "full-valet",
    related: ["interior-cleaning", "car-detailing", "new-car-protection"],
    group: "Interior",
  },
  ...MORE_SERVICES,
];

export const seoService = (slug: string) => SEO_SERVICES.find((s) => s.slug === slug);
