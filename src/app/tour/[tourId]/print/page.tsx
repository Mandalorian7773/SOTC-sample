import type { Metadata } from "next";
import { PrintScreen } from "@/features/trip/print-screen";

export const metadata: Metadata = { title: "Printable itinerary" };

export default function PrintPage() {
  return <PrintScreen />;
}
