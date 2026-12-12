"use client";

import { Save } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

// Page title + "Save changes" button
interface ScheduleHeaderProps {
  onSave?: () => void;
  saving?: boolean;
  disabled?: boolean;
  unsaved?: boolean; // shows "You have unsaved changes"
}

export function ScheduleHeader({ onSave, saving = false, disabled = false, unsaved = false }: ScheduleHeaderProps) {
  const { t } = useLanguage();
  const s = t.schedule;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">{s.title}</h1>
        <p className="mt-1 text-muted">{s.subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {unsaved && <span className="text-sm font-semibold text-stat-orange">{s.unsaved}</span>}
        <button
          type="button"
          onClick={onSave}
          disabled={disabled || saving}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="size-5" />
          {saving ? s.saving : s.save}
        </button>
      </div>
    </div>
  );
}