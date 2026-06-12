// Single shared Chart.js entry point.
//
// Importing from 'chart.js/auto' pulls in every controller, element, and scale
// (line, pie, doughnut, radar, scatter, polar-area, bubble…) — ~200 KB of code
// the calculators never use. We only ever draw a bar chart, so we register the
// minimal set here, once, and re-export the configured Chart class.
//
// Because ES module evaluation is memoized, this registration runs a single
// time per page regardless of how many calculators import it — the library is
// loaded once and reused everywhere.
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export { Chart };
