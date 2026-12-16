import type { Metadata } from "next";
import { PassportScreen } from "@/features/passport/passport-screen";

export const metadata: Metadata = { title: "Passport" };

export default function PassportPage() {
  return <PassportScreen />;
}
