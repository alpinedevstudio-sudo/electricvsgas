import { useState } from 'react';
import SliderInput from './SliderInput';
import type { ApplianceInput, EnergyPrices } from '../../data/types';

interface Props {
  energyPrices: EnergyPrices[];
  dataPeriod: string;
  electricityKwh: number;
  gasTherm: number;
  onElectricityChange: (v: number) => void;
  onGasChange: (v: number) => void;
  electricitySliderProps: ApplianceInput;
  gasSliderProps: ApplianceInput;
  electricityEscalation?: number;
  gasEscalation?: number;
  onElectricityEscalationChange?: (v: number) => void;
  onGasEscalationChange?: (v: number) => void;
}

function fmt2(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function StateRateSelector({
  energyPrices,
  dataPeriod,
  electricityKwh,
  gasTherm,
  onElectricityChange,
  onGasChange,
  electricitySliderProps,
  gasSliderProps,
  electricityEscalation,
  gasEscalation,
  onElectricityEscalationChange,
  onGasEscalationChange,
}: Props) {
  const [selectedState, setSelectedState] = useState('');

  const stateOptions = energyPrices.filter((p) => p.code !== 'US');

  function handleStateChange(code: string) {
    setSelectedState(code);
    if (!code) return;
    const prices = stateOptions.find((p) => p.code === code);
    if (!prices) return;
    onElectricityChange(prices.electricityKwh);
    onGasChange(prices.gasTherm);
  }

  const stateAvg = selectedState ? stateOptions.find((p) => p.code === selectedState) : null;

  return (
    <div className="flex flex-col gap-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
      {/* State dropdown */}
      <div className="flex flex-col gap-xs">
        <label htmlFor="state-rate-select" className="text-sm font-medium text-ink">
          Your state
        </label>
        <select
          id="state-rate-select"
          value={selectedState}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2"
        >
          <option value="">Select your state — or enter rates manually</option>
          {stateOptions.map((p) => (
            <option key={p.code} value={p.code}>
              {p.state}
            </option>
          ))}
        </select>
      </div>

      <div aria-hidden="true" className="border-t border-hairline" />

      {/* Rate sliders */}
      <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
        <div className="flex flex-col gap-xs">
          <SliderInput
            {...electricitySliderProps}
            value={electricityKwh}
            onChange={onElectricityChange}
            formatValue={(n) => `$${fmt2(n)}/kWh`}
          />
          {stateAvg && electricityKwh === stateAvg.electricityKwh && (
            <span className="text-xs font-medium text-cyan-deep">EIA {dataPeriod} avg ✓</span>
          )}
          {electricityEscalation !== undefined && onElectricityEscalationChange !== undefined && (
            <>
              <SliderInput
                id="electricityEscalation"
                label="Electricity Rate Increase"
                min={0}
                max={10}
                step={0.1}
                unit="%/yr"
                value={electricityEscalation}
                onChange={onElectricityEscalationChange}
                formatValue={(n) => `${n.toFixed(1)}%/yr`}
              />
              <p className="text-xs text-mute">
                {`At ${electricityEscalation.toFixed(1)}%/yr, your rate reaches $${(electricityKwh * Math.pow(1 + electricityEscalation / 100, 9)).toFixed(3)}/kWh by year 10`}
              </p>
            </>
          )}
        </div>
        <div className="flex flex-col gap-xs">
          <SliderInput
            {...gasSliderProps}
            value={gasTherm}
            onChange={onGasChange}
            formatValue={(n) => `$${fmt2(n)}/therm`}
          />
          {stateAvg && gasTherm === stateAvg.gasTherm && (
            <span className="text-xs font-medium text-cyan-deep">EIA {dataPeriod} avg ✓</span>
          )}
          {gasEscalation !== undefined && onGasEscalationChange !== undefined && (
            <>
              <SliderInput
                id="gasEscalation"
                label="Gas Rate Increase"
                min={0}
                max={10}
                step={0.1}
                unit="%/yr"
                value={gasEscalation}
                onChange={onGasEscalationChange}
                formatValue={(n) => `${n.toFixed(1)}%/yr`}
              />
              <p className="text-xs text-mute">
                {`At ${gasEscalation.toFixed(1)}%/yr, your rate reaches $${(gasTherm * Math.pow(1 + gasEscalation / 100, 9)).toFixed(2)}/therm by year 10`}
              </p>
            </>
          )}
        </div>
      </div>

      <p className="text-xs text-mute">
        Defaults from EIA residential averages ({dataPeriod}). Adjust to match your actual bill.
      </p>
    </div>
  );
}
