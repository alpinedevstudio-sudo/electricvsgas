import { useState, useMemo } from 'react';
import NumberInput from './NumberInput';
import { ENERGY_PRICES } from '../../data/energy-prices';
import { IRA_STATES } from '../../data/ira-rebates';

const APPLIANCE_OPTIONS = [
  { id: 'car', label: 'New Electric Vehicle', taxCreditMax: 0, heehraMax: 0 },
  { id: 'furnace', label: 'Heat Pump (HVAC)', taxCreditMax: 0, heehraMax: 0 },
  { id: 'water-heater', label: 'Heat Pump Water Heater', taxCreditMax: 0, heehraMax: 1750 },
  { id: 'rebates', label: 'Electrical Panel Upgrade', taxCreditMax: 0, heehraMax: 0 },
  { id: 'stove', label: 'Induction Range or Cooktop', taxCreditMax: 0, heehraMax: 840 },
  { id: 'dryer', label: 'Electric / Heat Pump Dryer', taxCreditMax: 0, heehraMax: 840 },
] as const;

type ApplianceId = (typeof APPLIANCE_OPTIONS)[number]['id'];
type FilingStatus = 'single' | 'hoh' | 'mfj';
type IncomeTier = 'low' | 'moderate' | 'high';

const fmtUSD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function getIncomeTier(income: number): IncomeTier {
  if (income < 75000) return 'low';
  if (income <= 140000) return 'moderate';
  return 'high';
}

function getHeehraFactor(tier: IncomeTier): number {
  if (tier === 'low') return 1;
  if (tier === 'moderate') return 0.5;
  return 0;
}

const FILING_OPTIONS: { value: FilingStatus; label: string }[] = [
  { value: 'single', label: 'Single' },
  { value: 'hoh', label: 'Head of Household' },
  { value: 'mfj', label: 'Married Filing Jointly' },
];

