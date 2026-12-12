"use client";

// The note of ONE child for ONE week. It starts with the saved note (if there is one)
// or empty values. WeeklyNotesView gives it a new `key` for every child/week,
// so the fields reset by themselves when you pick another child or week.

import { useState, type FormEvent, type ReactNode } from "react";
import { CircleCheck, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { weeklyNotesService } from "@/services/weeklyNotes.service";
import type { ID, WeeklyNote, WeeklyScores } from "@/types";
import { ScoreSlider } from "./ScoreSlider";
import { SkillsList } from "./SkillsList";
import { WeeklyNotesHeader } from "./WeeklyNotesHeader";

const DEFAULT_SCORES: WeeklyScores = { participation: 50, focus: 50, behavior: 50 };

// Slider colors, in the same order as the design
const SLIDERS: { key: keyof WeeklyScores; color: string; text: string }[] = [
  { key: "participation", color: "var(--color-stat-teal)", text: "text-stat-teal" },
  { key: "focus", color: "var(--color-stat-purple)", text: "text-stat-purple" },
  { key: "behavior", color: "var(--color-stat-orange)", text: "text-stat-orange" },
];

type ErrorKey = "empty" | "saveFailed";

interface WeeklyNoteFormProps {
  childId: ID;
  weekStart: string;
  note: WeeklyNote | null; // null = no note saved for this week yet
  selectors: ReactNode; // the "child + week" card, shown above the sliders
}

export function WeeklyNoteForm({ childId, weekStart, note, selectors }: WeeklyNoteFormProps) {
  const { t } = useLanguage();
  const w = t.weeklyNotes;

  const [noteId, setNoteId] = useState<ID | null>(note?.id ?? null);
  const [scores, setScores] = useState<WeeklyScores>(note?.scores ?? DEFAULT_SCORES);
  const [skills, setSkills] = useState<string[]>(note?.skills ?? []);
  const [behaviorProgress, setBehaviorProgress] = useState(note?.behaviorProgress ?? "");
  const [recommendations, setRecommendations] = useState(note?.recommendations ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const cleanSkills = skills.map((s) => s.trim()).filter(Boolean);
    if (cleanSkills.length === 0 && !behaviorProgress.trim() && !recommendations.trim()) {
      setError("empty");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const input = {
        childId,
        weekStart,
        scores,
        skills: cleanSkills,
        behaviorProgress: behaviorProgress.trim(),
        recommendations: recommendations.trim(),
      };
      // First save creates the note, the next saves update it
      const result = noteId
        ? await weeklyNotesService.update(noteId, input)
        : await weeklyNotesService.create(input);
      setNoteId(result.id);
      setSkills(result.skills);
      setSaved(true);
    } catch {
      setError("saveFailed");
    } finally {
      setSaving(false);
    }
  }

  const textareaClass =
    "w-full resize-y rounded-2xl border border-line bg-page p-4 outline-none focus:border-primary";

  return (
    <form id="weekly-note-form" onSubmit={handleSubmit} onChange={() => setError(null)} className="space-y-6">
      <WeeklyNotesHeader saving={saving} />

      {/* Success / error message */}
      {saved && (
        <div role="status" className="flex items-center gap-3 rounded-xl bg-primary-soft px-4 py-3 font-semibold text-primary">
          <CircleCheck className="size-5 shrink-0" />
          <span className="flex-1">{w.saved}</span>
          <button type="button" onClick={() => setSaved(false)} title={w.dismiss} className="rounded p-1 hover:bg-white/60">
            <X className="size-4" />
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-absent">
          {w.errors[error]}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]">
        {/* Child + week, then the sliders */}
        <div className="space-y-6">
          {selectors}
          <p className="px-1 text-sm text-muted">{noteId ? w.existingNote : w.newNote}</p>
          <section className="space-y-6 rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">{w.performance}</h2>
            {SLIDERS.map((s) => (
              <ScoreSlider
                key={s.key}
                id={`score-${s.key}`}
                label={w.scores[s.key]}
                value={scores[s.key]}
                onChange={(value) => setScores((old) => ({ ...old, [s.key]: value }))}
                color={s.color}
                textClass={s.text}
              />
            ))}
          </section>
        </div>

        {/* Skills + texts */}
        <div className="space-y-6">
          <SkillsList skills={skills} onChange={setSkills} />

          <section className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
            <label htmlFor="behavior-progress" className="block text-xl font-bold">
              {w.behaviorProgress}
            </label>
            <textarea
              id="behavior-progress"
              value={behaviorProgress}
              onChange={(e) => setBehaviorProgress(e.target.value)}
              placeholder={w.behaviorPlaceholder}
              rows={5}
              className={textareaClass}
            />
          </section>

          <section className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
            <label htmlFor="recommendations" className="block text-xl font-bold">
              {w.recommendations}
            </label>
            <textarea
              id="recommendations"
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              placeholder={w.recommendationsPlaceholder}
              rows={5}
              className={textareaClass}
            />
          </section>
        </div>
      </div>
    </form>
  );
}