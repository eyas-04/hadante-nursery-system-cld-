"use client";

// Popup to edit a family, or add a new one (when `family` is null).
// Father and mother are in two tabs; the address is shared.
import { useState, type FormEvent } from "react";
import { Briefcase, Lock, MapPin, Phone, User, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/i18n/ar";
import { useLanguage } from "@/i18n/LanguageProvider";
import { MIN_PASSWORD_LENGTH, PHONE_REGEX } from "@/lib/validation";
import { familiesService } from "@/services/families.service";
import type { Family, FamilyInput, Parent, ParentInput, ParentRole } from "@/types";
import { Modal } from "@/components/ui/Modal";

type ErrorKey = keyof Dictionary["parents"]["form"]["errors"];

interface ParentForm {
  name: string;
  phone: string;
  workplace: string;
  password: string; // always starts empty: we never show the current password
}

function toForm(parent: Parent | null): ParentForm {
  return {
    name: parent?.name ?? "",
    phone: parent?.phone ?? "",
    workplace: parent?.workplace ?? "",
    password: "",
  };
}

const isFilled = (p: ParentForm) =>
  [p.name, p.phone, p.workplace, p.password].some((v) => v.trim() !== "");

// Text box with an icon at the start
function IconField(props: {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  ltr?: boolean; // phone numbers are always left-to-right
}) {
  const Icon = props.icon;
  return (
    <div>
      <label htmlFor={props.id} className="mb-2 block font-bold">{props.label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute inset-y-0 start-4 my-auto size-5 text-muted" />
        <input
          id={props.id}
          type={props.type ?? "text"}
          dir={props.ltr ? "ltr" : undefined}
          value={props.value}
          placeholder={props.placeholder}
          onChange={(e) => props.onChange(e.target.value)}
          className={`h-12 w-full rounded-xl border border-line bg-page outline-none focus:border-primary ${
            props.ltr ? "text-left ltr:pl-12 ltr:pr-4 rtl:pl-4 rtl:pr-12" : "ps-12 pe-4"
          }`}
        />
      </div>
    </div>
  );
}

interface FamilyFormModalProps {
  family: Family | null; // null = add a new family
  onClose: () => void;
  onSaved: () => void;
}

export function FamilyFormModal({ family, onClose, onSaved }: FamilyFormModalProps) {
  const { t } = useLanguage();
  const f = t.parents.form;

  const [tab, setTab] = useState<ParentRole>("father");
  const [address, setAddress] = useState(family?.address ?? "");
  const [forms, setForms] = useState<Record<ParentRole, ParentForm>>({
    father: toForm(family?.father ?? null),
    mother: toForm(family?.mother ?? null),
  });
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saving, setSaving] = useState(false);

  const current = forms[tab];
  const setField = (field: keyof ParentForm, value: string) =>
    setForms((prev) => ({ ...prev, [tab]: { ...prev[tab], [field]: value } }));

  // Checks one parent. Returns an error name, or null if OK.
  function checkParent(role: ParentRole): ErrorKey | null {
    const p = forms[role];
    if (!isFilled(p)) return null;
    if (!p.name.trim() || !PHONE_REGEX.test(p.phone.replace(/\s+/g, ""))) return `${role}Incomplete`;
    const isNewParent = !family?.[role]; // a new parent must get a password
    if ((isNewParent || p.password) && p.password.length < MIN_PASSWORD_LENGTH) return `${role}Password`;
    return null;
  }

  function toInput(role: ParentRole): ParentInput | null {
    const p = forms[role];
    if (!isFilled(p)) return null;
    return {
      name: p.name.trim(),
      phone: p.phone.replace(/\s+/g, ""),
      workplace: p.workplace.trim() || null,
      ...(p.password ? { password: p.password } : {}), // only sent when typed
    };
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!address.trim()) return setError("addressRequired");
    if (!isFilled(forms.father) && !isFilled(forms.mother)) return setError("noParent");
    for (const role of ["father", "mother"] as const) {
      const problem = checkParent(role);
      if (problem) {
        setTab(role); // show the tab that has the problem
        return setError(problem);
      }
    }

    const input: FamilyInput = {
      address: address.trim(),
      father: toInput("father"),
      mother: toInput("mother"),
    };

    setError(null);
    setSaving(true);
    try {
      if (family) await familiesService.update(family.id, input);
      else await familiesService.create(input);
      onSaved();
    } catch {
      setError("saveFailed");
      setSaving(false);
    }
  }

  const tabs: { role: ParentRole; label: string }[] = [
    { role: "father", label: f.fatherTab },
    { role: "mother", label: f.motherTab },
  ];

  return (
    <Modal title={family ? f.editTitle : f.addTitle} closeLabel={f.close} onClose={onClose}>
      {/* Tabs */}
      <div className="grid grid-cols-2 border-b border-line">
        {tabs.map(({ role, label }) => (
          <button
            key={role}
            type="button"
            onClick={() => setTab(role)}
            className={`border-b-2 py-3 font-bold transition-colors ${
              tab === role ? "border-primary bg-white text-primary" : "border-transparent bg-page text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
        <IconField id="address" label={f.address} icon={MapPin} value={address}
          placeholder={f.addressPlaceholder} onChange={setAddress} />

        <hr className="border-line" />

        {/* key={tab} gives each tab its own fresh inputs */}
        <div key={tab} className="space-y-5">
          <IconField id={`${tab}-name`} label={tab === "father" ? f.fatherName : f.motherName}
            icon={User} value={current.name} onChange={(v) => setField("name", v)} />
          <IconField id={`${tab}-phone`} label={f.phone} icon={Phone} type="tel" ltr
            placeholder="07xxxxxxxx" value={current.phone} onChange={(v) => setField("phone", v)} />
          <IconField id={`${tab}-workplace`} label={f.workplace} icon={Briefcase}
            value={current.workplace} onChange={(v) => setField("workplace", v)} />

          {/* Password: never shows the old one (the backend only keeps it encrypted) */}
          <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
            <label htmlFor={`${tab}-password`} className="mb-2 flex items-center gap-2 font-bold">
              <Lock className="size-5 text-stat-orange" />
              {tab === "father" ? f.fatherPassword : f.motherPassword}
            </label>
            <input
              id={`${tab}-password`}
              type="password"
              autoComplete="new-password"
              dir="ltr"
              value={current.password}
              placeholder={f.newPasswordPlaceholder}
              onChange={(e) => setField("password", e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-white px-4 text-left outline-none focus:border-primary"
            />
            <p className="mt-2 text-xs text-muted">
              {family?.[tab] ? f.passwordHelpEdit : f.passwordHelpNew}
            </p>
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-center text-sm text-absent">{f.errors[error]}</p>}

        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={onClose}
            className="h-12 rounded-xl border border-line bg-white font-bold text-ink hover:bg-page">
            {f.cancel}
          </button>
          <button type="submit" disabled={saving}
            className="h-12 rounded-xl bg-primary font-bold text-white hover:bg-primary/90 disabled:opacity-70">
            {saving ? f.saving : f.save}
          </button>
        </div>
      </form>
    </Modal>
  );
}
