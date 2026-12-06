// Blog: helpful, original guides that answer what people search for, each linking to the matching service.
// Add a post by adding an object here; it appears on /blog, in the sitemap and in Google's article data.

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  category: "Guides" | "Paint" | "Interior" | "247 Detailing";
  intro: string;
  sections: { h: string; p?: string[]; list?: string[] }[];
  service: string; // seoServices slug for the call to action
  related: string[]; // other post slugs
};

export const POSTS: Post[] = [
  {
    slug: "car-wash-vs-valeting-vs-detailing",
    title: "Car wash vs valeting vs detailing: what’s the difference?",
    description: "A car wash, a valet and a detail are very different jobs. Here’s what each one includes, what it costs and which your car actually needs.",
    date: "2026-12-04", minutes: 5, category: "Guides",
    intro: "The three words get used as if they mean the same thing. They don’t, and choosing the wrong one either wastes money or leaves your car only half done.",
    sections: [
      { h: "A car wash: the outside, quickly", p: ["A wash cleans the outside of the car. At a roller wash or a hand-wash bay it’s fast and cheap, but brushes and shared mitts drag grit across the paint, which is where most swirl marks come from.", "A proper hand wash with the two-bucket method and clean microfibre avoids that damage. It’s the foundation of everything else."] },
      { h: "A valet: inside and out, tidy", p: ["A valet adds the interior: vacuuming, wiping down the dash and doors, cleaning the glass. The goal is a clean, presentable car, done regularly."], list: ["Hand wash, wheels and tyres", "Interior vacuum and wipe-down", "Glass inside and out"] },
      { h: "A detail: deep clean, correction and protection", p: ["Detailing goes further. The paint is decontaminated to remove iron fallout and tar that washing leaves behind, leather is cleaned and conditioned, and surfaces are protected so they stay clean for longer.", "At the top end, detailing includes machine polishing to remove swirls and ceramic coating to protect the finish for years."] },
      { h: "Which do you need?", list: ["Car in good condition, used daily: a regular valet", "Car hasn’t been properly cleaned for months: a full detail", "Paint looks dull or swirly: an enhancement or paint correction", "New car or freshly polished paint: a ceramic coating"] },
    ],
    service: "car-detailing", related: ["how-often-should-you-valet-your-car", "how-to-choose-a-detailing-package"],
  },
  {
    slug: "is-car-detailing-worth-it",
    title: "Is professional car detailing worth it?",
    description: "What you actually get for the money, when detailing pays for itself, and when a simple valet is enough.",
    date: "2026-12-04", minutes: 4, category: "Guides",
    intro: "Detailing isn’t cheap, so it’s fair to ask what you get for it. For some cars it’s easily worth it; for others a regular valet does the job.",
    sections: [
      { h: "It protects what you paid for", p: ["Paint is the most expensive part of a car to put right. Swirls, bird lime etching and water spots all get worse if they’re left. A detail removes contamination before it does lasting damage and adds protection on top."] },
      { h: "It shows when you sell", p: ["A car with glossy, swirl-free paint and a fresh interior looks cared for, and buyers pay for that. Many owners book a detail before listing a car or returning a lease."] },
      { h: "It saves your time", p: ["A full detail done properly takes hours. A mobile detailer does it on your driveway or in your car park while you get on with your day, or overnight while you sleep."] },
      { h: "When a valet is enough", list: ["The paint is already in good condition", "You just want it clean and tidy each week", "It’s a run-around rather than a car you love"] },
      { h: "When detailing is worth it", list: ["Sports, performance and luxury cars", "Dark paint that shows every mark", "Before a sale or lease return", "After a winter of road salt"] },
    ],
    service: "car-detailing", related: ["car-wash-vs-valeting-vs-detailing", "how-to-choose-a-detailing-package"],
  },
  {
    slug: "how-often-should-you-valet-your-car",
    title: "How often should you valet your car?",
    description: "Weekly, fortnightly or monthly? How often to valet and detail a car in London, depending on how you use it.",
    date: "2026-12-04", minutes: 4, category: "Guides",
    intro: "There’s no single answer, but there is a right answer for how you use your car. Here’s a simple guide.",
    sections: [
      { h: "Daily drivers in London", p: ["Traffic film, brake dust and city grime build up fast. A valet every one to two weeks keeps a daily car looking right and stops dirt bonding to the paint."] },
      { h: "Weekend and occasional cars", p: ["A car that lives in a garage needs far less: a maintenance wash once or twice a month and a full detail once or twice a year."] },
      { h: "Ceramic-coated cars", p: ["Coated cars are easier to keep clean, but they still need a gentle maintenance wash every two to four weeks to keep the coating performing."] },
      { h: "A simple rhythm", list: ["Every 1–2 weeks: maintenance valet", "Every 3–6 months: full detail", "Every 1–2 years: enhancement polish (or a ceramic coating to skip it)"] },
      { h: "Make it automatic", p: ["A membership books the same detailer on a regular schedule, so the car is always done without you having to remember."] },
    ],
    service: "mobile-car-valeting", related: ["car-wash-vs-valeting-vs-detailing", "keep-your-car-looking-new"],
  },
  {
    slug: "what-is-an-enhancement-detail",
    title: "What is an enhancement detail?",
    description: "An enhancement detail brings the gloss back to tired paint with a single-stage machine polish. Here’s what it involves and who it’s for.",
    date: "2026-12-04", minutes: 4, category: "Paint",
    intro: "If your paint looks flat or hazy in the sun, an enhancement detail is usually the answer. It sits between a full detail and full paint correction.",
    sections: [
      { h: "What happens", list: ["Full wash and chemical decontamination", "Clay bar to remove bonded contamination", "Single-stage machine polish of every panel", "Sealant for around 12 months of protection"] },
      { h: "What it fixes", p: ["Light swirls, haze and the dullness that builds up from years of washing. Most cars look noticeably deeper and glossier afterwards."] },
      { h: "What it doesn’t fix", p: ["Deep swirls, holograms from poor polishing and heavier scratches need paint correction, which uses more than one polishing stage and paint depth readings."] },
      { h: "How long it takes", p: ["About a day for most cars, done at your home or garage."] },
    ],
    service: "paint-enhancement", related: ["paint-correction-or-ceramic-coating", "why-your-car-looks-dirty-after-washing"],
  },
  {
    slug: "paint-correction-or-ceramic-coating",
    title: "Paint correction or ceramic coating: which do you need?",
    description: "Correction removes defects; coating protects the finish. Here’s how to tell which your car needs, and why the best results come from both.",
    date: "2026-12-04", minutes: 5, category: "Paint",
    intro: "They’re often mentioned together, but they do opposite jobs. One takes damage away; the other stops it coming back.",
    sections: [
      { h: "Paint correction removes", p: ["Correction machine-polishes away a thin layer of clear coat to remove swirls, holograms and light scratches. It’s the only way to genuinely remove those defects."] },
      { h: "Ceramic coating protects", p: ["A coating bonds to the paint and adds a hard, glossy, water-repellent layer that lasts years. It doesn’t remove defects; it locks in whatever finish is underneath."] },
      { h: "So which first?", p: ["If the paint has visible swirls, correct it first, otherwise you’ll be sealing the swirls in for years. If the paint is already good, as on most new cars, a light enhancement polish then a coating is enough."] },
      { h: "A quick check", list: ["Look at the paint under a torch or in direct sun", "Fine circular scratches everywhere: correction first", "Mostly clear and glossy: enhancement and coating", "New car: coating, ideally before the first winter"] },
    ],
    service: "ceramic-coating", related: ["what-is-an-enhancement-detail", "keep-your-car-looking-new"],
  },
  {
    slug: "why-your-car-looks-dirty-after-washing",
    title: "Why your car still looks dirty after you’ve washed it",
    description: "Streaks, dull paint and gritty-feeling panels after a wash usually come down to a few causes. Here’s what’s going on and how to fix it.",
    date: "2026-12-04", minutes: 4, category: "Paint",
    intro: "You’ve washed it, but it still doesn’t look clean. It’s one of the most common complaints, and it’s rarely about how hard you scrubbed.",
    sections: [
      { h: "Bonded contamination", p: ["Iron particles from brake dust and industrial fallout stick to the paint and won’t wash off. Run your hand over a clean panel in a sandwich bag: if it feels gritty, it needs decontaminating."] },
      { h: "Water spots", p: ["London’s hard water leaves mineral spots if a car dries in the sun or isn’t dried properly. Over time they can etch into the clear coat."] },
      { h: "Swirls", p: ["Fine scratches from brushes and dirty mitts scatter light, so the paint looks dull even when it’s clean. Only polishing removes them."] },
      { h: "The fix", list: ["Two-bucket hand wash and proper drying", "Iron and tar removal, then a clay bar", "Machine polish if swirls are the problem", "Sealant or coating to keep it clean for longer"] },
    ],
    service: "car-detailing", related: ["paint-damage-mistakes", "what-is-an-enhancement-detail"],
  },
  {
    slug: "paint-damage-mistakes",
    title: "6 everyday habits that damage your car’s paint",
    description: "Most paint damage comes from habits, not accidents. Six common mistakes that cause swirls and etching, and what to do instead.",
    date: "2026-12-04", minutes: 4, category: "Paint",
    intro: "Paint rarely gets ruined in one go. It’s the small things, repeated every week, that add up to swirls, etching and a dull finish.",
    sections: [
      { h: "The mistakes", list: ["Automatic car washes with brushes: the main cause of swirls", "One bucket and a sponge: grit gets dragged across every panel", "Drying with a chamois or old towel instead of plush microfibre", "Leaving bird droppings to bake in the sun: they can etch within days", "Washing in direct sunlight: water spots and streaks", "Wiping dust off a dry car: like using fine sandpaper"] },
      { h: "What to do instead", p: ["Use two buckets with grit guards, a clean mitt and a plush drying towel. Remove bird lime as soon as you see it with a quick detailer spray. Or leave it to a professional who uses safe methods every time."] },
    ],
    service: "mobile-car-wash", related: ["why-your-car-looks-dirty-after-washing", "protect-your-paint-in-a-london-winter"],
  },
  {
    slug: "car-detailing-at-night-in-london",
    title: "Out-of-hours car valeting: when a night or early slot makes sense",
    description: "When an out-of-hours call-out is worth it, how to arrange one, which jobs can be done at night and how it avoids the Congestion Charge in central London.",
    date: "2026-12-04", minutes: 3, category: "247 Detailing",
    intro: "Our standard hours are 7am to 7pm, but we’re open 24/7 for out-of-hours call-outs. Here’s when a night or early slot is worth it.",
    sections: [
      { h: "How it’s priced", p: ["Bookings starting between 7pm and 7am are out-of-hours call-outs, arranged on WhatsApp rather than booked online. The price depends on the job, the time and how far we travel, so we agree it with you before we set off. No surprises."] },
      { h: "When it’s worth it", list: ["A car needed first thing for a wedding, event or sale", "Sickness or a spill that can’t wait until morning", "A car that is only free overnight", "Central London jobs, where evening slots avoid the Congestion Charge"] },
      { h: "What can be done at night", p: ["The quick packages: exterior only, interior only and mini valet. Longer work such as full valets, deep cleans, paint correction and ceramic coating is daytime only, so it’s done properly in good light."] },
      { h: "Quiet and tidy", p: ["We work quietly with battery-powered tools and never run a petrol generator at night, so late jobs don’t disturb neighbours or building staff. Your detailer messages you with how many minutes away they are."] },
    ],
    service: "24-hour-car-detailing", related: ["how-often-should-you-valet-your-car", "car-valet-at-work"],
  },
  {
    slug: "car-valet-at-work",
    title: "Can you get your car valeted at work in London?",
    description: "Yes. A mobile valet at your office or work car park means your car is cleaned while you work. Here’s how it works and what we need from you.",
    date: "2026-12-04", minutes: 3, category: "Guides",
    intro: "If your car sits in a car park all day, that’s the perfect time to clean it. Mobile valeting at work is simple to arrange.",
    sections: [
      { h: "How it works", list: ["Book a slot during your working day", "Add the car park, level and bay in your booking notes", "Leave the keys at reception if we need inside the car", "We text you when we arrive and when we’re finished"] },
      { h: "What we need", p: ["Access to the car and a little space around it. We bring our own water and power and capture our run-off, so most office and underground car parks are fine."] },
      { h: "For businesses", p: ["If several colleagues or company cars need doing, we can set up a regular schedule. Ask us about fleet and commercial work."] },
    ],
    service: "mobile-car-valeting", related: ["car-detailing-at-night-in-london", "how-often-should-you-valet-your-car"],
  },
  {
    slug: "how-to-choose-a-detailing-package",
    title: "How to choose the right detailing package",
    description: "Maintenance, Full Detail, Enhancement, Paint Correction or Ceramic Coating? A quick guide to picking the right package for your car.",
    date: "2026-12-04", minutes: 4, category: "Guides",
    intro: "Five packages, one question: what does your car need right now? Here’s how to decide in a minute.",
    sections: [
      { h: "Maintenance", p: ["For cars already in good shape that need keeping that way. A safe hand wash, wheels, glass and interior tidy."] },
      { h: "Full Detail", p: ["Our most booked package. A deep clean inside and out with decontamination, leather care and a sealant. Ideal a few times a year."] },
      { h: "Enhancement", p: ["For dull or lightly swirled paint. A single-stage machine polish brings back the gloss."] },
      { h: "Paint Correction", p: ["For paint with obvious swirls and light scratches. Two polishing stages with paint depth readings."] },
      { h: "Ceramic Coating", p: ["For long-term protection, especially on new or freshly polished cars. Includes an enhancement polish first."] },
      { h: "Still not sure?", p: ["Send us a few photos and we’ll recommend the right package and give you a price."] },
    ],
    service: "car-detailing", related: ["car-wash-vs-valeting-vs-detailing", "paint-correction-or-ceramic-coating"],
  },
  {
    slug: "keep-your-car-looking-new",
    title: "How to keep your car looking new for longer",
    description: "Simple habits and the right protection keep a car looking showroom-fresh for years. Here’s what actually makes a difference.",
    date: "2026-12-04", minutes: 4, category: "Guides",
    intro: "Cars that still look new after five years aren’t lucky. They’re washed safely, protected and looked after on a schedule.",
    sections: [
      { h: "Wash it safely", p: ["Most long-term damage comes from washing badly. A two-bucket hand wash and proper drying keep swirls away."] },
      { h: "Protect the paint", p: ["A sealant lasts months; a ceramic coating lasts years. Either way, protected paint resists dirt, water spots and fading."] },
      { h: "Look after the inside", p: ["Clean and condition leather a few times a year, and protect light-coloured seats from dye transfer with a leather coating."] },
      { h: "Stay on schedule", list: ["Maintenance wash every 1–2 weeks", "Full detail every 3–6 months", "Top up protection once a year"] },
    ],
    service: "ceramic-coating", related: ["how-often-should-you-valet-your-car", "paint-damage-mistakes"],
  },
  {
    slug: "protect-your-paint-in-a-london-winter",
    title: "How to protect your car’s paint through a London winter",
    description: "Road salt, grime and short days are hard on paint. How to protect your car this winter and what to do when spring comes.",
    date: "2026-12-04", minutes: 4, category: "Paint",
    intro: "Winter is the hardest season on a car’s finish. Salt and road grime cling to paint and wheels, and dark evenings mean cars get washed less.",
    sections: [
      { h: "Before the cold sets in", p: ["Get a layer of protection on: a sealant at minimum, or a ceramic coating for the longest-lasting protection. Protected paint sheds grime and salt much more easily."] },
      { h: "Through the winter", list: ["Wash every week or two to stop salt building up", "Pay attention to wheels, arches and lower panels", "Don’t wipe dry dirt off: always wash it off"] },
      { h: "Dark evenings aren’t a problem", p: ["We’re open 24/7 and work under our own lighting, so your car can be washed in the evening or overnight, whatever the time of year."] },
      { h: "In spring", p: ["A full detail with decontamination removes the winter’s build-up and gets the car ready for summer."] },
    ],
    service: "ceramic-coating", related: ["paint-damage-mistakes", "keep-your-car-looking-new"],
  },
];

export const post = (slug: string) => POSTS.find((p) => p.slug === slug);
