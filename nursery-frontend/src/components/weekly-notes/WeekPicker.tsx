"use client";

// Shows one week (Sunday - Saturday) with buttons to go back / forward.
// Future weeks are blocked: you can't write notes for a week that hasn't started.

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate } from "@/i18n/format";
import { addDays, weekStartOf } from "@/lib/week";

interface WeekPickerProps {
  value: string; // the Sunday of the week, "YYYY-MM-DD"
  onChange: (weekStart: string) => void;
}

export function WeekPicker({ value, onChange }: WeekPickerProps) {
  const { t } = useLanguage();
  const w = t.weeklyNotes;
  const thisWeek = weekStartOf();
  const isThisWeek = value === thisWeek;

  const arrowClass =
    "flex size-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-white hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="flex h-14 items-center gap-1 rounded-xl border border-line bg-page px-2">
      {/* The arrows flip in Arabic so "back" always points to the start side */}
      <button type="button" onClick={() => onChange(addDays(value, -7))} title={w.previousWeek} className={arrowClass}>
        <ChevronRight className="size-5 ltr:rotate-180" />
      </button>
      <div className="flex-1 text-center">
        <p className="text-sm font-semibold" dir="ltr">
          {w.weekRange(formatDate(value), formatDate(addDays(value, 6)))}
        </p>
        {isThisWeek && <p className="text-xs text-primary">{w.thisWeek}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(addDays(value, 7))}
        disabled={isThisWeek || value > thisWeek}
        title={w.nextWeek}
        className={arrowClass}
      >
        <ChevronLeft className="size-5 ltr:rotate-180" />
      </button>
    </div>
  );
}