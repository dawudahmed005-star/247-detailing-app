import { pgTable, serial, text, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  notes: text("notes"),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const vehicles = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  make: text("make").notNull(),
  model: text("model").notNull(),
  size: text("size").notNull(),
  colour: text("colour"),
  reg: text("reg"),
  notes: text("notes"),
  hidden: boolean("hidden").default(false).notNull(),
});

export const detailers = pgTable("detailers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  bio: text("bio"),
  photoUrl: text("photo_url"),
  phone: text("phone"),
  pin: text("pin").notNull(),
  areas: text("areas"),
  active: boolean("active").default(true).notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  summary: text("summary").notNull(),
  includes: text("includes").notNull(),
  durationMins: integer("duration_mins").notNull(),
  priceStandard: integer("price_standard").notNull(),
  priceSuv: integer("price_suv").notNull(),
  priceSupercar: integer("price_supercar").notNull(),
  priceSmall: integer("price_small"),
  priceMedium: integer("price_medium"),
  priceLarge: integer("price_large"),
  priceXl: integer("price_xl"),
  category: text("category").default("valet").notNull(),
  details: text("details"),
  nightOk: boolean("night_ok").default(true).notNull(),
  depositType: text("deposit_type").notNull(),
  depositValue: integer("deposit_value").notNull(),
  featured: boolean("featured").default(false).notNull(),
  sort: integer("sort").default(0).notNull(),
  active: boolean("active").default(true).notNull(),
});

export const addons = pgTable("addons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  durationMins: integer("duration_mins").default(0).notNull(),
  sort: integer("sort").default(0).notNull(),
  active: boolean("active").default(true).notNull(),
});

export type BookedAddon = { id: number; name: string; price: number };
export type BreakdownLine = { label: string; amount: number; kind: string };

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  customerId: integer("customer_id").notNull(),
  vehicleId: integer("vehicle_id").notNull(),
  serviceId: integer("service_id").notNull(),
  detailerId: integer("detailer_id"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  address: text("address").notNull(),
  postcode: text("postcode").notNull(),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  parkingNotes: text("parking_notes"),
  addons: jsonb("addons").$type<BookedAddon[]>().default([]).notNull(),
  priceTotal: integer("price_total").notNull(),
  depositAmount: integer("deposit_amount").notNull(),
  depositPaid: boolean("deposit_paid").default(false).notNull(),
  balancePaid: boolean("balance_paid").default(false).notNull(),
  status: text("status").default("pending_payment").notNull(),
  stripeSessionId: text("stripe_session_id"),
  internalNotes: text("internal_notes"),
  completionNotes: text("completion_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  onWayAt: timestamp("on_way_at", { withTimezone: true }),
  arrivedAt: timestamp("arrived_at", { withTimezone: true }),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  vehicleType: text("vehicle_type"),
  breakdown: jsonb("breakdown").$type<BreakdownLine[]>().default([]).notNull(),
  etaMinutes: integer("eta_minutes"),
  etaAt: timestamp("eta_at", { withTimezone: true }),
});

export const locationPings = pgTable("location_pings", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const memberships = pgTable("memberships", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  vehicleId: integer("vehicle_id"),
  plan: text("plan").notNull(),
  priceMonthly: integer("price_monthly").notNull(),
  status: text("status").default("pending").notNull(),
  postcode: text("postcode"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  postcode: text("postcode"),
  car: text("car"),
  service: text("service"),
  message: text("message"),
  photos: jsonb("photos").$type<string[]>().default([]).notNull(),
  status: text("status").default("new").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const enquiryPhotos = pgTable("enquiry_photos", {
  id: serial("id").primaryKey(),
  enquiryId: integer("enquiry_id").notNull(),
  mime: text("mime").notNull(),
  data: text("data").notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id"),
  channel: text("channel").notNull(),
  recipient: text("recipient").notNull(),
  body: text("body").notNull(),
  sent: boolean("sent").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const loginCodes = pgTable("login_codes", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  attempts: integer("attempts").default(0).notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
