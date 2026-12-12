"use client";

// "New skills learned": edit, delete, and add skills (press Enter or "Add skill").

import { useRef, useState, type KeyboardEvent } from "react";
import { Plus, Star, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

interface SkillsListProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

export function SkillsList({ skills, onChange }: SkillsListProps) {
  const { t } = useLanguage();
  const w = t.weeklyNotes;
  const [draft, setDraft] = useState("");
  const draftRef = useRef<HTMLInputElement>(null);

  // Moves the typed text into the list
  function commitDraft() {
    const text = draft.trim();
    if (text) {
      onChange([...skills, text]);
      setDraft("");
    }
  }

  function addDraft() {
    commitDraft();
    draftRef.current?.focus();
  }

  function handleDraftKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault(); // don't submit the whole form
      addDraft();
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">{w.skills}</h2>
        <button type="button" onClick={addDraft} className="flex items-center gap-1 font-bold text-primary hover:underline">
          <Plus className="size-5" />
          {w.addSkill}
        </button>
      </div>

      <ul className="space-y-3">
        {skills.map((skill, i) => (
          <li key={i} className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-yellow-100 text-yellow-500">
              <Star className="size-5" />
            </span>
            <input
              value={skill}
              onChange={(e) => onChange(skills.map((s, j) => (j === i ? e.target.value : s)))}
              aria-label={w.skills}
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-page px-4 outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={() => onChange(skills.filter((_, j) => j !== i))}
              title={w.removeSkill}
              className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-absent"
            >
              <X className="size-5" />
            </button>
          </li>
        ))}

        {/* Empty row for a new skill */}
        <li className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-page text-gray-300">
            <Star className="size-5" />
          </span>
          <input
            ref={draftRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleDraftKey}
            onBlur={commitDraft} // text left in the box is kept when you click elsewhere
            placeholder={w.newSkillPlaceholder}
            aria-label={w.addSkill}
            className="h-12 min-w-0 flex-1 rounded-xl border border-dashed border-line bg-page/50 px-4 outline-none focus:border-primary"
          />
          <span className="size-9 shrink-0" />
        </li>
      </ul>
    </section>
  );
}