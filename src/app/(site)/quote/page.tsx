import { getCatalog } from "@/lib/catalog";
import { QuoteForm } from "@/components/forms/QuoteForm";

export const metadata = { title: "Get a photo quote", description: "Send photos of your car for a firm quote on paint correction, ceramic coating or anything unusual." };
export const dynamic = "force-dynamic";

export default async function Quote() {
  const { services } = await getCatalog();
  return (
    <div className="wrap max-w-4xl py-[clamp(32px,6vw,80px)] pb-32 flex flex-col gap-8">
      <div className="flex flex-col gap-3"><div className="label">Photo quote</div><h1 className="display text-[clamp(34px,5vw,60px)] leading-none">Send a few photos.<br /><span className="text-ignition">Get a firm price.</span></h1>
        <p className="text-lg text-chrome max-w-2xl">Best for paint correction, ceramic coating, very dirty interiors or anything unusual. Standard packages can be booked straight away online.</p></div>
      <QuoteForm services={services.map((s) => s.name)} />
    </div>
  );
}
