// Shared data models. These MUST match the backend's types.
// When you get your friend's backend types, update the fields here
// (same names, same spelling) and everything else will follow.

export type ID = string;

// ---------- Users / auth ----------
export type UserRole = "admin" | "teacher" | "parent";

export interface User {
  id: ID;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  avatarUrl?: string | null;
}

// ---------- Groups (classes) ----------
// Short version, used inside other objects (e.g. child.group).
export interface GroupSummary {
  id: ID;
  name: string; // e.g. "البراعم"
}

export interface TeacherSummary {
  id: ID;
  name: string;
}

// Full version, used on the classes page.
export interface Group extends GroupSummary {
  minAgeMonths: number; // e.g. 12 = 1 year
  maxAgeMonths: number; // e.g. 24 = 2 years
  teacher: TeacherSummary | null; // responsible teacher
  studentsCount: number;
  basePrice: number; // monthly base price in JOD (dinars)
  extraHours: number; // late pick-up hours after 2:00 pm (0 = none)
  // Final price is NOT stored: it is calculated with finalPrice() in src/lib/pricing.ts
}

// Data sent when creating / updating a class.
export interface GroupInput {
  name: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  teacherId: ID | null;
  studentsCount: number;
  basePrice: number;
  extraHours: number;
}

// ---------- Parents ----------
// Short version, used inside other objects (e.g. child.parent).
export interface ParentSummary {
  id: ID;
  name: string;
  phone: string;
}

export type ParentRole = "father" | "mother";

// One parent inside a family.
export interface Parent extends ParentSummary {
  workplace?: string | null;
  photoUrl?: string | null;
}

// A family = one address + father + mother (either one can be missing).
export interface Family {
  id: ID;
  address: string;
  father: Parent | null;
  mother: Parent | null;
}

// Data sent when creating / updating one parent.
export interface ParentInput {
  name: string;
  phone: string;
  workplace: string | null;
  password?: string; // ONLY sent when a new password was typed
}

// Data sent when creating / updating a family.
export interface FamilyInput {
  address: string;
  father: ParentInput | null;
  mother: ParentInput | null;
}

// ---------- Children ----------
export type ChildStatus = "active" | "inactive" | "expired"; // expired = subscription ended

export interface Child {
  id: ID;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO date, e.g. "2021-03-14"
  photoUrl?: string | null;
  status: ChildStatus;
  group: GroupSummary | null;
  parent: ParentSummary;
  createdAt?: string;
  updatedAt?: string;
}

// Data sent when creating / updating a child (ids instead of full objects).
export interface ChildInput {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  photoUrl?: string | null;
  status: ChildStatus;
  groupId: ID | null;
  parentId: ID;
}

// Search / filter options for the children list.
export interface ChildFilters {
  search?: string; // child or parent name
  groupId?: ID;
  status?: ChildStatus;
}

// ---------- Subscriptions ----------
// active   = paid and running
// expiring = paid, but ends within the next 7 days
// expired  = the period has ended (the child's status becomes "expired" too)
// pending  = registered, waiting for the admin to confirm the payment
export type SubscriptionStatus = "active" | "expiring" | "expired" | "pending";

export type SubscriptionPlan = "full_time" | "part_time" | "daily";

export interface Subscription {
  id: ID;
  invoiceNumber: string; // e.g. "SUB-001"
  child: { id: ID; name: string };
  parent: ParentSummary;
  plan: SubscriptionPlan;
  amount: number; // in JOD (dinars)
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  status: SubscriptionStatus; // calculated by the backend
  paidAt: string | null; // ISO date-time, null while pending
}

// The 3 cards at the top of the subscriptions page.
export interface SubscriptionStats {
  collectedThisMonth: number; // JOD paid this month
  pendingCount: number; // waiting for payment confirmation
  overdueCount: number; // expired and not renewed
}

// Search / filter options for the subscriptions list.
export interface SubscriptionFilters {
  search?: string; // child name, parent name or invoice number
  status?: SubscriptionStatus;
  date?: string; // "YYYY-MM-DD": only subscriptions whose period includes this day
}

// ---------- Daily reports ----------
export type MealType = "breakfast" | "lunch" | "snack";
export type MealAmount = "all" | "half" | "none"; // أكل الكل / أكل النصف / لم يأكل
export type Mood = "happy" | "calm" | "sad" | "active" | "tired";

// null = the teacher did not fill this part
export type DailyReportMeals = Record<MealType, MealAmount | null>;

export interface NapTime {
  from: string; // "HH:mm", 24-hour, e.g. "12:30"
  to: string; // "HH:mm"
}

