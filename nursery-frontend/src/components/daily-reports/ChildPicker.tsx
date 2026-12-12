"use client";

// Right panel: class tabs + list of children with round tick boxes.
// You can pick children from more than one class; the count shows all of them.

import { useState } from "react";
import { Check, Users } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { childrenService } from "@/services/children.service";
import { groupsService } from "@/services/groups.service";
import type { Child, ID } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";

interface ChildPickerProps {
  selectedIds: ID[];
  onChange: (ids: ID[]) => void;
}

export function ChildPicker({ selectedIds, onChange }: ChildPickerProps) {
  const { t } = useLanguage();
  const r = t.dailyReports;

  const groups = useAsync(() => groupsService.list());
  const [pickedGroupId, setPickedGroupId] = useState<ID | null>(null);
  // Until a tab is clicked, the first class is shown
  const groupId = pickedGroupId ?? groups.data?.[0]?.id ?? null;

  // Only children who attend (status "active") get daily reports
  const children = useAsync(
    () =>
      groupId
        ? childrenService.list({ groupId, status: "active" })
        : Promise.resolve([] as Child[]),
    [groupId],
  );

  const shownIds = children.data?.map((c) => c.id) ?? [];
  const allShownSelected = shownIds.length > 0 && shownIds.every((id) => selectedIds.includes(id));

  function toggle(id: ID) {
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  }

  function toggleAll() {
    if (allShownSelected) onChange(selectedIds.filter((id) => !shownIds.includes(id)));
    else onChange([...new Set([...selectedIds, ...shownIds])]);
  }

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="space-y-4 border-b border-line p-5">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Users className="size-6 text-primary" />
          {r.pickChildren}
        </h2>

        {/* Class tabs */}
        {groups.error || !groups.data ? (
          <LoadingBox error={groups.error} onRetry={groups.reload} />
        ) : groups.data.length === 0 ? (
          <p className="text-sm text-muted">{r.noGroups}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {groups.data.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setPickedGroupId(g.id)}
                className={`rounded-xl px-4 py-2.5 font-bold whitespace-nowrap transition-colors ${
                  g.id === groupId ? "bg-primary text-white shadow-md" : "bg-page hover:bg-line"
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Select all + count */}
      <div className="flex items-center justify-between gap-3 border-b border-line bg-primary-soft/40 px-5 py-3">
        <button
          type="button"
          onClick={toggleAll}
          disabled={shownIds.length === 0}
          className="font-bold text-primary hover:underline disabled:opacity-50 disabled:hover:no-underline"
        >
          {allShownSelected ? r.unselectAll : r.selectAll}
        </button>
        <span className="rounded-lg border border-line bg-white px-3 py-1 text-sm text-muted">
          {r.selectedCount(selectedIds.length)}
        </span>
      </div>

      {/* Children list */}
      <div className="max-h-[32rem] flex-1 overflow-y-auto">
        {children.error || !children.data ? (
          <LoadingBox error={children.error} onRetry={children.reload} />
        ) : children.data.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">{r.noChildren}</p>
        ) : (
          <ul className={`divide-y divide-line ${children.loading ? "opacity-60" : ""}`}>
            {children.data.map((child) => {
              const selected = selectedIds.includes(child.id);
              return (
                <li key={child.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggle(child.id)}
                    className={`flex w-full items-center gap-4 px-5 py-3 text-start transition-colors ${
                      selected ? "bg-primary-soft" : "hover:bg-page"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? "border-primary bg-primary text-white" : "border-gray-300"
                      }`}
                    >
                      {selected && <Check className="size-4" />}
                    </span>
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft bg-cover bg-center font-bold text-primary"
                      style={child.photoUrl ? { backgroundImage: `url(${child.photoUrl})` } : undefined}
                    >
                      {!child.photoUrl && child.firstName[0]}
                    </span>
                    <span className="font-bold">
                      {child.firstName} {child.lastName}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}