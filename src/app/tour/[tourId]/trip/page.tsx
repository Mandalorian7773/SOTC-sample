import type { Metadata } from "next";
import { TripScreen } from "@/features/trip/trip-screen";

export const metadata: Metadata = { title: "Trip info" };

export default function TripPage() {
  return <TripScreen />;
}
