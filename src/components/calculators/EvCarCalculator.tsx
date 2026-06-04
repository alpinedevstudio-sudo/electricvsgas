import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import IRAToggle from './IRAToggle';
import ResultSummary from './ResultSummary';
import CostChart from './CostChart';
import ShareButton from './ShareButton';
import { APPLIANCES } from '../../data/appliances';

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

export default function EvCarCalculator() {
  const [evPrice, setEvPrice] = useState(def('evPrice'));
  const [gasCarPrice, setGasCarPrice] = useState(def('gasCarPrice'));
  const [annualMiles, setAnnualMiles] = useState(def('annualMiles'));
  const [electricityKwh, setElectricityKwh] = useState(def('electricityKwh'));
  const [gasPriceGallon, setGasPriceGallon] = useState(def('gasPriceGallon'));
  const [evEfficiencyMilesPerKwh, setEvEfficiencyMilesPerKwh] = useState(
    def('evEfficiencyMilesPerKwh'),
  );
  const [iceEfficiencyMpg, setIceEfficiencyMpg] = useState(def('iceEfficiencyMpg'));
  const [evMaintenanceYear, setEvMaintenanceYear] = useState(def('evMaintenanceYear'));
  const [iceMaintenanceYear, setIceMaintenanceYear] = useState(def('iceMaintenanceYear'));
  const [evFederalCredit, setEvFederalCredit] = useState(def('evFederalCredit'));
  const [iraEnabled, setIraEnabled] = useState(true);

  const { evCumulative, iceCumulative, breakEvenYear } = useMemo(() => {
    const evAnnualFuelCost = (annualMiles / evEfficiencyMilesPerKwh) * electricityKwh;
    const iceAnnualFuelCost = (annualMiles / iceEfficiencyMpg) * gasPriceGallon;
    const evUpfront = iraEnabled ? evPrice - evFederalCredit : evPrice;

    const evCum: number[] = [];
    const iceCum: number[] = [];
    for (let y = 1; y <= 10; y++) {
      evCum.push(evUpfront + (evAnnualFuelCost + evMaintenanceYear) * y);
      iceCum.push(gasCarPrice + (iceAnnualFuelCost + iceMaintenanceYear) * y);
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
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('electricityKwh')}
              value={electricityKwh}
              onChange={setElectricityKwh}
              formatValue={(n) => `$${fmtFixed(2)(n)}/kWh`}
            />
            <SliderInput
              {...inp('gasPriceGallon')}
              value={gasPriceGallon}
              onChange={setGasPriceGallon}
              formatValue={(n) => `$${fmtFixed(2)(n)}/gal`}
            />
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
        </div>
      </section>

      {/* ── IRA credit toggle ── */}
      <IRAToggle
        amount={evFederalCredit}
        appliance="an EV"
        checked={iraEnabled}
        onChange={setIraEnabled}
      />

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

        <div className="flex justify-end">
          <ShareButton />
        </div>
      </div>
    </div>
  );
}
