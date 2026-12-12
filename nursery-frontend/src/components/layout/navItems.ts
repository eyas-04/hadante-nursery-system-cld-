import {
  CalendarDays,
  Contact,
  CreditCard,
  FileText,
  LayoutGrid,
  NotebookPen,
  Settings,
  Shapes,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/i18n/ar";

export interface NavItem {
  href: string;
  labelKey: keyof Dictionary["nav"];
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { href: "/dashboard", labelKey: "dashboard", icon: LayoutGrid },
  { href: "/children", labelKey: "children", icon: Users },
  { href: "/classes", labelKey: "classes", icon: Shapes },
  { href: "/parents", labelKey: "parents", icon: Contact },
  { href: "/subscriptions", labelKey: "subscriptions", icon: CreditCard },
  { href: "/daily-reports", labelKey: "dailyReports", icon: FileText },
  { href: "/weekly-notes", labelKey: "weeklyNotes", icon: NotebookPen },
  { href: "/schedule", labelKey: "schedule", icon: CalendarDays },
  { href: "/settings", labelKey: "settings", icon: Settings },
];