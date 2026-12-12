import type { Metadata } from "next";
import { SettingsHub } from "@/components/settings/SettingsHub";

export const metadata: Metadata = { title: "الإعدادات | Settings" };

export default function SettingsPage() {
  return <SettingsHub />;
}