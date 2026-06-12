import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import ResultSummary from './ResultSummary';
import CostChart from './LazyCostChart';
import ShareButton from './ShareButton';
import StateRateSelector from './StateRateSelector';
import SensitivityHeatmap from './SensitivityHeatmap';
import { APPLIANCES } from '../../data/appliances';
import type { EnergyPrices } from '../../data/types';

const stove = APPLIANCES.find((a) => a.id === 'stove')!;

function def(id: string): number {
  return stove.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return stove.inputs.find((i) => i.id === id)!;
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

export default function StoveCalculator({
  energyPrices,
  dataPeriod,
}: {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
}) {
  const [inductionCost, setInductionCost] = useState(def('inductionCost'));
  const [gasRangeCost, setGasRangeCost] = useState(def('gasRangeCost'));
  const [cookingHoursDay, setCookingHoursDay] = useState(def('cookingHoursDay'));
  const [inductionEfficiency, setInductionEfficiency] = useState(def('inductionEfficiency'));
  const [gasEfficiency, setGasEfficiency] = useState(def('gasEfficiency'));
  const usAvg = energyPrices.find((p) => p.code === 'US')!;
  const [electricityKwh, setElectricityKwh] = useState(usAvg.electricityKwh);
  const [gasTherm, setGasTherm] = useState(usAvg.gasTherm);
  const [electricityEscalation, setElectricityEscalation] = useState(3.0);
  const [gasEscalation, setGasEscalation] = useState(2.5);

  const {
    inductionAnnualCost,
    gasAnnualCost,
    inductionCumulative,
    gasCumulative,
    breakEvenYear,
    annualSavings,
  } = useMemo(() => {
    const gasAnnualCost =
      cookingHoursDay * 365 * (4000 / 100000 / gasEfficiency) * gasTherm;
    const inductionAnnualCost =
      cookingHoursDay * 365 * (4000 / 3412 / inductionEfficiency) * electricityKwh;

    const indCum: number[] = [];
    const gasCum: number[] = [];
    let indTotal = inductionCost;
    let gasTotal = gasRangeCost;
    for (let y = 1; y <= 10; y++) {
      indTotal += inductionAnnualCost * Math.pow(1 + electricityEscalation / 100, y - 1);
      gasTotal += gasAnnualCost * Math.pow(1 + gasEscalation / 100, y - 1);
      indCum.push(indTotal);
      gasCum.push(gasTotal);
    }

    let breakEven: number | null = null;
    for (let i = 0; i < 10; i++) {
      if (indCum[i] <= gasCum[i]) {
        breakEven = i + 1;
        break;
      }
    }

    return {
      inductionAnnualCost,
      gasAnnualCost,
      inductionCumulative: indCum,
      gasCumulative: gasCum,
      breakEvenYear: breakEven,
      annualSavings: gasAnnualCost - inductionAnnualCost,
    };
  }, [
    inductionCost,
    gasRangeCost,
    cookingHoursDay,
    inductionEfficiency,
    gasEfficiency,
    electricityKwh,
    gasTherm,
    electricityEscalation,
    gasEscalation,
  ]);

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Ranges ── */}
      <section aria-labelledby="systems-heading">
        <h2
          id="systems-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your ranges
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{stove.electricLabel}</p>
            <SliderInput
              {...inp('inductionCost')}
              value={inductionCost}
              onChange={setInductionCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{stove.gasLabel}</p>
            <SliderInput
              {...inp('gasRangeCost')}
              value={gasRangeCost}
              onChange={setGasRangeCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
        </div>
      </section>

      {/* ── Cooking habits ── */}
      <section aria-labelledby="cooking-heading">
        <h2
          id="cooking-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Cooking habits &amp; efficiency
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <SliderInput
            {...inp('cookingHoursDay')}
            value={cookingHoursDay}
            onChange={setCookingHoursDay}
            formatValue={(n) => `${fmtFixed(2)(n)} hrs/day`}
          />
          <div aria-hidden="true" className="border-t border-hairline" />
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('inductionEfficiency')}
              value={inductionEfficiency}
              onChange={setInductionEfficiency}
              formatValue={(n) => `${Math.round(n * 100)}% efficient`}
            />
            <SliderInput
              {...inp('gasEfficiency')}
              value={gasEfficiency}
              onChange={setGasEfficiency}
              formatValue={(n) => `${Math.round(n * 100)}% efficient`}
            />
          </div>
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

      {/* ── Air quality info card ── */}
      <div className="rounded-md border border-warning bg-warning-soft p-lg" role="note">
        <p className="mb-xs text-sm font-semibold text-warning-deep">Indoor air quality</p>
        <p className="text-sm leading-relaxed text-ink">
          Gas stoves emit indoor NO&#8322;. Studies link gas cooking to increased asthma risk in
          children &mdash;{' '}
          <a
            href="https://www.epa.gov/indoor-air-quality-iaq"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link underline underline-offset-2 hover:text-link-deep"
          >
            EPA
          </a>
          . Induction produces zero combustion byproducts.
        </p>
      </div>

      {/* ── Results ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        {/* Annual operating costs */}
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
                Induction annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(inductionAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">per year to run</p>
            </div>
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Gas range annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(gasAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">per year to run</p>
            </div>
            <div
              className={[
                'rounded-md border p-lg',
                annualSavings > 0
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Annual difference
              </p>
              <p
                className={[
                  'num text-2xl font-semibold tabular-nums',
                  annualSavings > 0 ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSD.format(Math.abs(annualSavings))}
              </p>
              <p className="mt-xs text-xs text-body">
                {annualSavings > 0 ? 'induction saves vs gas' : 'gas cheaper to run'}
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
            fiveYearElectric={inductionCumulative[4]}
            tenYearGas={gasCumulative[9]}
            tenYearElectric={inductionCumulative[9]}
            breakEvenYears={breakEvenYear}
            gasLabel={stove.gasLabel}
            electricLabel={stove.electricLabel}
            factors={['Appliance purchase price', 'Annual energy cost']}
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
              electricData={inductionCumulative}
              gasLabel={stove.gasLabel}
              electricLabel={stove.electricLabel}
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
            const gasAnnual =
              cookingHoursDay * 365 * (4000 / 100000 / gasEfficiency) * gasRate;
            const indAnnual =
              cookingHoursDay * 365 * (4000 / 3412 / inductionEfficiency) * elecRate;
            let indTotal = inductionCost;
            let gasTotal = gasRangeCost;
            for (let y = 1; y <= 25; y++) {
              indTotal += indAnnual * Math.pow(1 + electricityEscalation / 100, y - 1);
              gasTotal += gasAnnual * Math.pow(1 + gasEscalation / 100, y - 1);
              if (indTotal <= gasTotal) return y;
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
