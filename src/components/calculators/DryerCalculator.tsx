import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import ResultSummary from './ResultSummary';
import CostChart from './CostChart';
import ShareButton from './ShareButton';
import { APPLIANCES } from '../../data/appliances';

const dryer = APPLIANCES.find((a) => a.id === 'dryer')!;

function def(id: string): number {
  return dryer.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return dryer.inputs.find((i) => i.id === id)!;
}

const fmtUSD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const fmtUSDCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function fmtFixed(decimals: number) {
  return (n: number) =>
    n.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
}

const YEARS = Array.from({ length: 10 }, (_, i) => i + 1);

export default function DryerCalculator() {
  const [electricDryerCost, setElectricDryerCost] = useState(def('electricDryerCost'));
  const [gasDryerCost, setGasDryerCost] = useState(def('gasDryerCost'));
  const [loadsPerWeek, setLoadsPerWeek] = useState(def('loadsPerWeek'));
  const [electricityKwh, setElectricityKwh] = useState(def('electricityKwh'));
  const [gasTherm, setGasTherm] = useState(def('gasTherm'));

  const {
    electricAnnualCost,
    gasAnnualCost,
    electricCostPerLoad,
    gasCostPerLoad,
    electricCumulative,
    gasCumulative,
    breakEvenYear,
  } = useMemo(() => {
    const loadsPerYear = loadsPerWeek * 52;
    const electricAnnualCost = loadsPerYear * 5 * electricityKwh;
    const gasAnnualCost = loadsPerYear * 0.22 * gasTherm;
    const electricCostPerLoad = 5 * electricityKwh;
    const gasCostPerLoad = 0.22 * gasTherm;

    const elecCum: number[] = [];
    const gasCum: number[] = [];
    for (let y = 1; y <= 10; y++) {
      elecCum.push(electricDryerCost + electricAnnualCost * y);
      gasCum.push(gasDryerCost + gasAnnualCost * y);
    }

    let breakEven: number | null = null;
    for (let i = 0; i < 10; i++) {
      if (elecCum[i] <= gasCum[i]) {
        breakEven = i + 1;
        break;
      }
    }

    return {
      electricAnnualCost,
      gasAnnualCost,
      electricCostPerLoad,
      gasCostPerLoad,
      electricCumulative: elecCum,
      gasCumulative: gasCum,
      breakEvenYear: breakEven,
    };
  }, [electricDryerCost, gasDryerCost, loadsPerWeek, electricityKwh, gasTherm]);

  const isElectricCheaperPerLoad = electricCostPerLoad <= gasCostPerLoad;

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Dryers ── */}
      <section aria-labelledby="systems-heading">
        <h2
          id="systems-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your dryers
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{dryer.electricLabel}</p>
            <SliderInput
              {...inp('electricDryerCost')}
              value={electricDryerCost}
              onChange={setElectricDryerCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{dryer.gasLabel}</p>
            <SliderInput
              {...inp('gasDryerCost')}
              value={gasDryerCost}
              onChange={setGasDryerCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
        </div>
      </section>

      {/* ── Laundry usage ── */}
      <section aria-labelledby="usage-heading">
        <h2
          id="usage-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Laundry usage
        </h2>
        <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <SliderInput
            {...inp('loadsPerWeek')}
            value={loadsPerWeek}
            onChange={setLoadsPerWeek}
            formatValue={(n) => `${n} load${n !== 1 ? 's' : ''}/week`}
          />
        </div>
      </section>

      {/* ── Energy rates ── */}
      <section aria-labelledby="rates-heading">
        <h2
          id="rates-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Energy rates
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('electricityKwh')}
              value={electricityKwh}
              onChange={setElectricityKwh}
              formatValue={(n) => `$${fmtFixed(2)(n)}/kWh`}
            />
            <SliderInput
              {...inp('gasTherm')}
              value={gasTherm}
              onChange={setGasTherm}
              formatValue={(n) => `$${fmtFixed(2)(n)}/therm`}
            />
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        {/* Cost per load — prominent metric */}
        <section aria-labelledby="per-load-heading">
          <h2
            id="per-load-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Cost per load
          </h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div
              className={[
                'rounded-md border p-lg',
                isElectricCheaperPerLoad
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                {dryer.electricLabel}
              </p>
              <p
                className={[
                  'num text-4xl font-semibold tabular-nums',
                  isElectricCheaperPerLoad ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSDCents.format(electricCostPerLoad)}
              </p>
              <p className="mt-xs text-sm text-body">per load &middot; 5 kWh/load</p>
            </div>
            <div
              className={[
                'rounded-md border p-lg',
                !isElectricCheaperPerLoad
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                {dryer.gasLabel}
              </p>
              <p
                className={[
                  'num text-4xl font-semibold tabular-nums',
                  !isElectricCheaperPerLoad ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSDCents.format(gasCostPerLoad)}
              </p>
              <p className="mt-xs text-sm text-body">per load &middot; 0.22 therms/load</p>
            </div>
          </div>
        </section>

        {/* Annual operating costs */}
        <section aria-labelledby="annual-heading">
          <h2
            id="annual-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Annual operating costs
          </h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Electric dryer annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(electricAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">
                {Math.round(loadsPerWeek * 52)} loads/year
              </p>
            </div>
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Gas dryer annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(gasAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">
                {Math.round(loadsPerWeek * 52)} loads/year
              </p>
            </div>
          </div>
        </section>

        {/* Total cost of ownership */}
        <section aria-labelledby="results-heading">
          <h2
            id="results-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Total cost of ownership
          </h2>
          <ResultSummary
            fiveYearGas={gasCumulative[4]}
            fiveYearElectric={electricCumulative[4]}
            tenYearGas={gasCumulative[9]}
            tenYearElectric={electricCumulative[9]}
            breakEvenYears={breakEvenYear}
            gasLabel={dryer.gasLabel}
            electricLabel={dryer.electricLabel}
          />
        </section>

        {/* Year-by-year chart */}
        <section aria-labelledby="chart-heading">
          <h2
            id="chart-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Year-by-year cumulative cost
          </h2>
          <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <CostChart
              years={YEARS}
              gasData={gasCumulative}
              electricData={electricCumulative}
              gasLabel={dryer.gasLabel}
              electricLabel={dryer.electricLabel}
            />
          </div>
        </section>

        <div className="flex justify-end">
          <ShareButton />
        </div>
      </div>
    </div>
  );
}