export default function IRACalculator() {
  const [stateCode, setStateCode] = useState('US');
  const [income, setIncome] = useState(80000);
  const [incomeError, setIncomeError] = useState('');
  const [filing, setFiling] = useState<FilingStatus>('single');
  const [selected, setSelected] = useState<Set<ApplianceId>>(new Set());

  const incomeTier = useMemo(() => getIncomeTier(income), [income]);
  const heehraFactor = getHeehraFactor(incomeTier);

  const results = useMemo(
    () =>
      APPLIANCE_OPTIONS.filter((a) => selected.has(a.id)).map((appliance) => {
        const federalTaxCredit = appliance.taxCreditMax;
        const federalRebate = Math.round(appliance.heehraMax * heehraFactor);
        const stateEntry = IRA_STATES.find(
          (s) => s.code === stateCode && s.applianceId === appliance.id,
        );
        const stateRebate = stateEntry?.amount ?? 0;
        return {
          ...appliance,
          federalTaxCredit,
          federalRebate,
          stateRebate,
          subtotal: federalTaxCredit + federalRebate + stateRebate,
        };
      }),
    [selected, heehraFactor, stateCode],
  );

  const grandTotal = results.reduce((sum, r) => sum + r.subtotal, 0);

  function handleIncomeChange(val: number) {
    setIncome(val);
    setIncomeError(val <= 0 ? 'Please enter your annual household income.' : '');
  }

  function toggleAppliance(id: ApplianceId) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Step 1: Your household ── */}
      <section aria-labelledby="household-heading">
        <h2
          id="household-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Step 1 — Your household
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          {/* State */}
          <div className="flex flex-col gap-xs">
            <label htmlFor="ira-state" className="text-sm font-medium text-ink">
              State
            </label>
            <select
              id="ira-state"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              className="h-10 rounded-sm border border-hairline bg-canvas px-sm text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-inset"
            >
              {ENERGY_PRICES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.state}
                </option>
              ))}
            </select>
          </div>

          {/* Income */}
          <div className="flex flex-col gap-xs">
            <NumberInput
              id="ira-income"
              label="Annual household income"
              min={0}
              max={999999}
              step={5000}
              value={income}
              unit="$/yr"
              onChange={handleIncomeChange}
              aria-describedby={incomeError ? 'ira-income-error' : undefined}
              aria-invalid={incomeError ? true : undefined}
            />
            {incomeError && (
              <p id="ira-income-error" role="alert" className="text-sm text-error">
                {incomeError}
              </p>
            )}
          </div>

          {/* Filing status */}
          <fieldset>
            <legend className="mb-sm text-sm font-medium text-ink">Filing status</legend>
            <div className="flex flex-wrap gap-lg">
              {FILING_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  htmlFor={`ira-filing-${opt.value}`}
                  className="flex cursor-pointer items-center gap-xs"
                >
                  <input
                    type="radio"
                    id={`ira-filing-${opt.value}`}
                    name="ira-filing-status"
                    value={opt.value}
                    checked={filing === opt.value}
                    onChange={() => setFiling(opt.value)}
                    className="accent-primary"
                  />
                  <span className="text-sm text-ink">{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Income tier indicator */}
          <div
            className="rounded-sm border border-hairline bg-canvas-soft-2 px-sm py-xs text-sm text-body"
            aria-live="polite"
            aria-atomic="true"
          >
            {incomeTier === 'low' && (
              <>
                <span className="font-medium text-ink">100% HEEHRA eligible</span> — income
                under $75k qualifies for full point-of-sale rebates.
              </>
            )}
            {incomeTier === 'moderate' && (
              <>
                <span className="font-medium text-ink">50% HEEHRA eligible</span> — income
                $75k–$140k qualifies for half the rebate amount.
              </>
            )}
            {incomeTier === 'high' && (
              <>
                <span className="font-medium text-ink">HEEHRA rebates not available</span> — income
                above $140k is not eligible for point-of-sale rebates. Federal 25C and 30D tax
                credits were repealed in 2025 and no longer apply.
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Step 2: Which appliances? ── */}
      <section aria-labelledby="appliances-heading">
        <h2
          id="appliances-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Step 2 — Which appliances?
        </h2>
        <fieldset className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <legend className="mb-md text-sm font-medium text-ink">
            Select every appliance you plan to purchase or upgrade
          </legend>
          <div className="grid grid-cols-1 gap-sm sm:grid-cols-2">
            {APPLIANCE_OPTIONS.map((appliance) => {
              const isChecked = selected.has(appliance.id);
              const maxTotal = appliance.taxCreditMax + appliance.heehraMax;
              return (
                <label
                  key={appliance.id}
                  htmlFor={`ira-appliance-${appliance.id}`}
                  className={[
                    'flex cursor-pointer items-start gap-sm rounded-sm border p-sm transition-colors',
                    isChecked
                      ? 'border-primary bg-canvas-soft'
                      : 'border-hairline hover:bg-canvas-soft-2',
                  ].join(' ')}
                >
                  <input
                    type="checkbox"
                    id={`ira-appliance-${appliance.id}`}
                    checked={isChecked}
                    onChange={() => toggleAppliance(appliance.id)}
                    className="mt-[2px] shrink-0 accent-primary"
                  />
                  <span className="flex flex-col gap-[2px]">
                    <span className="text-sm font-medium text-ink">{appliance.label}</span>
                    <span className="text-xs text-body">
                      Up to {fmtUSD.format(maxTotal)} in federal incentives
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </section>

      {/* ── Results ── */}
      {results.length > 0 && (
        <section aria-labelledby="savings-heading" aria-live="polite" aria-atomic="false">
          <h2
            id="savings-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Your estimated savings
          </h2>

          {/* Results table */}
          <div className="overflow-hidden rounded-md border border-hairline bg-canvas shadow-card">
            {/* Header */}
            <div className="hidden grid-cols-[1fr_7rem_7rem_7rem] gap-md border-b border-hairline bg-canvas-soft-2 px-lg py-sm sm:grid">
              <span className="text-xs font-medium uppercase tracking-wide text-mute">
                Appliance
              </span>
              <span className="text-right text-xs font-medium uppercase tracking-wide text-mute">
                Federal credit
              </span>
              <span className="text-right text-xs font-medium uppercase tracking-wide text-mute">
                State rebate
              </span>
              <span className="text-right text-xs font-medium uppercase tracking-wide text-mute">
                Total
              </span>
            </div>

            {/* Per-appliance rows */}
            {results.map((r) => (
              <div
                key={r.id}
                className="border-b border-hairline px-lg py-md last:border-b-0 sm:grid sm:grid-cols-[1fr_7rem_7rem_7rem] sm:items-center sm:gap-md"
              >
                <div className="mb-xs sm:mb-0">
                  <p className="text-sm font-medium text-ink">{r.label}</p>
                  {r.federalRebate > 0 && (
                    <p className="mt-[2px] text-xs text-body">
                      incl. {fmtUSD.format(r.federalRebate)} HEEHRA rebate
                    </p>
                  )}
                </div>
                <div className="flex justify-between sm:block">
                  <span className="text-xs text-mute sm:hidden">Federal credit</span>
                  <p className="num text-sm tabular-nums text-ink sm:text-right">
                    {fmtUSD.format(r.federalTaxCredit + r.federalRebate)}
                  </p>
                </div>
                <div className="flex justify-between sm:block">
                  <span className="text-xs text-mute sm:hidden">State rebate</span>
                  <p className="num text-sm tabular-nums text-ink sm:text-right">
                    {fmtUSD.format(r.stateRebate)}
                  </p>
                </div>
                <div className="flex justify-between sm:block">
                  <span className="text-xs font-medium text-mute sm:hidden">Total</span>
                  <p className="num text-sm font-semibold tabular-nums text-ink sm:text-right">
                    {fmtUSD.format(r.subtotal)}
                  </p>
                </div>
              </div>
            ))}

            {/* Grand total */}
            <div className="border-t-2 border-hairline-strong bg-canvas-soft px-lg py-md sm:grid sm:grid-cols-[1fr_7rem_7rem_7rem] sm:gap-md">
              <p className="text-sm font-semibold text-ink">Estimated total</p>
              <div className="sm:col-start-4">
                <p className="num text-sm font-semibold tabular-nums text-ink sm:text-right">
                  {fmtUSD.format(grandTotal)}
                </p>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="mt-md text-xs leading-relaxed text-mute">
            Estimates only. Federal 25C and 30D tax credits were repealed by the One Big Beautiful
            Bill Act (P.L. 119-21, signed July 4, 2025). HEEHRA point-of-sale rebates were not
            repealed and remain available in states with active programs. State rebate amounts shown
            are typical ranges, not guarantees. Consult your state energy office for exact
            eligibility.
          </p>

          {/* How to claim */}
          <div className="mt-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <h3 className="mb-md text-sm font-semibold text-ink">How to claim</h3>
            <ol className="flex flex-col gap-md">
              <li className="flex gap-sm text-sm text-body">
                <span
                  className="mt-[2px] shrink-0 font-mono text-xs text-mute"
                  aria-hidden="true"
                >
                  01
                </span>
                <span>
                  Check your state energy office for{' '}
                  <strong className="font-medium text-ink">HEEHRA point-of-sale rebate</strong>{' '}
                  availability — rebates are applied at purchase when your state's program is
                  active.
                </span>
              </li>
              <li className="flex gap-sm text-sm text-body">
                <span
                  className="mt-[2px] shrink-0 font-mono text-xs text-mute"
                  aria-hidden="true"
                >
                  02
                </span>
                <span>
                  For state utility programs, visit your utility's website or{' '}
                  <strong className="font-medium text-ink">dsire.org</strong> to find all
                  available incentives in your area.
                </span>
              </li>
              <li className="flex gap-sm text-sm text-body">
                <span
                  className="mt-[2px] shrink-0 font-mono text-xs text-mute"
                  aria-hidden="true"
                >
                  03
                </span>
                <span>
                  For state-level EV incentives (Colorado, New York, and others), check your
                  state's DMV or energy office — these were not affected by the federal repeal.
                </span>
              </li>
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
