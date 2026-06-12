import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import ResultSummary from './ResultSummary';
import CostChart from './LazyCostChart';
import ShareButton from './ShareButton';
import SensitivityHeatmap from './SensitivityHeatmap';
import { APPLIANCES } from '../../data/appliances';
import type { EnergyPrices } from '../../data/types';

const lawn = APPLIANCES.find((a) => a.id === 'lawn')!;

function def(id: string): number {
  return lawn.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return lawn.inputs.find((i) => i.id === id)!;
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

export default function LawnCalculator({
  energyPrices,
  dataPeriod,
}: {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
}) {
  const [electricMowerCost, setElectricMowerCost] = useState(def('electricMowerCost'));
  const [gasMowerCost, setGasMowerCost] = useState(def('gasMowerCost'));
  const [mowsPerSeason, setMowsPerSeason] = useState(def('mowsPerSeason'));
  const [hoursPerMow, setHoursPerMow] = useState(def('hoursPerMow'));
  const usAvg = energyPrices.find((p) => p.code === 'US')!;
  const [electricityKwh, setElectricityKwh] = useState(usAvg.electricityKwh);
  const [gasPriceGallon, setGasPriceGallon] = useState(def('gasPriceGallon'));
  const [electricMaintenanceYear, setElectricMaintenanceYear] = useState(def('electricMaintenanceYear'));
  const [gasMaintenanceYear, setGasMaintenanceYear] = useState(def('gasMaintenanceYear'));
  const [electricityEscalation, setElectricityEscalation] = useState(3.0);
  const [gasEscalation, setGasEscalation] = useState(2.5);
  const [selectedState, setSelectedState] = useState('');

  const stateOptions = energyPrices.filter((p) => p.code !== 'US');

  function handleStateChange(code: string) {
    setSelectedState(code);
    if (!code) return;
    const prices = stateOptions.find((p) => p.code === code);
    if (prices) setElectricityKwh(prices.electricityKwh);
  }

  const stateAvg = selectedState ? stateOptions.find((p) => p.code === selectedState) : null;

  const {
    electricSeasonCost,
    gasSeasonCost,
    electricAnnualTotal,
    gasAnnualTotal,
    electricCumulative,
    gasCumulative,
    breakEvenYear,
  } = useMemo(() => {
    const gasSeasonCost = mowsPerSeason * hoursPerMow * 0.5 * gasPriceGallon;
    const electricSeasonCost = mowsPerSeason * hoursPerMow * 0.75 * electricityKwh;

    const electricAnnualTotal = electricSeasonCost + electricMaintenanceYear;
    const gasAnnualTotal = gasSeasonCost + gasMaintenanceYear;

    const elecCum: number[] = [];
    const gasCum: number[] = [];
    let elecTotal = electricMowerCost;
    let gasTotal = gasMowerCost;
    for (let y = 1; y <= 10; y++) {
      elecTotal += electricSeasonCost * Math.pow(1 + electricityEscalation / 100, y - 1) + electricMaintenanceYear;
      gasTotal += gasSeasonCost * Math.pow(1 + gasEscalation / 100, y - 1) + gasMaintenanceYear;
      elecCum.push(elecTotal);
      gasCum.push(gasTotal);
    }

    let breakEven: number | null = null;
    for (let i = 0; i < 10; i++) {
      if (elecCum[i] <= gasCum[i]) {
        breakEven = i + 1;
        break;
      }
    }

    return {
      electricSeasonCost,
      gasSeasonCost,
      electricAnnualTotal,
      gasAnnualTotal,
      electricCumulative: elecCum,
      gasCumulative: gasCum,
      breakEvenYear: breakEven,
    };
  }, [electricMowerCost, gasMowerCost, mowsPerSeason, hoursPerMow, electricityKwh, gasPriceGallon, electricMaintenanceYear, gasMaintenanceYear, electricityEscalation, gasEscalation]);

  const isElectricCheaperSeason = electricSeasonCost <= gasSeasonCost;
  const maintenanceSavings = Math.max(0, gasMaintenanceYear - electricMaintenanceYear);
  const maintenancePctSavings = gasMaintenanceYear > 0
    ? Math.round((maintenanceSavings / gasMaintenanceYear) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Mowers ── */}
      <section aria-labelledby="systems-heading">
        <h2
          id="systems-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your mowers
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{lawn.electricLabel}</p>
            <SliderInput
              {...inp('electricMowerCost')}
              value={electricMowerCost}
              onChange={setElectricMowerCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{lawn.gasLabel}</p>
            <SliderInput
              {...inp('gasMowerCost')}
              value={gasMowerCost}
              onChange={setGasMowerCost}
              formatValue={(n) => fmtUSD.format(n)}
            />
          </div>
        </div>
      </section>

      {/* ── Mowing usage ── */}
      <section aria-labelledby="usage-heading">
        <h2
          id="usage-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Mowing usage
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('mowsPerSeason')}
              value={mowsPerSeason}
              onChange={setMowsPerSeason}
              formatValue={(n) => `${n} mows/season`}
            />
            <SliderInput
              {...inp('hoursPerMow')}
              value={hoursPerMow}
              onChange={setHoursPerMow}
              formatValue={(n) => `${fmtFixed(2)(n)} hrs/mow`}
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
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <div className="flex flex-col gap-xs">
            <label htmlFor="state-rate-select-lawn" className="text-sm font-medium text-ink">
              Your state
            </label>
            <select
              id="state-rate-select-lawn"
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2"
            >
              <option value="">Select your state — or enter rates manually</option>
              {stateOptions.map((p) => (
                <option key={p.code} value={p.code}>{p.state}</option>
              ))}
            </select>
          </div>
          <div aria-hidden="true" className="border-t border-hairline" />
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <div className="flex flex-col gap-xs">
              <SliderInput
                {...inp('electricityKwh')}
                value={electricityKwh}
                onChange={setElectricityKwh}
                formatValue={(n) => `$${fmtFixed(2)(n)}/kWh`}
              />
              {stateAvg && electricityKwh === stateAvg.electricityKwh && (
                <span className="text-xs font-medium text-cyan-deep">EIA {dataPeriod} avg ✓</span>
              )}
              <SliderInput
                id="electricityEscalation"
                label="Electricity Rate Increase"
                min={0}
                max={10}
                step={0.1}
                unit="%/yr"
                value={electricityEscalation}
                onChange={setElectricityEscalation}
                formatValue={(n) => `${n.toFixed(1)}%/yr`}
              />
              <p className="text-xs text-mute">
                {`At ${electricityEscalation.toFixed(1)}%/yr, your rate reaches $${(electricityKwh * Math.pow(1 + electricityEscalation / 100, 9)).toFixed(3)}/kWh by year 10`}
              </p>
            </div>
            <div className="flex flex-col gap-xs">
              <SliderInput
                {...inp('gasPriceGallon')}
                value={gasPriceGallon}
                onChange={setGasPriceGallon}
                formatValue={(n) => `$${fmtFixed(2)(n)}/gal`}
              />
              <SliderInput
                id="gasEscalation"
                label="Gas Price Increase"
                min={0}
                max={10}
                step={0.1}
                unit="%/yr"
                value={gasEscalation}
                onChange={setGasEscalation}
                formatValue={(n) => `${n.toFixed(1)}%/yr`}
              />
              <p className="text-xs text-mute">
                {`At ${gasEscalation.toFixed(1)}%/yr, your gas price reaches $${(gasPriceGallon * Math.pow(1 + gasEscalation / 100, 9)).toFixed(2)}/gal by year 10`}
              </p>
            </div>
          </div>
          <p className="text-xs text-mute">
            Electricity rate from EIA residential averages ({dataPeriod}). Adjust to match your actual bill.
          </p>
        </div>
      </section>

      {/* ── Maintenance ── */}
      <section aria-labelledby="maintenance-heading">
        <h2
          id="maintenance-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Annual maintenance
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          {/* Maintenance callout */}
          <div className="rounded-md border border-cyan bg-cyan-soft px-lg py-md">
            <p className="text-sm font-medium text-cyan-deep">
              Electric mowers have ~67% lower annual maintenance — no oil changes, spark plugs, or carburetor cleaning.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('electricMaintenanceYear')}
              value={electricMaintenanceYear}
              onChange={setElectricMaintenanceYear}
              formatValue={(n) => `${fmtUSD.format(n)}/yr`}
            />
            <SliderInput
              {...inp('gasMaintenanceYear')}
              value={gasMaintenanceYear}
              onChange={setGasMaintenanceYear}
              formatValue={(n) => `${fmtUSD.format(n)}/yr`}
            />
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        {/* Season fuel cost — prominent metric */}
        <section aria-labelledby="season-heading">
          <h2
            id="season-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Season fuel cost
          </h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div
              className={[
                'rounded-md border p-lg',
                isElectricCheaperSeason
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                {lawn.electricLabel}
              </p>
              <p
                className={[
                  'num text-4xl font-semibold tabular-nums',
                  isElectricCheaperSeason ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSD.format(electricSeasonCost)}
              </p>
              <p className="mt-xs text-sm text-body">per season &middot; 2 kWh/hr</p>
            </div>
            <div
              className={[
                'rounded-md border p-lg',
                !isElectricCheaperSeason
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                {lawn.gasLabel}
              </p>
              <p
                className={[
                  'num text-4xl font-semibold tabular-nums',
                  !isElectricCheaperSeason ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {fmtUSD.format(gasSeasonCost)}
              </p>
              <p className="mt-xs text-sm text-body">per season &middot; 0.5 gal/hr</p>
            </div>
          </div>
        </section>

        {/* Annual total (fuel + maintenance) */}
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
                Electric mower annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(electricAnnualTotal)}
              </p>
              <p className="mt-xs text-xs text-body">
                Fuel {fmtUSD.format(electricSeasonCost)} + maintenance {fmtUSD.format(electricMaintenanceYear)}
              </p>
            </div>
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Gas mower annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(gasAnnualTotal)}
              </p>
              <p className="mt-xs text-xs text-body">
                Fuel {fmtUSD.format(gasSeasonCost)} + maintenance {fmtUSD.format(gasMaintenanceYear)}
              </p>
            </div>
          </div>

          {/* Maintenance savings callout */}
          {maintenanceSavings > 0 && (
            <div className="mt-md rounded-xs bg-canvas-soft px-sm py-xs text-xs text-body">
              Electric saves{' '}
              <span className="font-medium text-ink">{fmtUSD.format(maintenanceSavings)}/yr</span>{' '}
              ({maintenancePctSavings}%) on maintenance alone.
            </div>
          )}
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
            gasLabel={lawn.gasLabel}
            electricLabel={lawn.electricLabel}
            factors={['Mower purchase price', 'Annual fuel/electricity cost', 'Annual maintenance']}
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
              gasLabel={lawn.gasLabel}
              electricLabel={lawn.electricLabel}
            />
          </div>
        </section>

        {/* Sensitivity analysis */}
        <SensitivityHeatmap
          electricityRate={electricityKwh}
          gasRate={gasPriceGallon}
          electricityUnit="/kWh"
          gasUnit="/gal"
          computeBreakEven={(elecRate, gasRate) => {
            const elecSeason = mowsPerSeason * hoursPerMow * 0.75 * elecRate;
            const gasSeason = mowsPerSeason * hoursPerMow * 0.5 * gasRate;
            let elecTotal = electricMowerCost;
            let gasTotal = gasMowerCost;
            for (let y = 1; y <= 25; y++) {
              elecTotal +=
                elecSeason * Math.pow(1 + electricityEscalation / 100, y - 1) +
                electricMaintenanceYear;
              gasTotal +=
                gasSeason * Math.pow(1 + gasEscalation / 100, y - 1) + gasMaintenanceYear;
              if (elecTotal <= gasTotal) return y;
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
