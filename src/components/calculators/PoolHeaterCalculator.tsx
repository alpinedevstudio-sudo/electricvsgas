import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import ResultSummary from './ResultSummary';
import CostChart from './LazyCostChart';
import ShareButton from './ShareButton';
import StateRateSelector from './StateRateSelector';
import SensitivityHeatmap from './SensitivityHeatmap';
import { APPLIANCES } from '../../data/appliances';
import type { EnergyPrices } from '../../data/types';

const pool = APPLIANCES.find((a) => a.id === 'pool-heater')!;

function def(id: string): number {
  return pool.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return pool.inputs.find((i) => i.id === id)!;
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

export default function PoolHeaterCalculator({
  energyPrices,
  dataPeriod,
}: {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
}) {
  const [electricHPCost, setElectricHPCost] = useState(def('electricHPCost'));
  const [gasHeaterCost, setGasHeaterCost] = useState(def('gasHeaterCost'));
  const [poolGallons, setPoolGallons] = useState(def('poolGallons'));
  const [seasonMonths, setSeasonMonths] = useState(def('seasonMonths'));
  const [targetTempF, setTargetTempF] = useState(def('targetTempF'));
  const [ambientTempF, setAmbientTempF] = useState(def('ambientTempF'));
  const usAvg = energyPrices.find((p) => p.code === 'US')!;
  const [electricityKwh, setElectricityKwh] = useState(usAvg.electricityKwh);
  const [gasTherm, setGasTherm] = useState(usAvg.gasTherm);
  const [electricityEscalation, setElectricityEscalation] = useState(3.0);
  const [gasEscalation, setGasEscalation] = useState(2.5);
  const [hasCover, setHasCover] = useState(true);

  const {
    hpSeasonCost,
    gasSeasonCost,
    hpCumulative,
    gasCumulative,
    breakEvenYear,
  } = useMemo(() => {
    const tempDelta = Math.max(0, targetTempF - ambientTempF);
    // Surface heat loss (mostly evaporation): ~4.5 BTU/hr per sq ft per °F uncovered;
    // a cover cuts heating need 50-70% (DOE) - modeled as 55% reduction.
    const surfaceSqFt = poolGallons / (5 * 7.48); // ~5 ft average depth
    const coverFactor = hasCover ? 0.45 : 1.0;
    const lossBtuPerHour = 4.5 * surfaceSqFt * tempDelta * coverFactor;
    const totalSeasonBTU =
      poolGallons * 8.34 * tempDelta +
      lossBtuPerHour * 24 * 30 * seasonMonths;

    const gasSeasonCost = (totalSeasonBTU / 100000 / 0.83) * gasTherm;
    const hpSeasonCost = (totalSeasonBTU / 3412 / 5.5) * electricityKwh;

    const hpCum: number[] = [];
    const gasCum: number[] = [];
    let hpTotal = electricHPCost;
    let gasTotal = gasHeaterCost;
    for (let y = 1; y <= 10; y++) {
      hpTotal += hpSeasonCost * Math.pow(1 + electricityEscalation / 100, y - 1);
      gasTotal += gasSeasonCost * Math.pow(1 + gasEscalation / 100, y - 1);
      hpCum.push(hpTotal);
      gasCum.push(gasTotal);
    }

    let breakEven: number | null = null;
    for (let i = 0; i < 10; i++) {
      if (hpCum[i] <= gasCum[i]) {
        breakEven = i + 1;
        break;
      }
    }

    return { hpSeasonCost, gasSeasonCost, hpCumulative: hpCum, gasCumulative: gasCum, breakEvenYear: breakEven };
  }, [electricHPCost, gasHeaterCost, poolGallons, seasonMonths, targetTempF, ambientTempF, electricityKwh, gasTherm, electricityEscalation, gasEscalation, hasCover]);

  const isHPCheaperSeason = hpSeasonCost <= gasSeasonCost;

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Systems ── */}
      <section aria-labelledby="systems-heading">
        <h2
          id="systems-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your pool heaters
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{pool.electricLabel}</p>
            <SliderInput
              {...inp('electricHPCost')}
              value={electricHPCost}
              onChange={setElectricHPCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{pool.gasLabel}</p>
            <SliderInput
              {...inp('gasHeaterCost')}
              value={gasHeaterCost}
              onChange={setGasHeaterCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
        </div>
      </section>

      {/* ── Pool & season ── */}
      <section aria-labelledby="pool-heading">
        <h2
          id="pool-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Pool &amp; season
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('poolGallons')}
              value={poolGallons}
              onChange={setPoolGallons}
              formatValue={(n) => `${n.toLocaleString('en-US')} gal`}
            />
            <SliderInput
              {...inp('seasonMonths')}
              value={seasonMonths}
              onChange={setSeasonMonths}
              formatValue={(n) => `${n} month${n !== 1 ? 's' : ''}`}
            />
            <SliderInput
              {...inp('targetTempF')}
              value={targetTempF}
              onChange={setTargetTempF}
              formatValue={(n) => `${n}°F`}
            />
            <SliderInput
              {...inp('ambientTempF')}
              value={ambientTempF}
              onChange={setAmbientTempF}
              formatValue={(n) => `${n}°F`}
            />
            <label className="flex items-center gap-sm text-sm text-ink sm:col-span-2">
              <input
                type="checkbox"
                checked={hasCover}
                onChange={(e) => setHasCover(e.target.checked)}
                className="h-4 w-4 rounded border-hairline accent-cyan"
              />
              <span>
                Pool cover used when not swimming{' '}
                <span className="text-mute">(cuts heating cost ~55% — DOE recommends one)</span>
              </span>
            </label>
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

      {/* ── Results ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        {/* Season cost — prominent metric */}
        <section aria-labelledby="season-heading">
          <h2
            id="season-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Season operating cost
          </h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div
              className={[
                'rounded-md border p-lg',
                isHPCheaperSeason
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                {pool.electricLabel}
              </p>
              <p
                className={[
                  'num text-4xl font-semibold tabular-nums',
                  isHPCheaperSeason ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSD.format(hpSeasonCost)}
              </p>
              <p className="mt-xs text-sm text-body">per season &middot; COP 5.0</p>
            </div>
            <div
              className={[
                'rounded-md border p-lg',
                !isHPCheaperSeason
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                {pool.gasLabel}
              </p>
              <p
                className={[
                  'num text-4xl font-semibold tabular-nums',
                  !isHPCheaperSeason ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSD.format(gasSeasonCost)}
              </p>
              <p className="mt-xs text-sm text-body">per season &middot; 83% efficient</p>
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
            fiveYearElectric={hpCumulative[4]}
            tenYearGas={gasCumulative[9]}
            tenYearElectric={hpCumulative[9]}
            breakEvenYears={breakEvenYear}
            gasLabel={pool.gasLabel}
            electricLabel={pool.electricLabel}
            factors={['Equipment purchase price', 'Annual energy cost']}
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
              electricData={hpCumulative}
              gasLabel={pool.gasLabel}
              electricLabel={pool.electricLabel}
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
            const tempDelta = Math.max(0, targetTempF - ambientTempF);
            const surfaceSqFt = poolGallons / (5 * 7.48);
            const coverFactor = hasCover ? 0.45 : 1.0;
            const lossBtuPerHour = 4.5 * surfaceSqFt * tempDelta * coverFactor;
            const totalSeasonBTU =
              poolGallons * 8.34 * tempDelta +
              lossBtuPerHour * 24 * 30 * seasonMonths;
            const gasAnnual = (totalSeasonBTU / 100000 / 0.83) * gasRate;
            const hpAnnual = (totalSeasonBTU / 3412 / 5.5) * elecRate;
            let hpTotal = electricHPCost;
            let gasTotal = gasHeaterCost;
            for (let y = 1; y <= 25; y++) {
              hpTotal += hpAnnual * Math.pow(1 + electricityEscalation / 100, y - 1);
              gasTotal += gasAnnual * Math.pow(1 + gasEscalation / 100, y - 1);
              if (hpTotal <= gasTotal) return y;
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
