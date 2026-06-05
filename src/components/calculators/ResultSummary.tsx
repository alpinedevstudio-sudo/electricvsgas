interface ResultSummaryProps {
  fiveYearGas: number;
  fiveYearElectric: number;
  tenYearGas: number;
  tenYearElectric: number;
  breakEvenYears: number | null;
  gasLabel: string;
  electricLabel: string;
  factors?: string[];
}

const fmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function MetricCard({
  period,
  gasTotal,
  electricTotal,
  gasLabel,
  electricLabel,
}: {
  period: '5-year' | '10-year';
  gasTotal: number;
  electricTotal: number;
  gasLabel: string;
  electricLabel: string;
}) {
  const savings = Math.abs(gasTotal - electricTotal);
  const cheaper = electricTotal <= gasTotal ? electricLabel : gasLabel;
  const isElectricCheaper = electricTotal <= gasTotal;

  return (
    <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
      <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">{period} total</p>
      <div className="flex flex-col gap-xs">
        <div className="flex items-center justify-between gap-sm">
          <span className="text-sm text-body">{gasLabel}</span>
          <span className="num text-sm font-medium tabular-nums text-ink">{fmt.format(gasTotal)}</span>
        </div>
        <div className="flex items-center justify-between gap-sm">
          <span className="text-sm text-body">{electricLabel}</span>
          <span className="num text-sm font-medium tabular-nums text-ink">{fmt.format(electricTotal)}</span>
        </div>
        <div
          className={[
            'mt-xs rounded-xs px-sm py-xs text-xs font-medium',
            isElectricCheaper
              ? 'bg-cyan-soft text-cyan-deep'
              : 'bg-warning-soft text-warning-deep',
          ].join(' ')}
        >
          {cheaper} saves {fmt.format(savings)}
        </div>
      </div>
    </div>
  );
}

export default function ResultSummary({
  fiveYearGas,
  fiveYearElectric,
  tenYearGas,
  tenYearElectric,
  breakEvenYears,
  gasLabel,
  electricLabel,
  factors,
}: ResultSummaryProps) {
  const tenYearSavings = Math.abs(tenYearGas - tenYearElectric);
  const isElectricCheaperLong = tenYearElectric <= tenYearGas;
  const winner = isElectricCheaperLong ? electricLabel : gasLabel;

  return (
    <div aria-live="polite" className="flex flex-col gap-md">
      {/* 5yr / 10yr metric cards */}
      <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
        <MetricCard
          period="5-year"
          gasTotal={fiveYearGas}
          electricTotal={fiveYearElectric}
          gasLabel={gasLabel}
          electricLabel={electricLabel}
        />
        <MetricCard
          period="10-year"
          gasTotal={tenYearGas}
          electricTotal={tenYearElectric}
          gasLabel={gasLabel}
          electricLabel={electricLabel}
        />
      </div>

      {/* Winner callout */}
      <div
        className={[
          'rounded-md border p-lg',
          isElectricCheaperLong
            ? 'border-cyan bg-cyan-soft'
            : 'border-warning bg-warning-soft',
        ].join(' ')}
      >
        <p
          className={[
            'text-base font-medium',
            isElectricCheaperLong ? 'text-cyan-deep' : 'text-warning-deep',
          ].join(' ')}
        >
          {winner} saves you{' '}
          <span className="num tabular-nums">{fmt.format(tenYearSavings)}</span>{' '}
          over 10 years.
        </p>
      </div>

      {/* Break-even card */}
      <div className="rounded-md border border-hairline bg-canvas-soft p-lg shadow-card">
        <p className="mb-xxs text-xs font-medium uppercase tracking-wide text-mute">Break-even</p>
        {breakEvenYears !== null ? (
          <p className="text-sm text-ink">
            {electricLabel} breaks even in{' '}
            <span className="num font-medium tabular-nums">{breakEvenYears}</span>{' '}
            {breakEvenYears === 1 ? 'year' : 'years'}.
          </p>
        ) : (
          <p className="text-sm text-ink">
            {electricLabel} does not break even within the comparison period.
          </p>
        )}
      </div>

      {/* Factors considered */}
      {factors && factors.length > 0 && (
        <div className="flex flex-wrap items-center gap-xs">
          <span className="text-xs text-mute">Factors included:</span>
          {factors.map((f) => (
            <span
              key={f}
              className="rounded-xs border border-hairline bg-canvas-soft px-sm py-xxs text-xs text-body"
            >
              {f}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
