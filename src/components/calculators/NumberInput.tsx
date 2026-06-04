import type { ChangeEvent } from 'react';

interface NumberInputProps {
  id: string;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value: number;
  unit: string;
  onChange: (n: number) => void;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
}

export default function NumberInput({
  id,
  label,
  min,
  max,
  step,
  value,
  unit,
  onChange,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
}: NumberInputProps) {
  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex h-10 items-center rounded-sm border border-hairline bg-canvas shadow-sm">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          className="num h-full w-full min-w-0 flex-1 bg-transparent px-sm text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-inset"
        />
        <span className="shrink-0 border-l border-hairline px-sm text-sm text-mute" aria-hidden="true">
          {unit}
        </span>
      </div>
    </div>
  );
}
