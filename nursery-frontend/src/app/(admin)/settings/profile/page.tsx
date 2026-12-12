import type { Metadata } from "next";
import { ProfileView } from "@/components/settings/ProfileView";

export const metadata: Metadata = { title: "الملف الشخصي | Profile" };

export default function ProfilePage() {
  return <ProfileView />;
}