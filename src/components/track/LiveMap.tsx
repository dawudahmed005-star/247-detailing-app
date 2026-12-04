"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

type LatLng = { lat: number; lng: number };

/** OpenStreetMap map with the customer's location and the detailer's live position. */
export function LiveMap({ destination, detailer }: { destination: LatLng | null; detailer: LatLng | null }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const marks = useRef<{ dest?: import("leaflet").Marker; det?: import("leaflet").Marker }>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current || map.current) return;
      const center = destination || { lat: 51.5099, lng: -0.1478 };
      map.current = L.map(el.current, { zoomControl: false, attributionControl: true }).setView([center.lat, center.lng], 14);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { attribution: "© OpenStreetMap contributors © CARTO", maxZoom: 19 }).addTo(map.current);
      L.control.zoom({ position: "bottomright" }).addTo(map.current);
      update(L);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { import("leaflet").then((L) => update(L)); });

  function update(L: typeof import("leaflet")) {
    if (!map.current) return;
    const pin = (color: string, ring: boolean) => L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11], html: `<div style="width:22px;height:22px;border-radius:50%;background:${color};border:3px solid #070707;box-shadow:${ring ? "0 0 0 8px rgba(201,162,74,.25)" : "none"}"></div>` });
    if (destination && !marks.current.dest) marks.current.dest = L.marker([destination.lat, destination.lng], { icon: pin("#F2F1EE", false), title: "Your car" }).addTo(map.current);
    if (detailer) {
      if (!marks.current.det) marks.current.det = L.marker([detailer.lat, detailer.lng], { icon: pin("#C9A24A", true), title: "Your detailer" }).addTo(map.current);
      else marks.current.det.setLatLng([detailer.lat, detailer.lng]);
      const pts = [[detailer.lat, detailer.lng], ...(destination ? [[destination.lat, destination.lng]] : [])] as [number, number][];
      map.current.fitBounds(L.latLngBounds(pts).pad(0.35), { maxZoom: 15 });
    }
  }

  return <div ref={el} className="w-full h-[min(56vh,460px)] rounded-lg overflow-hidden border border-line bg-graphite" aria-label="Map showing your detailer and your car" role="img" />;
}
