import { useState, useMemo } from 'react';
import SliderInput from './SliderInput';
import IRAToggle from './IRAToggle';
import ResultSummary from './ResultSummary';
import CostChart from './CostChart';
import ShareButton from './ShareButton';
import StateRateSelector from './StateRateSelector';
import { APPLIANCES } from '../../data/appliances';
import type { EnergyPrices } from '../../data/types';

const furnace = APPLIANCES.find((a) => a.id === 'furnace')!;

function def(id: string): number {
  return furnace.inputs.find((i) => i.id === id)!.default;
}

function inp(id: string) {
  return furnace.inputs.find((i) => i.id === id)!;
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

export default function FurnaceCalculator({
  energyPrices,
  dataPeriod,
}: {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
}) {
  const [heatPumpInstall, setHeatPumpInstall] = useState(def('heatPumpInstall'));
  const [gasFurnaceInstall, setGasFurnaceInstall] = useState(def('gasFurnaceInstall'));
  const [homeSqft, setHomeSqft] = useState(def('homeSqft'));
  const [heatingHoursYear, setHeatingHoursYear] = useState(def('heatingHoursYear'));
  const usAvg = energyPrices.find((p) => p.code === 'US')!;
  const [electricityKwh, setElectricityKwh] = useState(usAvg.electricityKwh);
  const [gasTherm, setGasTherm] = useState(usAvg.gasTherm);
  const [heatPumpCOP, setHeatPumpCOP] = useState(def('heatPumpCOP'));
  const [gasFurnaceAFUE, setGasFurnaceAFUE] = useState(def('gasFurnaceAFUE'));
  const [iraCredit, setIraCredit] = useState(def('iraCredit'));
  const [iraEnabled, setIraEnabled] = useState(true);
  const [electricityEscalation, setElectricityEscalation] = useState(3.0);
  const [gasEscalation, setGasEscalation] = useState(2.5);

  const { hpCumulative, gasCumulative, breakEvenYear, gasAnnualCost, hpAnnualCost, co2SavedLbs } =
    useMemo(() => {
      const annualBtu = homeSqft * 35 * heatingHoursYear;
      const gasAnnualCost = (annualBtu / gasFurnaceAFUE / 100000) * gasTherm;
      const hpAnnualCost = (annualBtu / 3412 / heatPumpCOP) * electricityKwh;
      const upfrontHP = iraEnabled ? heatPumpInstall - iraCredit : heatPumpInstall;

      const hpCum: number[] = [];
      const gasCum: number[] = [];
      let hpTotal = upfrontHP;
      let gasTotal = gasFurnaceInstall;
      for (let y = 1; y <= 10; y++) {
        hpTotal += hpAnnualCost * Math.pow(1 + electricityEscalation / 100, y - 1) + 200;
        gasTotal += gasAnnualCost * Math.pow(1 + gasEscalation / 100, y - 1) + 350;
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

      const co2SavedLbs =
        (gasAnnualCost / gasTherm) * 11.7 - (hpAnnualCost / electricityKwh) * 0.92;

      return {
        hpCumulative: hpCum,
        gasCumulative: gasCum,
        breakEvenYear: breakEven,
        gasAnnualCost,
        hpAnnualCost,
        co2SavedLbs,
      };
    }, [
      heatPumpInstall,
      gasFurnaceInstall,
      homeSqft,
      heatingHoursYear,
      electricityKwh,
      gasTherm,
      heatPumpCOP,
      gasFurnaceAFUE,
      iraCredit,
      iraEnabled,
      electricityEscalation,
      gasEscalation,
    ]);

  return (
    <div className="flex flex-col gap-xl">
      {/* ── Heating systems ── */}
      <section aria-labelledby="systems-heading">
        <h2
          id="systems-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Your heating systems
        </h2>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{furnace.electricLabel}</p>
            <SliderInput
              {...inp('heatPumpInstall')}
              value={heatPumpInstall}
              onChange={setHeatPumpInstall}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('iraCredit')}
              value={iraCredit}
              onChange={setIraCredit}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('heatPumpCOP')}
              value={heatPumpCOP}
              onChange={setHeatPumpCOP}
              formatValue={(n) => `${fmtFixed(1)(n)} COP`}
            />
          </div>
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
            <p className="text-sm font-medium text-body">{furnace.gasLabel}</p>
            <SliderInput
              {...inp('gasFurnaceInstall')}
              value={gasFurnaceInstall}
              onChange={setGasFurnaceInstall}
              formatValue={(n) => fmtUSD.format(n)}
            />
            <SliderInput
              {...inp('gasFurnaceAFUE')}
              value={gasFurnaceAFUE}
              onChange={setGasFurnaceAFUE}
              formatValue={(n) => `${Math.round(n * 100)}% AFUE`}
            />
          </div>
        </div>
      </section>

      {/* ── Home & climate ── */}
      <section aria-labelledby="home-heading">
        <h2
          id="home-heading"
          className="mb-lg text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
        >
          Home &amp; climate
        </h2>
        <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
            <SliderInput
              {...inp('homeSqft')}
              value={homeSqft}
              onChange={setHomeSqft}
              formatValue={(n) => `${n.toLocaleString('en-US')} sq ft`}
            />
            <SliderInput
              {...inp('heatingHoursYear')}
              value={heatingHoursYear}
              onChange={setHeatingHoursYear}
              formatValue={(n) => `${n.toLocaleString('en-US')} hrs/yr`}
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

      {/* ── IRA credit toggle ── */}
      {iraCredit > 0 && (
        <IRAToggle
          amount={iraCredit}
          appliance="a heat pump"
          checked={iraEnabled}
          onChange={setIraEnabled}
        />
      )}

      {/* ── Results (aria-live region) ── */}
      <div aria-live="polite" className="flex flex-col gap-xl">
        {/* Annual operating costs + CO₂ */}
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
                Heat pump annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(hpAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">per year to run</p>
            </div>
            <div className="rounded-md border border-hairline bg-canvas p-lg shadow-card">
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                Gas furnace annual cost
              </p>
              <p className="num text-2xl font-semibold tabular-nums text-ink">
                {fmtUSD.format(gasAnnualCost)}
              </p>
              <p className="mt-xs text-xs text-body">per year to run</p>
            </div>
            <div
              className={[
                'rounded-md border p-lg',
                co2SavedLbs > 0
                  ? 'border-cyan bg-cyan-soft'
                  : 'border-hairline bg-canvas shadow-card',
              ].join(' ')}
            >
              <p className="mb-sm text-xs font-medium uppercase tracking-wide text-mute">
                CO&#8322; saved per year
              </p>
              <p
                className={[
                  'num text-2xl font-semibold tabular-nums',
                  co2SavedLbs > 0 ? 'text-cyan-deep' : 'text-ink',
                ].join(' ')}
              >
                {co2SavedLbs > 0
                  ? `${Math.round(co2SavedLbs).toLocaleString('en-US')} lbs`
                  : `+${Math.round(Math.abs(co2SavedLbs)).toLocaleString('en-US')} lbs`}
              </p>
              <p className="mt-xs text-xs text-body">
                {co2SavedLbs > 0 ? 'vs gas furnace' : 'extra vs gas on this grid'}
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
            fiveYearElectric={hpCumulative[4]}
            tenYearGas={gasCumulative[9]}
            tenYearElectric={hpCumulative[9]}
            breakEvenYears={breakEvenYear}
            gasLabel={furnace.gasLabel}
            electricLabel={furnace.electricLabel}
            factors={['Installation cost', 'Annual energy cost', 'Maintenance (~$200–$350/yr)']}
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
              gasLabel={furnace.gasLabel}
              electricLabel={furnace.electricLabel}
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
