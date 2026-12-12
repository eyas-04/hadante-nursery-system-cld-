// A labelled text box with an icon on the end side (like the design).
import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

interface IconFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon: LucideIcon;
  invalid?: boolean; // red border
}

export function IconField({ id, label, icon: Icon, invalid = false, className = "", ...inputProps }: IconFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...inputProps}
          className={`h-14 w-full rounded-xl border bg-page ps-4 pe-12 outline-none focus:border-primary ${
            invalid ? "border-absent" : "border-line"
          } ${className}`}
        />
        <Icon className="pointer-events-none absolute inset-y-0 end-4 my-auto size-5 text-muted" />
      </div>
    </div>
  );
}