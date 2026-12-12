"use client";

// Popup to edit a class, or add a new one (when `group` is null).
import { useState, type FormEvent } from "react";
import { Calculator, Save } from "lucide-react";
import type { Dictionary } from "@/i18n/ar";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatNumber } from "@/i18n/format";
import { useAsync } from "@/hooks/useAsync";
import { DEFAULT_BASE_PRICE, LATE_HOUR_FEE, finalPrice } from "@/lib/pricing";
import { groupsService } from "@/services/groups.service";
import { teachersService } from "@/services/teachers.service";
import type { Group, GroupInput } from "@/types";
import { Modal } from "@/components/ui/Modal";

type ErrorKey = keyof Dictionary["classes"]["form"]["errors"];

interface ClassFormModalProps {
  group: Group | null; // null = add a new class
  onClose: () => void;
  onSaved: () => void;
}

// "12" -> 12, anything that is not a whole number >= 0 -> null
function toWholeNumber(value: string) {
  const n = Number(value);
  return value.trim() !== "" && Number.isInteger(n) && n >= 0 ? n : null;
}

const inputClass =
  "h-12 w-full rounded-xl border border-line bg-page px-4 outline-none focus:border-primary";

export function ClassFormModal({ group, onClose, onSaved }: ClassFormModalProps) {
  const { t, lang } = useLanguage();
  const f = t.classes.form;
  const teachers = useAsync(() => teachersService.list());

  // Form fields (numbers are kept as text while typing)
  const [name, setName] = useState(group?.name ?? "");
  const [ageFrom, setAgeFrom] = useState(String(group?.minAgeMonths ?? ""));
  const [ageTo, setAgeTo] = useState(String(group?.maxAgeMonths ?? ""));
  const [teacherId, setTeacherId] = useState(group?.teacher?.id ?? "");
  const [studentsCount, setStudentsCount] = useState(String(group?.studentsCount ?? ""));
  const [extraHours, setExtraHours] = useState(String(group?.extraHours ?? 0));
  const basePrice = group?.basePrice ?? DEFAULT_BASE_PRICE; // read-only

  const [error, setError] = useState<ErrorKey | null>(null);
  const [saving, setSaving] = useState(false);

  const total = finalPrice(basePrice, toWholeNumber(extraHours) ?? 0);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const min = toWholeNumber(ageFrom);
    const max = toWholeNumber(ageTo);
    const count = toWholeNumber(studentsCount);
    const hours = toWholeNumber(extraHours);

    if (!name.trim()) return setError("nameRequired");
    if (min === null || max === null || min >= max) return setError("ageInvalid");
    if (count === null || hours === null) return setError("numberInvalid");

    const input: GroupInput = {
      name: name.trim(),
      minAgeMonths: min,
      maxAgeMonths: max,
      teacherId: teacherId || null,
      studentsCount: count,
      basePrice,
      extraHours: hours,
    };

    setError(null);
    setSaving(true);
    try {
      if (group) await groupsService.update(group.id, input);
      else await groupsService.create(input);
      onSaved();
    } catch {
      setError("saveFailed");
      setSaving(false);
    }
  }

  return (
    <Modal title={group ? f.editTitle : f.addTitle} closeLabel={f.close} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
        <div>
          <label htmlFor="class-name" className="mb-2 block font-bold">{f.name}</label>
          <input id="class-name" value={name} placeholder={f.namePlaceholder}
            onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="age-from" className="mb-2 block font-bold">{f.ageFrom}</label>
            <input id="age-from" type="number" min={0} inputMode="numeric" value={ageFrom}
              onChange={(e) => setAgeFrom(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="age-to" className="mb-2 block font-bold">{f.ageTo}</label>
            <input id="age-to" type="number" min={0} inputMode="numeric" value={ageTo}
              onChange={(e) => setAgeTo(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label htmlFor="teacher" className="mb-2 block font-bold">{f.teacher}</label>
          <select id="teacher" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className={inputClass}>
            <option value="">{f.chooseTeacher}</option>
            {teachers.data?.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {`${t.classes.teacherTitle} ${teacher.name}`.trim()}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="students" className="mb-2 block font-bold">{f.studentsCount}</label>
          <input id="students" type="number" min={0} inputMode="numeric" value={studentsCount}
            onChange={(e) => setStudentsCount(e.target.value)} className={inputClass} />
        </div>

        {/* Price calculator */}
        <div className="space-y-4 rounded-2xl border border-line bg-page p-5">
          <p className="flex items-center gap-2 text-lg font-bold">
            <Calculator className="size-5 text-primary" />
            {f.calculator}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="base-price" className="mb-2 block text-sm font-semibold text-muted">
                {f.basePrice(basePrice)}
              </label>
              <input id="base-price" value={basePrice} readOnly disabled
                className="h-12 w-full rounded-xl border border-line bg-gray-200 px-4 font-bold text-ink" />
            </div>
            <div>
              <label htmlFor="extra-hours" className="mb-2 block text-sm font-semibold text-muted">
                {f.extraHours}
              </label>
              <input id="extra-hours" type="number" min={0} max={10} inputMode="numeric" value={extraHours}
                onChange={(e) => setExtraHours(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-white px-4 font-bold text-stat-orange outline-none focus:border-primary" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <p className="font-mono text-sm text-muted">{f.formula(basePrice, LATE_HOUR_FEE)}</p>
            <p className="text-primary">
              <span className="text-2xl font-bold">{formatNumber(total, lang)}</span>{" "}
              <span className="text-sm">{t.classes.currency}</span>
            </p>
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-center text-sm text-absent">{f.errors[error]}</p>}

        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={onClose}
            className="h-12 rounded-xl bg-page font-bold text-ink hover:bg-line">
            {f.cancel}
          </button>
          <button type="submit" disabled={saving}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-bold text-white hover:bg-primary/90 disabled:opacity-70">
            <Save className="size-5" />
            {saving ? f.saving : f.save}
          </button>
        </div>
      </form>
    </Modal>
  );
}
