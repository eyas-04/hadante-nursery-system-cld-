"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import { familiesService } from "@/services/families.service";
import type { Family } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { SearchInput } from "@/components/ui/SearchInput";
import { FamilyCard } from "./FamilyCard";
import { FamilyFormModal } from "./FamilyFormModal";

export function ParentsView() {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, loading, error, reload } = useAsync(
    () => familiesService.list(debouncedSearch),
    [debouncedSearch],
  );

  // Which popup is open: a family to edit, "new" to add one, or null (closed)
  const [editing, setEditing] = useState<Family | "new" | null>(null);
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
          <h1 className="text-3xl font-bold">{t.parents.title}</h1>
          <p className="mt-1 text-muted">{t.parents.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-primary/90"
        >
          <Plus className="size-5" />
          {t.parents.addParent}
        </button>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t.parents.searchPlaceholder}
          className="lg:max-w-xl"
        />
      </div>

      {/* Family cards */}
      {error || !data ? (
        <LoadingBox error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-muted">{t.parents.empty}</p>
      ) : (
        <div className={`grid gap-6 md:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
          {data.map((family) => (
            <FamilyCard key={family.id} family={family} onEdit={() => setEditing(family)} />
          ))}
        </div>
      )}

      {editing && (
        <FamilyFormModal
          family={editing === "new" ? null : editing}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}