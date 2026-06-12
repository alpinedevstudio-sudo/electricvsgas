import { lazy, Suspense } from 'react';
import type { CostChartProps } from './CostChart';

// Code-split the chart so chart.js (~64 KB gz) loads in its own chunk, on
// demand, instead of inside the calculator's main bundle. This lets the inputs
// (sliders, toggles) hydrate and become interactive first — chart.js streams in
// a beat later behind <Suspense> rather than gating the whole calculator.
const CostChart = lazy(() => import('./CostChart'));

// Fallback mirrors CostChart's layout (legend row + 280px chart box + caption)
// so swapping in the real chart causes no layout shift.
function ChartSkeleton() {
  return (
    <div className="flex w-full flex-col gap-sm" aria-hidden="true">
      <div className="flex flex-wrap items-center gap-md">
        <span className="flex items-center gap-xs text-sm text-body">
          <span className="inline-block h-3 w-3 rounded-xs bg-warning" />
          <span className="h-3 w-16 rounded-xs bg-hairline" />
        </span>
        <span className="flex items-center gap-xs text-sm text-body">
          <span className="inline-block h-3 w-3 rounded-xs bg-cyan" />
          <span className="h-3 w-16 rounded-xs bg-hairline" />
        </span>
      </div>
      <div className="h-[280px] w-full animate-pulse rounded-md bg-hairline/40" />
      <p className="text-xs text-mute">Loading chart…</p>
    </div>
  );
}

export default function LazyCostChart(props: CostChartProps) {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <CostChart {...props} />
    </Suspense>
  );
}
