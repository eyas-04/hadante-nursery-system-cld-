"use client";

import { Save } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

// Page title + the "Save & send" button (it submits the form with id="weekly-note-form").
export function WeeklyNotesHeader({ saving = false, disabled = false }: { saving?: boolean; disabled?: boolean }) {
  const { t } = useLanguage();
  const w = t.weeklyNotes;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">{w.title}</h1>
        <p className="mt-1 text-muted">{w.subtitle}</p>
      </div>
      <button
        type="submit"
        form="weekly-note-form"
        disabled={disabled || saving}
        className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Save className="size-5" />
        {saving ? w.saving : w.saveAndSend}
      </button>
    </div>
  );
}