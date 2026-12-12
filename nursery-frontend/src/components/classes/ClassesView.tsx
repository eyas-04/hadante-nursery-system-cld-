"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { groupsService } from "@/services/groups.service";
import type { Group } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { ClassCard } from "./ClassCard";
import { ClassFormModal } from "./ClassFormModal";

export function ClassesView() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useAsync(() => groupsService.list());

  // Which popup is open: a class to edit, "new" to add one, or null (closed)
  const [editing, setEditing] = useState<Group | "new" | null>(null);
  const closeModal = useCallback(() => setEditing(null), []);

  function handleSaved() {
    setEditing(null);
    reload();
  }

  return (
    <div className="space-y-6">
      {/* Title + add button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t.classes.title}</h1>
          <p className="mt-1 text-muted">{t.classes.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-primary/90"
        >
          <Plus className="size-5" />
          {t.classes.addClass}
        </button>
      </div>

      {error || !data ? (
        <LoadingBox error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-muted">{t.classes.empty}</p>
      ) : (
        <div className={`grid gap-6 md:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
          {data.map((group) => (
            <ClassCard key={group.id} group={group} onEdit={() => setEditing(group)} />
          ))}
        </div>
      )}

      {editing && (
        <ClassFormModal
          group={editing === "new" ? null : editing}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}