import type { ChangeEvent } from 'react';

interface SliderInputProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit: string;
  onChange: (n: number) => void;
  helpText?: string;
  formatValue?: (n: number) => string;
}

export default function SliderInput({
  id,
  label,
  min,
  max,
  step,
  value,
  unit,
  onChange,
  helpText,
  formatValue,
}: SliderInputProps) {
  const display = formatValue ? formatValue(value) : `${value} ${unit}`;

  return (
    <div className="flex flex-col gap-xs">
      <div className="flex items-center justify-between gap-sm">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        <span className="num shrink-0 text-sm font-medium tabular-nums text-ink" aria-live="polite">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 [touch-action:manipulation]"
      />
      {helpText && (
        <p id={`${id}-hint`} className="text-xs text-mute">
          {helpText}
        </p>
      )}
    </div>
  );
}
