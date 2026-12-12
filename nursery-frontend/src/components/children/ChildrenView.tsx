"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Filter, Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import { childrenService } from "@/services/children.service";
import { groupsService } from "@/services/groups.service";
import type { Child, ChildStatus } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { SearchInput } from "@/components/ui/SearchInput";
import { ChildrenTable } from "./ChildrenTable";

const STATUSES: ChildStatus[] = ["active", "inactive", "expired"];

export function ChildrenView() {
  const { t } = useLanguage();

  const [search, setSearch] = useState("");
  const [groupId, setGroupId] = useState("");
  const [status, setStatus] = useState<ChildStatus | "">("");
  const [showFilters, setShowFilters] = useState(false);
  const debouncedSearch = useDebounce(search);

  const groups = useAsync(() => groupsService.list());
  const children = useAsync(
    () =>
      childrenService.list({
        search: debouncedSearch,
        groupId: groupId || undefined,
        status: status || undefined,
      }),
    [debouncedSearch, groupId, status],
  );

  async function handleDelete(child: Child) {
    if (!window.confirm(t.children.confirmDelete)) return;
    try {
      await childrenService.remove(child.id);
      children.reload();
    } catch {
      window.alert(t.children.deleteError);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t.children.title}</h1>
          <p className="mt-1 text-muted">{t.children.subtitle}</p>
        </div>
        <NextLink
          href="/children/new"
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-primary/90"
        >
          <Plus className="size-5" />
          {t.children.addChild}
        </NextLink>
      </div>

      <div className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t.children.searchPlaceholder}
            className="min-w-60 flex-1 lg:max-w-xl"
          />
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`flex h-12 items-center gap-2 rounded-xl border px-5 font-semibold transition-colors ${
              showFilters || status ? "border-primary bg-primary-soft text-primary" : "border-line hover:bg-page"
            }`}
          >
            <Filter className="size-5" />
            {t.children.filter}
          </button>
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="h-12 min-w-44 rounded-xl border border-line bg-white px-4 font-semibold outline-none focus:border-primary"
          >
            <option value="">{t.children.allGroups}</option>
            {groups.data?.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            {(["", ...STATUSES] as const).map((s) => (
              <button
                key={s || "all"}
                type="button"
                onClick={() => setStatus(s)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                  status === s ? "border-primary bg-primary text-white" : "border-line hover:bg-page"
                }`}
              >
                {s ? t.children.status[s] : t.children.allStatuses}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        {children.error || !children.data ? (
          <LoadingBox error={children.error} onRetry={children.reload} />
        ) : children.data.length === 0 ? (
          <p className="py-16 text-center text-muted">{t.children.empty}</p>
        ) : (
          <div className={children.loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <ChildrenTable items={children.data} onDelete={handleDelete} />
          </div>
        )}
      </div>
    </div>
  );
}