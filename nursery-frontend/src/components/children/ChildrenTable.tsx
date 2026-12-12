"use client";

import NextLink from "next/link";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { calculateAge, formatAge } from "@/i18n/format";
import type { Child, ChildStatus } from "@/types";

// Dot + text color for each status.
const statusStyles: Record<ChildStatus, { dot: string; text: string }> = {
  active: { dot: "bg-present", text: "text-present" },
  inactive: { dot: "bg-gray-400", text: "text-muted" },
  expired: { dot: "bg-stat-orange", text: "text-stat-orange" },
};

// First letter of the first name (two Arabic letters side by side look odd)
function initials(child: Child) {
  return (child.firstName[0] ?? "").toUpperCase();
}

interface ChildrenTableProps {
  items: Child[];
  onDelete: (child: Child) => void;
}

export function ChildrenTable({ items, onDelete }: ChildrenTableProps) {
  const { t, lang } = useLanguage();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-start">
        <thead className="bg-page text-sm text-muted">
          <tr>
            <th className="px-6 py-4 text-start font-semibold">{t.children.columns.child}</th>
            <th className="px-6 py-4 text-start font-semibold">{t.children.columns.age}</th>
            <th className="px-6 py-4 text-start font-semibold">{t.children.columns.group}</th>
            <th className="px-6 py-4 text-start font-semibold">{t.children.columns.parent}</th>
            <th className="px-6 py-4 text-start font-semibold">{t.children.columns.status}</th>
            <th className="px-6 py-4 text-end font-semibold">{t.children.columns.actions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((child) => {
            const status = statusStyles[child.status];
            return (
              <tr key={child.id} className="transition-colors hover:bg-page/60">
                {/* Child: photo + name + id */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cover bg-center bg-primary-soft font-bold text-primary"
                      style={child.photoUrl ? { backgroundImage: `url(${child.photoUrl})` } : undefined}
                    >
                      {!child.photoUrl && initials(child)}
                    </span>
                    <div>
                      <p className="font-bold">
                        {child.firstName} {child.lastName}
                      </p>
                      <p className="text-sm text-muted" dir="ltr">
                        ID: #{child.id}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4">{formatAge(calculateAge(child.dateOfBirth), lang)}</td>

                <td className="px-6 py-4">
                  <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
                    {child.group?.name ?? t.children.noGroup}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <p>{child.parent.name}</p>
                  <p className="text-sm text-muted" dir="ltr">
                    {child.parent.phone}
                  </p>
                </td>

                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-2 font-semibold ${status.text}`}>
                    <span className={`size-2 rounded-full ${status.dot}`} />
                    {t.children.status[child.status]}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1 text-muted">
                    <NextLink
                      href={`/children/${child.id}/edit`}
                      title={t.children.actions.edit}
                      className="rounded-lg p-2 hover:bg-page hover:text-ink"
                    >
                      <Pencil className="size-5" />
                    </NextLink>
                    <button
                      type="button"
                      onClick={() => onDelete(child)}
                      title={t.children.actions.delete}
                      className="rounded-lg p-2 hover:bg-red-50 hover:text-absent"
                    >
                      <Trash2 className="size-5" />
                    </button>
                    <NextLink
                      href={`/children/${child.id}`}
                      title={t.children.actions.more}
                      className="rounded-lg p-2 hover:bg-page hover:text-ink"
                    >
                      <Ellipsis className="size-5" />
                    </NextLink>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}