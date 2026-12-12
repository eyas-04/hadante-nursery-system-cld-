"use client";

import { useState } from "react";
import { Briefcase, CalendarDays, ChevronLeft, MapPin, Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { calculateAge, formatAge } from "@/i18n/format";
import { useAsync } from "@/hooks/useAsync";
import { staffService } from "@/services/staff.service";
import type { Staff } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { SearchInput } from "@/components/ui/SearchInput";
import { SettingsPageHeader } from "./SettingsPageHeader";

function StaffCard({ member }: { member: Staff }) {
  const { t, lang } = useLanguage();
  const st = t.settings.staff;
  return (
    <article className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4 border-b border-line pb-5">
        <span
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary-soft bg-cover bg-center text-xl font-bold text-primary"
          style={member.photoUrl ? { backgroundImage: `url(${member.photoUrl})` } : undefined}
        >
          {!member.photoUrl && member.name[0]}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold">{member.name}</h2>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
            <Briefcase className="size-4" />
            {st.roles[member.role]}
          </p>
        </div>
      </div>
      <div className="flex-1 space-y-3 py-5 text-muted">
        <p className="flex items-center gap-2">
          <CalendarDays className="size-5" />
          {formatAge(calculateAge(member.dateOfBirth), lang)}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="size-5" />
          {member.area}
        </p>
      </div>
      {/* Staff details page not designed yet */}
      <button
        type="button"
        disabled
        title={t.settings.comingSoon}
        className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-page font-bold"
      >
        {st.viewDetails}
        <ChevronLeft className="size-4 ltr:rotate-180" />
      </button>
    </article>
  );
}

export function StaffView() {
  const { t } = useLanguage();
  const st = t.settings.staff;
  const [search, setSearch] = useState("");
  const { data, error, reload } = useAsync(() => staffService.list());

  // Search name, area and the job title in the current language
  const query = search.trim().toLowerCase();
  const shown = (data ?? []).filter((m) =>
    `${m.name} ${m.area} ${st.roles[m.role]}`.toLowerCase().includes(query),
  );

  return (
    <div className="space-y-6">
      <SettingsPageHeader
        title={st.title}
        subtitle={st.subtitle}
        action={
          // "Add staff" screen not designed yet
          <button
            type="button"
            disabled
            title={t.settings.comingSoon}
            className="flex cursor-not-allowed items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white opacity-60 shadow-md"
          >
            <Plus className="size-5" />
            {st.addStaff}
          </button>
        }
      />

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <SearchInput value={search} onChange={setSearch} placeholder={st.searchPlaceholder} className="lg:max-w-xl" />
      </div>

      {error || !data ? (
        <LoadingBox error={error} onRetry={reload} />
      ) : shown.length === 0 ? (
        <p className="py-16 text-center text-muted">{st.empty}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((m) => (
            <StaffCard key={m.id} member={m} />
          ))}
        </div>
      )}
    </div>
  );
}