// What the website sends: ONE report for MANY children at once.
export interface DailyReportInput {
  childIds: ID[];
  date: string; // "YYYY-MM-DD"
  meals: DailyReportMeals;
  nap: NapTime | null; // null = no nap
  mood: Mood | null;
  notes: string; // "" = no notes
}

// One saved report for one child (what the mobile app reads).
export interface DailyReport {
  id: ID;
  child: { id: ID; name: string };
  date: string; // "YYYY-MM-DD"
  meals: DailyReportMeals;
  nap: NapTime | null;
  mood: Mood | null;
  notes: string;
  createdAt: string; // ISO date-time
}

// ---------- Weekly notes ----------
// Performance indicators, each from 0 to 100 (%)
export interface WeeklyScores {
  participation: number; // التفاعل والمشاركة
  focus: number; // الاستيعاب والتركيز
  behavior: number; // السلوك العام
}

// One note per child per week.
export interface WeeklyNote {
  id: ID;
  child: { id: ID; name: string };
  weekStart: string; // "YYYY-MM-DD", always a Sunday
  scores: WeeklyScores;
  skills: string[]; // new skills learned this week
  behaviorProgress: string; // تطور سلوكي
  recommendations: string; // توصيات للأهل
  updatedAt: string; // ISO date-time
}

// What the website sends when saving a note.
export interface WeeklyNoteInput {
  childId: ID;
  weekStart: string;
  scores: WeeklyScores;
  skills: string[];
  behaviorProgress: string;
  recommendations: string;
}

// ---------- Program & schedule ----------
// One row of the daily schedule (same every day).
export interface ScheduleItem {
  id: ID;
  time: string; // "HH:mm", 24-hour, e.g. "13:00"
  activity: string; // e.g. "الفطور"
}

// What the website sends for one row (the backend gives the ids).
export interface ScheduleItemInput {
  time: string;
  activity: string;
}

// Nursery days: Sunday to Thursday
export type WeekDay = "sunday" | "monday" | "tuesday" | "wednesday" | "thursday";

// The weekly program: one card per day.
export interface DayProgram {
  day: WeekDay;
  mainEvent: string; // e.g. "يوم الألوان"
  notes: string; // e.g. "ارتداء اللون الأحمر" ("" = none)
}

// ---------- Settings ----------
// Profile of the logged-in manager
export interface ProfileInput {
  name: string;
  email: string;
  password?: string; // ONLY sent when a new password was typed
}

// The nursery itself (name, contact, logo, brand color)
export interface Facility {
  name: string;
  phone: string;
  address: string;
  logoUrl: string | null;
  primaryColor: string; // "#RRGGBB"
}

// The nursery's own plan for using this system (not the children's subscriptions)
export type BillingStatus = "active" | "expired";

export interface BillingInvoice {
  id: ID;
  invoiceNumber: string; // e.g. "INV-2025-001"
  planName: string;
  date: string; // "YYYY-MM-DD"
  amount: number; // JOD
  status: "paid" | "unpaid";
}

export interface BillingInfo {
  planName: string; // e.g. "الباقة الاحترافية"
  status: BillingStatus;
  price: number; // JOD per year
  endDate: string; // "YYYY-MM-DD"
  invoices: BillingInvoice[]; // newest first
}

// Staff
export type StaffRole = "headTeacher" | "teacher" | "assistant" | "nurse" | "cook" | "driver";

export interface Staff {
  id: ID;
  name: string;
  role: StaffRole;
  dateOfBirth: string; // "YYYY-MM-DD"
  area: string; // where they live, e.g. "عمّان، خلدا"
  phone: string;
  photoUrl?: string | null;
}

// ---------- Dashboard ----------
export interface DashboardStats {
  totalChildren: number;
  totalChildrenChange: number; // % change vs last month, e.g. 12 = +12%
  activeSubscriptions: number;
  activeSubscriptionsChange: number;
  reportsSentToday: number; // daily reports sent today (out of totalChildren)
  reportsChange: number;
  monthlyRevenue: number;
  monthlyRevenueChange: number;
  updatedAt: string; // ISO date-time
}

export interface RevenuePoint {
  month: string; // "YYYY-MM", e.g. "2026-01"
  amount: number;
}

export interface AttendanceSummary {
  date: string; // "YYYY-MM-DD"
  present: number;
  absent: number;
  excused: number; // استئذان
}

export type ActivityType =
  | "child_registered"
  | "subscription_renewed"
  | "daily_report_sent"
  | "system_alert";

export interface Activity {
  id: ID;
  type: ActivityType;
  actorName: string; // who did it, e.g. "Mohammed Ali" or "System"
  message?: string; // optional extra text from the backend
  createdAt: string; // ISO date-time
}

// ---------- Login ----------
export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  token: string; // JWT sent back by the backend
  user: User;
}