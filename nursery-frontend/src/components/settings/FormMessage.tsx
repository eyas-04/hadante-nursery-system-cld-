"use client";

import { CircleCheck, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

// Green "saved" message (with a close button) or red error message.
interface FormMessageProps {
  type: "success" | "error";
  text: string;
  onClose?: () => void;
}

export function FormMessage({ type, text, onClose }: FormMessageProps) {
  const { t } = useLanguage();
  if (type === "error") {
    return (
      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-absent">
        {text}
      </p>
    );
  }
  return (
    <div role="status" className="flex items-center gap-3 rounded-xl bg-primary-soft px-4 py-3 font-semibold text-primary">
      <CircleCheck className="size-5 shrink-0" />
      <span className="flex-1">{text}</span>
      {onClose && (
        <button type="button" onClick={onClose} title={t.settings.dismiss} className="rounded p-1 hover:bg-white/60">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}