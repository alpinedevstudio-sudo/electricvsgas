import { useState, useMemo } from 'react';

const N = 7;

function linspace(start: number, end: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => start + (end - start) * (i / (n - 1)));
}

function cellStyle(year: number | null): React.CSSProperties {
  if (year === null || year > 10) return { backgroundColor: '#fca5a5', color: '#171717' };
  if (year <= 3) return { backgroundColor: '#16a34a', color: '#ffffff' };
  if (year <= 6) return { backgroundColor: '#86efac', color: '#171717' };
  return { backgroundColor: '#fef08a', color: '#171717' };
}

function cellText(year: number | null): string {
  if (year === null) return 'Never';
  if (year > 10) return '10+';
  return String(year);
}

interface SensitivityHeatmapProps {
  electricityRate: number;
  gasRate: number;
  electricityUnit: string;
  gasUnit: string;
  computeBreakEven: (elecRate: number, gasRate: number) => number | null;
}

export default function SensitivityHeatmap({
  electricityRate,
  gasRate,
  electricityUnit,
  gasUnit,
  computeBreakEven,
}: SensitivityHeatmapProps) {
  const [open, setOpen] = useState(true);

  const elecValues = useMemo(
    () => linspace(electricityRate * 0.6, electricityRate * 1.6, N),
    [electricityRate],
  );
  const gasValues = useMemo(
    () => linspace(gasRate * 0.6, gasRate * 1.6, N),
    [gasRate],
  );

  // Find the single grid cell with the smallest Euclidean distance to the actual rates.
  let closestElecIdx = 0;
  let closestGasIdx = 0;
  let minDist = Infinity;
  for (let gi = 0; gi < N; gi++) {
    for (let ei = 0; ei < N; ei++) {
      const de = elecValues[ei] - electricityRate;
      const dg = gasValues[gi] - gasRate;
      const dist = de * de + dg * dg;
      if (dist < minDist) {
        minDist = dist;
        closestElecIdx = ei;
        closestGasIdx = gi;
      }
    }
  }

  // grid[gasRow][elecCol], extended to 25 years to distinguish "10+" from "Never"
  const grid = gasValues.map((g) => elecValues.map((e) => computeBreakEven(e, g)));

  return (
    <section aria-labelledby="sensitivity-heading">
      <details
        open={open}
        onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
      >
        <summary className="flex cursor-pointer select-none items-center justify-between">
          <h2
            id="sensitivity-heading"
            className="text-xl font-semibold tracking-[-0.04em] text-ink text-balance"
          >
            Will it pay off if prices change?
          </h2>
          <span className="ml-md shrink-0 text-sm font-medium text-mute">
            {open ? 'Hide ▾' : 'Show ▸'}
          </span>
        </summary>

        <div className="mt-lg rounded-md border border-hairline bg-canvas p-lg shadow-card">
          <div className="overflow-x-auto">
            <table
              className="w-full text-xs"
              style={{ borderCollapse: 'separate', borderSpacing: '2px' }}
            >
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="pb-xs pr-sm text-left align-bottom font-normal text-mute whitespace-nowrap"
                    style={{ fontSize: '10px', minWidth: '72px' }}
                  >
                    Gas ↓ / Elec →
                  </th>
                  {elecValues.map((e, ei) => (
                    <th
                      key={ei}
                      scope="col"
                      className="px-xs pb-xs text-center font-medium text-body whitespace-nowrap"
                      style={{ minWidth: '68px' }}
                    >
                      ${e.toFixed(2)}{electricityUnit}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gasValues.map((g, gi) => (
                  <tr key={gi}>
                    <th
                      scope="row"
                      className="py-px pr-sm text-left font-medium text-body whitespace-nowrap"
                    >
                      ${g.toFixed(2)}{gasUnit}
                    </th>
                    {elecValues.map((_, ei) => {
                      const year = grid[gi][ei];
                      const isHighlighted = gi === closestGasIdx && ei === closestElecIdx;
                      return (
                        <td
                          key={ei}
                          className="text-center tabular-nums"
                          style={{
                            ...cellStyle(year),
                            padding: '5px 10px',
                            borderRadius: '4px',
                            border: isHighlighted
                              ? '2px solid #171717'
                              : '2px solid transparent',
                            fontWeight: isHighlighted ? 600 : 400,
                          }}
                        >
                          {cellText(year)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-sm text-xs text-mute">
            Each cell answers one question: if electricity cost this much and gas cost that much,
            how many years until the electric option pays for itself? Your actual prices are
            highlighted. Green means it pays off. Red means it doesn't — at those prices.
          </p>
        </div>
      </details>
    </section>
  );
}
