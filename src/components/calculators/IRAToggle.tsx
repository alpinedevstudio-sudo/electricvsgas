interface IRAToggleProps {
  amount: number;
  appliance: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const fmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export default function IRAToggle({ amount, appliance, checked, onChange }: IRAToggleProps) {
  return (
    <label className="flex cursor-pointer items-center gap-sm rounded-md border border-hairline bg-canvas p-md transition-colors hover:bg-canvas-soft">
      {/* Toggle track + thumb wrapper — full hit area is the <label> */}
      <span className="relative inline-block h-6 w-11 shrink-0">
        <input
          type="checkbox"
          className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        {/* Track */}
        <span className="pointer-events-none absolute inset-0 rounded-full bg-hairline transition-colors peer-checked:bg-cyan peer-focus-visible:ring-2 peer-focus-visible:ring-cyan peer-focus-visible:ring-offset-2" />
        {/* Thumb */}
        <span className="pointer-events-none absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-canvas shadow-sm transition-transform peer-checked:translate-x-5" />
      </span>

      <span className="text-sm text-ink">
        Include{' '}
        <span className="num font-medium tabular-nums">{fmt.format(amount)}</span>{' '}
        IRA credit for {appliance}
      </span>
    </label>
  );
}
