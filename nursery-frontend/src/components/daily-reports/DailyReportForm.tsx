"use client";

// Left panel: the report itself (meals, sleep, mood, notes) + the send button.
// The same report is sent to every selected child.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleCheck, Coffee, Moon, PencilLine, Send, Smile, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, toISODate } from "@/i18n/format";
import { dailyReportsService } from "@/services/dailyReports.service";
import type { DailyReportMeals, ID, MealAmount, MealType, Mood } from "@/types";
import { OptionButton } from "./OptionButton";

const MEALS: MealType[] = ["breakfast", "lunch", "snack"];
const MOODS: Mood[] = ["happy", "calm", "sad", "active", "tired"];
const EMPTY_MEALS: DailyReportMeals = { breakfast: null, lunch: null, snack: null };

type ErrorKey = "noChildren" | "empty" | "napTimes" | "sendFailed";

interface DailyReportFormProps {
  childIds: ID[];
  onSent: () => void; // called after a successful send (to clear the selected children)
}

// Small colored title for each part of the form
function SectionTitle({ icon: Icon, label, className }: { icon: typeof Coffee; label: string; className: string }) {
  return (
    <h3 className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-bold ${className}`}>
      <Icon className="size-5" />
      {label}
    </h3>
  );
}

export function DailyReportForm({ childIds, onSent }: DailyReportFormProps) {
  const { t } = useLanguage();
  const r = t.dailyReports;
  const today = toISODate();

  // Form fields
  const [meals, setMeals] = useState<DailyReportMeals>(EMPTY_MEALS);
  const [tookNap, setTookNap] = useState(false);
  const [napFrom, setNapFrom] = useState("");
  const [napTo, setNapTo] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [notes, setNotes] = useState("");

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [sentCount, setSentCount] = useState<number | null>(null); // shows the success message

  // Hide the success message after 5 seconds
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  // Clicking a selected choice again un-selects it
  function pickMeal(meal: MealType, amount: MealAmount) {
    setError(null);
    setMeals((m) => ({ ...m, [meal]: m[meal] === amount ? null : amount }));
  }

  function resetForm() {
    setMeals(EMPTY_MEALS);
    setTookNap(false);
    setNapFrom("");
    setNapTo("");
    setMood(null);
    setNotes("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSentCount(null);

    // Checks
    const hasMeal = MEALS.some((m) => meals[m] !== null);
    if (childIds.length === 0) return setError("noChildren");
    if (!hasMeal && !tookNap && !mood && !notes.trim()) return setError("empty");
    if (tookNap && (!napFrom || !napTo || napTo <= napFrom)) return setError("napTimes");

    setError(null);
    setSending(true);
    try {
      await dailyReportsService.send({
        childIds,
        date: today,
        meals,
        nap: tookNap ? { from: napFrom, to: napTo } : null,
        mood,
        notes: notes.trim(),
      });
      setSentCount(childIds.length);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setSentCount(null), 5000);
      resetForm();
      onSent();
    } catch {
      setError("sendFailed");
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setError(null)} // typing in any field hides the old error
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
    >
      {/* Title + today's date */}
      <div className="flex items-center justify-between gap-4 border-b border-line p-5">
        <h2 className="text-xl font-bold">{r.formTitle}</h2>
        <span className="rounded-lg border border-line bg-page px-3 py-1.5 text-sm text-muted">
          {formatDate(today)}
        </span>
      </div>

      <div className="flex-1 space-y-8 p-5">
        {/* Success message */}
        {sentCount !== null && (
          <div role="status" className="flex items-center gap-3 rounded-xl bg-primary-soft px-4 py-3 font-semibold text-primary">
            <CircleCheck className="size-5 shrink-0" />
            <span className="flex-1">{r.sent(sentCount)}</span>
            <button type="button" onClick={() => setSentCount(null)} title={r.dismiss} className="rounded p-1 hover:bg-white/60">
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Meals */}
        <div className="space-y-4">
          <SectionTitle icon={Coffee} label={r.meals} className="bg-orange-50 text-stat-orange" />
          <div className="grid gap-4 md:grid-cols-3">
            {MEALS.map((meal) => (
              <div key={meal} className="space-y-3 rounded-2xl bg-page p-4">
                <p className="font-bold">{r.mealNames[meal]}</p>
                <div className="grid grid-cols-2 gap-2">
                  <OptionButton label={r.mealAmounts.all} selected={meals[meal] === "all"} onClick={() => pickMeal(meal, "all")} />
                  <OptionButton label={r.mealAmounts.half} selected={meals[meal] === "half"} onClick={() => pickMeal(meal, "half")} />
                  <OptionButton label={r.mealAmounts.none} selected={meals[meal] === "none"} onClick={() => pickMeal(meal, "none")} className="col-span-2" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          {/* Sleep */}
          <div className="space-y-4">
            <SectionTitle icon={Moon} label={r.sleep} className="bg-purple-50 text-stat-purple" />
            <div className="space-y-4 rounded-2xl bg-page p-4">
              <label className="flex h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 font-bold">
                {r.tookNap}
                <input
                  type="checkbox"
                  checked={tookNap}
                  onChange={(e) => setTookNap(e.target.checked)}
                  className="size-5 accent-primary"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-sm text-muted">
                  <span>{r.from}</span>
                  <input
                    type="time"
                    value={napFrom}
                    onChange={(e) => setNapFrom(e.target.value)}
                    disabled={!tookNap}
                    className="h-12 w-full rounded-xl border border-line bg-white px-3 text-ink outline-none focus:border-primary disabled:opacity-50"
                  />
                </label>
                <label className="space-y-1 text-sm text-muted">
                  <span>{r.to}</span>
                  <input
                    type="time"
                    value={napTo}
                    onChange={(e) => setNapTo(e.target.value)}
                    disabled={!tookNap}
                    className="h-12 w-full rounded-xl border border-line bg-white px-3 text-ink outline-none focus:border-primary disabled:opacity-50"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Mood */}
          <div className="space-y-4">
            <SectionTitle icon={Smile} label={r.mood} className="bg-yellow-50 text-yellow-600" />
            <div className="grid grid-cols-6 gap-2 rounded-2xl bg-page p-4">
              {MOODS.map((m, i) => (
                <OptionButton
                  key={m}
                  label={r.moods[m]}
                  selected={mood === m}
                  onClick={() => {
                    setError(null);
                    setMood(mood === m ? null : m);
                  }}
                  className={i < 3 ? "col-span-2" : "col-span-3"}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-4">
          <SectionTitle icon={PencilLine} label={r.notes} className="bg-primary-soft text-primary" />
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={r.notesPlaceholder}
            aria-label={r.notes}
            rows={4}
            className="w-full resize-y rounded-2xl border border-line bg-page p-4 outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Error + send button */}
      <div className="flex flex-wrap items-center gap-4 border-t border-line bg-page p-5">
        <button
          type="submit"
          disabled={sending || childIds.length === 0}
          className="flex h-14 items-center gap-3 rounded-xl bg-primary px-8 text-lg font-bold text-white shadow-md transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-muted disabled:shadow-none"
        >
          <Send className="size-5 rtl:-scale-x-100" />
          {sending ? r.sending : r.send(childIds.length)}
        </button>
        {error && <p className="text-sm font-semibold text-absent">{r.errors[error]}</p>}
      </div>
    </form>
  );
}