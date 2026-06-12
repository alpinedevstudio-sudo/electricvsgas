import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import IRAToggle from './IRAToggle';
import ResultSummary from './ResultSummary';
import CostChart from './LazyCostChart';
import ShareButton from './ShareButton';
import SensitivityHeatmap from './SensitivityHeatmap';
import { APPLIANCES } from '../../data/appliances';
import type { EnergyPrices } from '../../data/types';

const car = APPLIANCES.find((a) => a.id === 'car')!;

function def(id: string): number {
  return car.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return car.inputs.find((i) => i.id === id)!;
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

export default function EvCarCalculator({
  energyPrices,
  dataPeriod,
}: {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
}) {
  const [evPrice, setEvPrice] = useState(def('evPrice'));
  const [gasCarPrice, setGasCarPrice] = useState(def('gasCarPrice'));
  const [annualMiles, setAnnualMiles] = useState(def('annualMiles'));
  const usAvg = energyPrices.find((p) => p.code === 'US')!;
  const [electricityKwh, setElectricityKwh] = useState(usAvg.electricityKwh);
  const [gasPriceGallon, setGasPriceGallon] = useState(def('gasPriceGallon'));
  const [evEfficiencyMilesPerKwh, setEvEfficiencyMilesPerKwh] = useState(
    def('evEfficiencyMilesPerKwh'),
  );
  const [iceEfficiencyMpg, setIceEfficiencyMpg] = useState(def('iceEfficiencyMpg'));
  const [evMaintenanceYear, setEvMaintenanceYear] = useState(def('evMaintenanceYear'));
  const [iceMaintenanceYear, setIceMaintenanceYear] = useState(def('iceMaintenanceYear'));
  const [evFederalCredit, setEvFederalCredit] = useState(def('evFederalCredit'));
  const [iraEnabled, setIraEnabled] = useState(true);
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

  const { evCumulative, iceCumulative, breakEvenYear } = useMemo(() => {
    const evAnnualFuelCost = (annualMiles / evEfficiencyMilesPerKwh) * electricityKwh;
    const iceAnnualFuelCost = (annualMiles / iceEfficiencyMpg) * gasPriceGallon;
    const evUpfront = iraEnabled ? evPrice - evFederalCredit : evPrice;

    const evCum: number[] = [];
    const iceCum: number[] = [];
    let evTotal = evUpfront;
    let iceTotal = gasCarPrice;
    for (let y = 1; y <= 10; y++) {
      evTotal += evAnnualFuelCost * Math.pow(1 + electricityEscalation / 100, y - 1) + evMaintenanceYear;
      iceTotal += iceAnnualFuelCost * Math.pow(1 + gasEscalation / 100, y - 1) + iceMaintenanceYear;
      evCum.push(evTotal);
      iceCum.push(iceTotal);
    }

    let breakEven: number | null = null;
    for (let i = 0; i < 10; i++) {
      if (evCum[i] <= iceCum[i]) {
        breakEven = i + 1;
        break;
      }
    }

    return { evCumulative: evCum, iceCumulative: iceCum, breakEvenYear: breakEven };
  }, [
    evPrice,
    gasCarPrice,
    annualMiles,
    electricityKwh,
    gasPriceGallon,
    evEfficiencyMilesPerKwh,
    iceEfficiencyMpg,
    evMaintenanceYear,
    iceMaintenanceYear,
    evFederalCredit,
    iraEnabled,
    electricityEscalation,
    gasEscalation,
  ]);

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Your vehicles ── */}
      <section aria-labelledby="vehicles-heading">
        <h2
          id="vehicles-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your vehicles
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{car.electricLabel}</p>
            <SliderInput
              {...inp('evPrice')}
              value={evPrice}
              onChange={setEvPrice}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('evFederalCredit')}
              value={evFederalCredit}
              onChange={setEvFederalCredit}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('evMaintenanceYear')}
              value={evMaintenanceYear}
              onChange={setEvMaintenanceYear}
              formatValue={(n) => `${fmtUSD.format(n)}/yr`}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{car.gasLabel}</p>
            <SliderInput
              {...inp('gasCarPrice')}
              value={gasCarPrice}
              onChange={setGasCarPrice}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('iceMaintenanceYear')}
              value={iceMaintenanceYear}
              onChange={setIceMaintenanceYear}
              formatValue={(n) => `${fmtUSD.format(n)}/yr`}
            />
          </div>
        </div>
      </section>

      {/* ── Energy & driving ── */}
      <section aria-labelledby="energy-heading">
        <h2
          id="energy-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Energy &amp; driving
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <SliderInput
            {...inp('annualMiles')}
            value={annualMiles}
            onChange={setAnnualMiles}
            formatValue={(n) => `${n.toLocaleString('en-US')} mi/yr`}
          />
          <div aria-hidden="true" className="border-t border-hairline" />
          <div className="flex flex-col gap-xs">
            <label htmlFor="state-rate-select-ev" className="text-sm font-medium text-ink">
              Your state
            </label>
            <select
              id="state-rate-select-ev"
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
            <SliderInput
              {...inp('evEfficiencyMilesPerKwh')}
              value={evEfficiencyMilesPerKwh}
              onChange={setEvEfficiencyMilesPerKwh}
              formatValue={(n) => `${fmtFixed(1)(n)} mi/kWh`}
            />
            <SliderInput
              {...inp('iceEfficiencyMpg')}
              value={iceEfficiencyMpg}
              onChange={setIceEfficiencyMpg}
              formatValue={(n) => `${n} MPG`}
            />
          </div>
          <p className="text-xs text-mute">
            Electricity rate from EIA residential averages ({dataPeriod}). Adjust to match your actual bill.
          </p>
        </div>
      </section>

      {/* ── IRA credit toggle ── */}
      {evFederalCredit > 0 && (
        <IRAToggle
          amount={evFederalCredit}
          appliance="an EV"
          checked={iraEnabled}
          onChange={setIraEnabled}
        />
      )}

      {/* ── Results (aria-live region) ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        <section aria-labelledby="results-heading">
          <h2
            id="results-heading"
            className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Total cost of ownership
          </h2>
          <ResultSummary
            fiveYearGas={iceCumulative[4]}
            fiveYearElectric={evCumulative[4]}
            tenYearGas={iceCumulative[9]}
            tenYearElectric={evCumulative[9]}
            breakEvenYears={breakEvenYear}
            gasLabel={car.gasLabel}
            electricLabel={car.electricLabel}
            factors={['Vehicle purchase price', 'Annual fuel cost', 'Annual maintenance', 'Federal tax credit (if applied)']}
          />
        </section>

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
              gasData={iceCumulative}
              electricData={evCumulative}
              gasLabel={car.gasLabel}
              electricLabel={car.electricLabel}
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
            const evAnnual = (annualMiles / evEfficiencyMilesPerKwh) * elecRate;
            const iceAnnual = (annualMiles / iceEfficiencyMpg) * gasRate;
            const evUpfront = iraEnabled ? evPrice - evFederalCredit : evPrice;
            let evTotal = evUpfront;
            let iceTotal = gasCarPrice;
            for (let y = 1; y <= 25; y++) {
              evTotal += evAnnual * Math.pow(1 + electricityEscalation / 100, y - 1) + evMaintenanceYear;
              iceTotal += iceAnnual * Math.pow(1 + gasEscalation / 100, y - 1) + iceMaintenanceYear;
              if (evTotal <= iceTotal) return y;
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
