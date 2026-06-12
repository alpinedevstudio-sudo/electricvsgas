import type { EnergyPrices } from './types';
import { ENERGY_PRICES } from './energy-prices';

const EIA_BASE = 'https://api.eia.gov/v2';
const MCF_TO_THERMS = 10.37; // EIA standard: 1 Mcf natural gas ≈ 10.37 therms

// EIA natural gas uses area codes like "SAL" (Alabama), "SWDC" (DC), "NUS" (national)
function eiaAreaToStateCode(duoarea: string): string | null {
  if (duoarea === 'NUS') return 'US';
  if (duoarea === 'SWDC') return 'DC';
  if (duoarea.startsWith('S') && duoarea.length === 3) return duoarea.slice(1);
  return null;
}

function formatPeriod(isoMonth: string): string {
  const [year, month] = isoMonth.split('-');
  return new Date(Number(year), Number(month) - 1).toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export async function fetchEnergyPrices(
  apiKey: string,
): Promise<{ prices: EnergyPrices[]; period: string }> {
  try {
    const params = (extra: string) =>
      `?api_key=${apiKey}&frequency=monthly&sort[0][column]=period&sort[0][direction]=desc&length=200&${extra}`;

    const [elecRes, gasRes] = await Promise.all([
      fetch(
        `${EIA_BASE}/electricity/retail-sales/data/${params('data[0]=price&facets[sectorid][]=RES')}`,
      ),
      fetch(
        `${EIA_BASE}/natural-gas/pri/sum/data/${params('data[0]=value&facets[process][]=PRS')}`,
      ),
    ]);

    if (!elecRes.ok || !gasRes.ok) {
      throw new Error(`EIA API error: elec=${elecRes.status} gas=${gasRes.status}`);
    }

    const [elecJson, gasJson] = await Promise.all([elecRes.json(), gasRes.json()]);

    // Data is sorted newest-first; first occurrence per state = latest month
    const elecMap = new Map<string, { price: number; period: string }>();
    for (const row of elecJson.response.data as {
      stateid: string;
      price: string;
      period: string;
    }[]) {
      if (!elecMap.has(row.stateid)) {
        elecMap.set(row.stateid, { price: parseFloat(row.price) / 100, period: row.period });
      }
    }

    const gasMap = new Map<string, { price: number; period: string }>();
    for (const row of gasJson.response.data as {
      duoarea: string;
      value: string;
      period: string;
    }[]) {
      const code = eiaAreaToStateCode(row.duoarea);
      if (code && !gasMap.has(code)) {
        gasMap.set(code, { price: parseFloat(row.value) / MCF_TO_THERMS, period: row.period });
      }
    }

    const allPeriods = [...elecMap.values(), ...gasMap.values()].map((v) => v.period);
    const latestPeriod = allPeriods.sort().at(-1) ?? '2026-03';

    const prices: EnergyPrices[] = ENERGY_PRICES.map((fallback) => ({
      ...fallback,
      electricityKwh: elecMap.get(fallback.code)?.price ?? fallback.electricityKwh,
      gasTherm: gasMap.get(fallback.code)?.price ?? fallback.gasTherm,
    }));

    return { prices, period: formatPeriod(latestPeriod) };
  } catch (err) {
    console.warn('[energy-prices] EIA fetch failed, using 2025–2026 fallback data:', err);
    return { prices: ENERGY_PRICES, period: '2025–2026' };
  }
}
