// A choice button that looks "pressed" when selected (meals, mood).
interface OptionButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  className?: string;
}

export function OptionButton({ label, selected, onClick, className = "" }: OptionButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`h-12 rounded-xl border px-2 text-sm font-semibold whitespace-nowrap transition-colors ${
        selected
          ? "border-primary bg-primary-soft text-primary"
          : "border-line bg-white hover:bg-page"
      } ${className}`}
    >
      {label}
    </button>
  );
}