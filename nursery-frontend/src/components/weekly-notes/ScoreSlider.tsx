"use client";

// A 0-100% slider. The colored part starts from the right in Arabic
// and from the left in English, like reading direction.

import { useLanguage } from "@/i18n/LanguageProvider";

interface ScoreSliderProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  color: string; // CSS color, e.g. "var(--color-stat-teal)"
  textClass: string; // percent + thumb color, e.g. "text-stat-teal"
}

// Round white knob with a colored border (Chrome/Edge/Safari + Firefox)
const thumb =
  "[&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-current [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow " +
  "[&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-current [&::-moz-range-thumb]:bg-white";

export function ScoreSlider({ id, label, value, onChange, color, textClass }: ScoreSliderProps) {
  const { lang } = useLanguage();
  const side = lang === "ar" ? "left" : "right"; // the direction the color grows to

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-bold">
          {label}
        </label>
        <span className={`text-sm font-bold ${textClass}`} dir="ltr">
          {value}%
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to ${side}, ${color} ${value}%, var(--color-line) ${value}%)`,
        }}
        className={`h-2 w-full cursor-pointer appearance-none rounded-full ${textClass} ${thumb}`}
      />
    </div>
  );
}