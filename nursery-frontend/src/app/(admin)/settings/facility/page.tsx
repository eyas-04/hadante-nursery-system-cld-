import type { Metadata } from "next";
import { FacilityView } from "@/components/settings/FacilityView";

export const metadata: Metadata = { title: "بيانات المنشأة | Facility" };

export default function FacilityPage() {
  return <FacilityView />;
}