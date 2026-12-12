"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Building2, ImagePlus, MapPin, Palette, Phone, Save, Trash2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { PHONE_REGEX } from "@/lib/validation";
import { settingsService } from "@/services/settings.service";
import type { Facility } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { FormMessage } from "./FormMessage";
import { IconField } from "./IconField";
import { SettingsPageHeader } from "./SettingsPageHeader";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
const LOGO_TYPES = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"];

type ErrorKey = "nameRequired" | "phoneInvalid" | "addressRequired" | "colorInvalid" | "logoType" | "logoSize" | "saveFailed";

function FacilityForm({ facility }: { facility: Facility }) {
  const { t } = useLanguage();
  const f = t.settings.facility;
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(facility.name);
  const [phone, setPhone] = useState(facility.phone);
  const [address, setAddress] = useState(facility.address);
  const [logoUrl, setLogoUrl] = useState(facility.logoUrl); // what is shown (saved logo or new preview)
  const [logoFile, setLogoFile] = useState<File | null>(null); // a new logo waiting to be uploaded
  const [color, setColor] = useState(facility.primaryColor); // the text in the hex box

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saved, setSaved] = useState(false);

  const validColor = HEX_COLOR.test(color);
  const previewColor = validColor ? color : facility.primaryColor;

  function handleLogoPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still works
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setError("logoType");
    if (file.size > MAX_LOGO_BYTES) return setError("logoSize");
    setError(null);
    setSaved(false);
    setLogoFile(file);
    setLogoUrl(URL.createObjectURL(file)); // instant preview before saving
  }

  function removeLogo() {
    setLogoFile(null);
    setLogoUrl(null);
    setSaved(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    if (!name.trim()) return setError("nameRequired");
    if (!PHONE_REGEX.test(phone.trim())) return setError("phoneInvalid");
    if (!address.trim()) return setError("addressRequired");
    if (!validColor) return setError("colorInvalid");

    setError(null);
    setSaving(true);
    try {
      // 1) upload the new logo (if one was picked), 2) save everything
      const finalLogoUrl = logoFile ? await settingsService.uploadLogo(logoFile) : logoUrl;
      const result = await settingsService.updateFacility({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        logoUrl: finalLogoUrl,
        primaryColor: color.toLowerCase(),
      });
      setLogoFile(null);
      setLogoUrl(result.logoUrl);
      setSaved(true);
    } catch {
      setError("saveFailed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setError(null)} noValidate className="space-y-6">
      {saved && <FormMessage type="success" text={t.settings.saved} onClose={() => setSaved(false)} />}
      {error && <FormMessage type="error" text={f.errors[error]} />}

      {/* Details + logo */}
      <section className="space-y-6 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Building2 className="size-6 text-primary" />
          {f.infoTitle}
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-5">
            <IconField id="facility-name" label={f.name} icon={Building2} value={name} onChange={(e) => setName(e.target.value)} invalid={error === "nameRequired"} />
            <IconField id="facility-phone" label={f.phone} icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} invalid={error === "phoneInvalid"} inputMode="tel" dir="ltr" className="rtl:text-right" placeholder="07xxxxxxxx" />
            <IconField id="facility-address" label={f.address} icon={MapPin} value={address} onChange={(e) => setAddress(e.target.value)} invalid={error === "addressRequired"} />
          </div>

          <div className="space-y-2">
            <p className="font-bold">{f.logo}</p>
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line bg-page/50 p-6 text-center">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- the logo can be a local preview, so next/image is not used
                <img src={logoUrl} alt={f.logo} className="size-28 rounded-xl object-contain" />
              ) : (
                <span className="flex size-20 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <ImagePlus className="size-9" />
                </span>
              )}
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => fileRef.current?.click()} className="rounded-xl border border-line bg-white px-4 py-2 font-bold hover:bg-page">
                  {logoUrl ? f.changeLogo : f.uploadLogo}
                </button>
                {logoUrl && (
                  <button type="button" onClick={removeLogo} title={f.removeLogo} className="rounded-xl border border-line bg-white px-3 py-2 text-muted hover:bg-red-50 hover:text-absent">
                    <Trash2 className="size-5" />
                  </button>
                )}
              </div>
              <p className="text-sm text-muted">{f.logoHint}</p>
              <input ref={fileRef} type="file" accept={LOGO_TYPES.join(",")} onChange={handleLogoPick} className="hidden" />
            </div>
          </div>
        </div>
      </section>

      {/* Primary color */}
      <section className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Palette className="size-6 text-primary" />
          {f.colorTitle}
        </h2>
        <div className="flex flex-wrap items-end gap-8">
          <div className="space-y-2">
            <label htmlFor="facility-color" className="block font-bold">{f.color}</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={previewColor}
                onChange={(e) => setColor(e.target.value)}
                aria-label={f.color}
                className="size-12 cursor-pointer rounded-lg border border-line bg-white p-1"
              />
              <input
                id="facility-color"
                value={color}
                onChange={(e) => setColor(e.target.value.trim())}
                dir="ltr"
                maxLength={7}
                className={`h-12 w-32 rounded-xl border bg-page px-3 font-mono uppercase outline-none focus:border-primary ${validColor ? "border-line" : "border-absent"}`}
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-bold">{f.preview}</p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-xl px-5 py-2.5 font-bold text-white" style={{ backgroundColor: previewColor }}>{f.previewButton}</span>
              <span className="rounded-xl border-2 px-5 py-2 font-bold" style={{ borderColor: previewColor, color: previewColor }}>{f.previewOutline}</span>
              <span className="px-3 py-2.5 font-bold underline underline-offset-4" style={{ color: previewColor }}>{f.previewLink}</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-muted">{f.colorNote}</p>
      </section>

      <button type="submit" disabled={saving} className="flex h-14 items-center gap-2 rounded-xl bg-primary px-8 text-lg font-bold text-white shadow-md hover:bg-primary/90 disabled:opacity-60">
        <Save className="size-5" />
        {saving ? t.settings.saving : t.settings.save}
      </button>
    </form>
  );
}

export function FacilityView() {
  const { t } = useLanguage();
  const { data, error, reload } = useAsync(() => settingsService.getFacility());

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SettingsPageHeader title={t.settings.facility.title} subtitle={t.settings.facility.subtitle} />
      {error || !data ? (
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <LoadingBox error={error} onRetry={reload} />
        </div>
      ) : (
        <FacilityForm facility={data} />
      )}
    </div>
  );
}