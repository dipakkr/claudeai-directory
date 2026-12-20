import type { CSSProperties } from "react";
import { LAST_UPDATED, PUBLIC_MODELS, formatDate, toTime, yearOf } from "./timeline-data";
import styles from "./release-chart.module.css";

const total = PUBLIC_MODELS.length;
const firstYear = yearOf(PUBLIC_MODELS[0].date);
const start = Date.UTC(firstYear, 0, 1);
const end = toTime(LAST_UPDATED);
const x = (time: number) => (time - start) / (end - start) * 100;
const y = (count: number) => (1 - count / total) * 100;
const years = Array.from({ length: yearOf(LAST_UPDATED) - firstYear + 1 }, (_, i) => firstYear + i);
const interval = Math.ceil(total / 4 / 5) * 5;
const ticks = Array.from({ length: Math.floor(total / interval) + 1 }, (_, i) => i * interval);

// A date with multiple models makes one taller step. Link to its first row in the newest-first list.
const points = PUBLIC_MODELS.flatMap((model, i) => {
  if (PUBLIC_MODELS[i + 1]?.date === model.date) return [];
  return [{ model, count: i + 1, x: x(toTime(model.date)), y: y(i + 1) }];
});
const line = `M0 100${points.map(p => `H${p.x}V${p.y}`).join("")}H100`;
const latest = points[points.length - 1];
// Keep the entire series visible, with enough space between interactive landmarks for a pointer.
const markers: typeof points = [];
for (const point of points) {
  const previous = markers.at(-1);
  if ((!previous || point.x - previous.x >= 12) && latest.x - point.x >= 12) markers.push(point);
}
markers.push(latest);

export default function ReleaseChart() {
  return (
    <figure className={styles.chart} aria-label="Cumulative public Claude model releases">
      <figcaption><strong>{total}</strong> public models</figcaption>
      <div className={styles.plot}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="release-area" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".32" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".025" />
            </linearGradient>
          </defs>
          <path d={`${line}V100Z`} fill="url(#release-area)" />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        {ticks.map(count => (
          <span key={count} className={styles.tick} style={{ top: `${y(count)}%` }} aria-hidden="true">{count}</span>
        ))}
        {years.map(year => {
          const left = x(Date.UTC(year, 0, 1));
          const right = x(Math.min(end, Date.UTC(year + 1, 0, 1)));
          return <span key={year} className={styles.year} style={{ left: `${left}%`, width: `${right - left}%` }}>{year}</span>;
        })}
        {markers.map(({ model, x, y, count }) => (
          <a key={model.id} href={`#${model.id}`} className={styles.marker}
            style={{ "--x": `${x}%`, top: `${y}%` } as CSSProperties}
            data-below={y < 50} aria-label={`${model.title}, ${formatDate(model.date)}, ${count} public models so far`}>
            <span className={styles.tooltip} aria-hidden="true">
              {model.title}
              <time dateTime={model.date}>{formatDate(model.date)}</time>
            </span>
          </a>
        ))}
      </div>
    </figure>
  );
}
