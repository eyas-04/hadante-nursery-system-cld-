import type { Metadata } from "next";
import { StaffView } from "@/components/settings/StaffView";

export const metadata: Metadata = { title: "إدارة الموظفين | Staff" };

export default function StaffPage() {
  return <StaffView />;
}