import type { Metadata } from "next";
import { MySubscriptionView } from "@/components/settings/MySubscriptionView";

export const metadata: Metadata = { title: "اشتراكاتي | My subscription" };

export default function MySubscriptionPage() {
  return <MySubscriptionView />;
}