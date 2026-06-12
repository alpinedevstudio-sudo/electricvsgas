import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import IRAToggle from './IRAToggle';
import ResultSummary from './ResultSummary';
import CostChart from './LazyCostChart';
import ShareButton from './ShareButton';
import StateRateSelector from './StateRateSelector';
import SensitivityHeatmap from './SensitivityHeatmap';
import { APPLIANCES } from '../../data/appliances';
import type { EnergyPrices } from '../../data/types';

const wh = APPLIANCES.find((a) => a.id === 'water-heater')!;

function def(id: string): number {
  return wh.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return wh.inputs.find((i) => i.id === id)!;
}

const fmtUSD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function fmtFixed(decimals: number) {
  return (n: number) =>
    n.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
}

const YEARS = Array.from({ length: 10 }, (_, i) => i + 1);

export default function WaterHeaterCalculator({
  energyPrices,
  dataPeriod,
}: {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
}) {
  const [hpwhCost, setHpwhCost] = useState(def('hpwhCost'));
  const [gasTankCost, setGasTankCost] = useState(def('gasTankCost'));
  const [householdSize, setHouseholdSize] = useState(def('householdSize'));
  const [gallonsPerDay, setGallonsPerDay] = useState(def('gallonsPerDay'));
  const usAvg = energyPrices.find((p) => p.code === 'US')!;
  const [electricityKwh, setElectricityKwh] = useState(usAvg.electricityKwh);
  const [gasTherm, setGasTherm] = useState(usAvg.gasTherm);
  const [iraRebate, setIraRebate] = useState(def('iraRebate'));
  const [iraEnabled, setIraEnabled] = useState(true);
  const [electricityEscalation, setElectricityEscalation] = useState(3.0);
  const [gasEscalation, setGasEscalation] = useState(2.5);

  function handleHouseholdSize(size: number) {
    setHouseholdSize(size);
    setGallonsPerDay(size * 15);
  }

  const { hpwhCumulative, gasCumulative, breakEvenYear, gasAnnualCost, hpwhAnnualCost } =
    useMemo(() => {
      const BTUperDay = gallonsPerDay * 8.34 * 70;
      const gasAnnualCost = (BTUperDay * 365) / 0.67 / 100000 * gasTherm;
      const hpwhAnnualCost = (BTUperDay * 365) / 3412 / 3.5 * electricityKwh;
      const upfrontHPWH = iraEnabled ? hpwhCost - iraRebate : hpwhCost;

      const hpwhCum: number[] = [];
      const gasCum: number[] = [];
      let hpwhTotal = upfrontHPWH;
      let gasTotal = gasTankCost;
      for (let y = 1; y <= 10; y++) {
        hpwhTotal += hpwhAnnualCost * Math.pow(1 + electricityEscalation / 100, y - 1) + 30;
        gasTotal += gasAnnualCost * Math.pow(1 + gasEscalation / 100, y - 1) + 75;
        hpwhCum.push(hpwhTotal);
        gasCum.push(gasTotal);
      }

      let breakEven: number | null = null;
      for (let i = 0; i < 10; i++) {
        if (hpwhCum[i] <= gasCum[i]) {
          breakEven = i + 1;
          break;
        }
      }

      return {
        hpwhCumulative: hpwhCum,
        gasCumulative: gasCum,
        breakEvenYear: breakEven,
        gasAnnualCost,
        hpwhAnnualCost,
      };
    }, [hpwhCost, gasTankCost, gallonsPerDay, electricityKwh, gasTherm, iraRebate, iraEnabled, electricityEscalation, gasEscalation]);

  const monthlySavings = (gasAnnualCost - hpwhAnnualCost) / 12;

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Water heaters ── */}
      <section aria-labelledby="systems-heading">
        <h2
          id="systems-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your water heaters
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{wh.electricLabel}</p>
            <SliderInput
              {...inp('hpwhCost')}
              value={hpwhCost}
              onChange={setHpwhCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('iraRebate')}
              value={iraRebate}
              onChange={setIraRebate}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{wh.gasLabel}</p>
            <SliderInput
              {...inp('gasTankCost')}
              value={gasTankCost}
              onChange={setGasTankCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
        </div>
      </section>

      {/* ── Hot water usage ── */}
      <section aria-labelledby="usage-heading">
        <h2
          id="usage-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Hot water usage
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <SliderInput
            {...inp('householdSize')}
            value={householdSize}
            onChange={handleHouseholdSize}
            formatValue={(n) => `${n} ${n === 1 ? 'person' : 'people'}`}
          />
          <div aria-hidden="true" className="border-t border-hairline" />
          <SliderInput
            {...inp('gallonsPerDay')}
            value={gallonsPerDay}
            onChange={setGallonsPerDay}
            formatValue={(n) => `${n} gal/day`}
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
        <StateRateSelector
          energyPrices={energyPrices}
          dataPeriod={dataPeriod}
          electricityKwh={electricityKwh}
          gasTherm={gasTherm}
          onElectricityChange={setElectricityKwh}
          onGasChange={setGasTherm}
          electricitySliderProps={inp('electricityKwh')}
          gasSliderProps={inp('gasTherm')}
          electricityEscalation={electricityEscalation}
          gasEscalation={gasEscalation}
          onElectricityEscalationChange={setElectricityEscalation}
          onGasEscalationChange={setGasEscalation}
        />
      </section>

      {/* ── IRA rebate toggle ── */}
      {iraRebate > 0 && (
        <IRAToggle
          amount={iraRebate}
          appliance="a heat pump water heater"
          checked={iraEnabled}
          onChange={setIraEnabled}
        />
      )}

      {/* ── Results (aria-live region) ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        {/* Annual costs + monthly comparison */}
        <section aria-labelledby="annual-heading">
          <h2
            id="annual-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Annual operating costs
          </h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                HPWH annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(hpwhAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">per year to run</p>
            </div>
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Gas water heater annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(gasAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">per year to run</p>
            </div>
            <div
              className={[
                'rounded-md border p-lg',
                monthlySavings > 0
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Monthly comparison
              </p>
              <p
                className={[
                  'num text-2xl font-semibold tabular-nums',
                  monthlySavings > 0 ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSD.format(Math.abs(monthlySavings))}
              </p>
              <p className="mt-xs text-xs text-body">
                {monthlySavings > 0 ? 'saved per month vs gas' : 'extra per month vs gas'}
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
            fiveYearElectric={hpwhCumulative[4]}
            tenYearGas={gasCumulative[9]}
            tenYearElectric={hpwhCumulative[9]}
            breakEvenYears={breakEvenYear}
            gasLabel={wh.gasLabel}
            electricLabel={wh.electricLabel}
            factors={['Installation cost', 'Annual energy cost', 'Maintenance (~$30–$75/yr)', 'Federal rebate (if applied)']}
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
              electricData={hpwhCumulative}
              gasLabel={wh.gasLabel}
              electricLabel={wh.electricLabel}
            />
          </div>
        </section>

        {/* Sensitivity analysis */}
        <SensitivityHeatmap
          electricityRate={electricityKwh}
          gasRate={gasTherm}
          electricityUnit="/kWh"
          gasUnit="/therm"
          computeBreakEven={(elecRate, gasRate) => {
            const BTUperDay = gallonsPerDay * 8.34 * 70;
            const gasAnnual = ((BTUperDay * 365) / 0.67 / 100000) * gasRate;
            const hpwhAnnual = ((BTUperDay * 365) / 3412 / 3.5) * elecRate;
            const upfront = iraEnabled ? hpwhCost - iraRebate : hpwhCost;
            let hpwhTotal = upfront;
            let gasTotal = gasTankCost;
            for (let y = 1; y <= 25; y++) {
              hpwhTotal += hpwhAnnual * Math.pow(1 + electricityEscalation / 100, y - 1) + 30;
              gasTotal += gasAnnual * Math.pow(1 + gasEscalation / 100, y - 1) + 75;
              if (hpwhTotal <= gasTotal) return y;
            }
            return null;
          }}
        />

        <div className="flex justify-end">
          <ShareButton />
        </div>
      </div>
    </div>
  );
}
