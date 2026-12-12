"use client";

// Holds the editable copy of the daily schedule + weekly program,
// the two tabs, and the "Save changes" logic.

import { useState } from "react";
import { CircleCheck, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { scheduleService, sortByTime } from "@/services/schedule.service";
import type { DayProgram, ScheduleItem, WeekDay } from "@/types";
import { DailyScheduleEditor } from "./DailyScheduleEditor";
import { ScheduleHeader } from "./ScheduleHeader";
import { WeeklyProgramEditor } from "./WeeklyProgramEditor";

const WEEK_DAYS: WeekDay[] = ["sunday", "monday", "tuesday", "wednesday", "thursday"];
type Tab = "daily" | "weekly";
type ErrorKey = "incompleteRow" | "saveFailed";

// Always 5 cards in the right order, even if the backend is missing a day
function allDays(days: DayProgram[]): DayProgram[] {
  return WEEK_DAYS.map((day) => days.find((d) => d.day === day) ?? { day, mainEvent: "", notes: "" });
}

// Text used to compare "what's on screen" with "what's saved"
const dailyKey = (items: ScheduleItem[]) =>
  JSON.stringify(sortByTime(items).map((i) => [i.time, i.activity.trim()]));
const weeklyKey = (days: DayProgram[]) =>
  JSON.stringify(days.map((d) => [d.day, d.mainEvent.trim(), d.notes.trim()]));

interface ScheduleEditorProps {
  initialDaily: ScheduleItem[];
  initialWeekly: DayProgram[];
}

export function ScheduleEditor({ initialDaily, initialWeekly }: ScheduleEditorProps) {
  const { t } = useLanguage();
  const s = t.schedule;

  const [tab, setTab] = useState<Tab>("daily");
  const [daily, setDaily] = useState(() => sortByTime(initialDaily));
  const [weekly, setWeekly] = useState(() => allDays(initialWeekly));
  // The last saved versions (to know if something changed)
  const [savedDailyKey, setSavedDailyKey] = useState(() => dailyKey(initialDaily));
  const [savedWeeklyKey, setSavedWeeklyKey] = useState(() => weeklyKey(allDays(initialWeekly)));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saved, setSaved] = useState(false);

  const dailyChanged = dailyKey(daily) !== savedDailyKey;
  const weeklyChanged = weeklyKey(weekly) !== savedWeeklyKey;
  const changed = dailyChanged || weeklyChanged;

  function edit<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
      setError(null);
    };
  }

  async function handleSave() {
    if (daily.some((i) => !i.time || !i.activity.trim())) {
      setTab("daily"); // show the rows that need fixing
      setError("incompleteRow");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      // Only send what changed
      if (dailyChanged) {
        const result = await scheduleService.saveDaily(
          daily.map((i) => ({ time: i.time, activity: i.activity.trim() })),
        );
        setDaily(sortByTime(result));
        setSavedDailyKey(dailyKey(result));
      }
      if (weeklyChanged) {
        const clean = weekly.map((d) => ({ ...d, mainEvent: d.mainEvent.trim(), notes: d.notes.trim() }));
        const result = allDays(await scheduleService.saveWeekly(clean));
        setWeekly(result);
        setSavedWeeklyKey(weeklyKey(result));
      }
      setSaved(true);
    } catch {
      setError("saveFailed");
    } finally {
      setSaving(false);
    }
  }

  const tabClass = (active: boolean) =>
    `rounded-xl px-6 py-3 font-bold transition-colors ${
      active ? "bg-primary-soft text-primary shadow-sm" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="space-y-6">
      <ScheduleHeader onSave={handleSave} saving={saving} disabled={!changed} unsaved={changed} />

      {saved && (
        <div role="status" className="flex items-center gap-3 rounded-xl bg-primary-soft px-4 py-3 font-semibold text-primary">
          <CircleCheck className="size-5 shrink-0" />
          <span className="flex-1">{s.saved}</span>
          <button type="button" onClick={() => setSaved(false)} title={s.dismiss} className="rounded p-1 hover:bg-white/60">
            <X className="size-4" />
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-absent">
          {s.errors[error]}
        </p>
      )}

      {/* Tabs */}
      <div role="tablist" className="inline-flex gap-1 rounded-2xl border border-line bg-white p-1.5">
        <button type="button" role="tab" aria-selected={tab === "daily"} onClick={() => setTab("daily")} className={tabClass(tab === "daily")}>
          {s.tabs.daily}
        </button>
        <button type="button" role="tab" aria-selected={tab === "weekly"} onClick={() => setTab("weekly")} className={tabClass(tab === "weekly")}>
          {s.tabs.weekly}
        </button>
      </div>

      <div role="tabpanel" className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
        {tab === "daily" ? (
          <DailyScheduleEditor items={daily} onChange={edit(setDaily)} showErrors={error === "incompleteRow"} />
        ) : (
          <WeeklyProgramEditor days={weekly} onChange={edit(setWeekly)} />
        )}
      </div>
    </div>
  );
}