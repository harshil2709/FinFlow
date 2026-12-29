import { useSyncExternalStore } from 'react';
import {
  ArcElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale,
  LineElement, PointElement, Title, Tooltip,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

// Canvas cannot read CSS variables, so resolve them at render time
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Re-render the charts when the theme class on <html> changes
const subscribe = (onChange) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
};
const useThemeClass = () => useSyncExternalStore(subscribe, () => document.documentElement.className);

export function TrendChart({ data }) {
  useThemeClass();
  const axis = { grid: { color: token('--border') }, border: { display: false }, ticks: { color: token('--muted-foreground') } };
  return (
    <Line
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false } },
        scales: { x: { ...axis, grid: { display: false } }, y: axis },
      }}
    />
  );
}

export function CategoryChart({ data }) {
  useThemeClass();
  const card = token('--card');
  return (
    <Doughnut
      data={{ ...data, datasets: data.datasets.map((d) => ({ ...d, borderColor: card, borderWidth: 2 })) }}
      options={{ responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { display: false } } }}
    />
  );
}
