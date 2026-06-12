import { useEffect, useRef } from 'react';
import { Chart } from './chart-setup';

export interface CostChartProps {
  years: number[];
  gasData: number[];
  electricData: number[];
  gasLabel: string;
  electricLabel: string;
}

const fmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function readCSSVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export default function CostChart({
  years,
  gasData,
  electricData,
  gasLabel,
  electricLabel,
}: CostChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const totalElectric = electricData.reduce((a, b) => a + b, 0);
  const totalGas = gasData.reduce((a, b) => a + b, 0);
  const ariaLabel =
    `Bar chart comparing ${electricLabel} vs ${gasLabel} costs over ${years.length} data points. ` +
    `Cumulative ${electricLabel}: ${fmt.format(totalElectric)}. ` +
    `Cumulative ${gasLabel}: ${fmt.format(totalGas)}.`;

  useEffect(() => {
    if (!canvasRef.current) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const electricColor = readCSSVar('--color-cyan');
    const gasColor = readCSSVar('--color-warning');

    function buildChart() {
      chartRef.current?.destroy();
      if (!canvasRef.current) return;
      chartRef.current = new Chart(canvasRef.current, {
        type: 'bar',
        data: {
          labels: years.map(String),
          datasets: [
            {
              label: gasLabel,
              data: gasData,
              backgroundColor: gasColor,
              borderRadius: 3,
            },
            {
              label: electricLabel,
              data: electricData,
              backgroundColor: electricColor,
              borderRadius: 3,
            },
          ],
        },
        options: {
          animation: mq.matches ? false : undefined,
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${fmt.format(ctx.parsed.y ?? 0)}`,
              },
            },
          },
          scales: {
            y: {
              ticks: {
                callback: (value) => fmt.format(Number(value)),
                font: { size: 11 },
              },
              grid: { color: 'rgba(0,0,0,0.05)' },
            },
            x: {
              ticks: { font: { size: 11 } },
              grid: { display: false },
            },
          },
        },
      });
    }

    buildChart();
    // Rebuild the chart if the user toggles reduced-motion after mount
    mq.addEventListener('change', buildChart);

    return () => {
      mq.removeEventListener('change', buildChart);
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [years, gasData, electricData, gasLabel, electricLabel]);

  return (
    <div className="flex w-full flex-col gap-sm">
      {/* Custom HTML legend */}
      <div className="flex flex-wrap items-center gap-md" aria-hidden="true">
        <span className="flex items-center gap-xs text-sm text-body">
          <span className="inline-block h-3 w-3 rounded-xs bg-warning" />
          {gasLabel}
        </span>
        <span className="flex items-center gap-xs text-sm text-body">
          <span className="inline-block h-3 w-3 rounded-xs bg-cyan" />
          {electricLabel}
        </span>
      </div>

      {/* Chart wrapper — explicit height; w-full so Chart.js measures full clientWidth */}
      <div className="h-[280px] w-full">
        <canvas
          ref={canvasRef}
          aria-label={ariaLabel}
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          Bar chart comparing {electricLabel} and {gasLabel} annual costs. See surrounding text for data summary.
        </canvas>
      </div>

      <p className="text-xs text-mute">
        Each bar is the running total — purchase price plus all energy and maintenance costs
        through that year. The lower bar is the better deal. Where they cross is the break-even point.
      </p>
    </div>
  );
}
