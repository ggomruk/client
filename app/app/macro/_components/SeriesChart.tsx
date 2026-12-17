'use client';

import { useEffect, useRef } from 'react';
import { ColorType, createChart, LineSeries, type UTCTimestamp } from 'lightweight-charts';

interface Props {
  points: { date: string; value: number }[];
  decimals: number;
}

const toTime = (date: string) => (Date.parse(`${date}T00:00:00Z`) / 1000) as UTCTimestamp;

export default function SeriesChart({ points, decimals }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const chart = createChart(container, {
      height: 260,
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#a1a1aa' },
      grid: { vertLines: { color: '#27272a' }, horzLines: { color: '#27272a' } },
      rightPriceScale: { borderColor: '#3f3f46' },
      timeScale: { borderColor: '#3f3f46' },
      localization: { priceFormatter: (v: number) => v.toFixed(decimals) },
    });
    const line = chart.addSeries(LineSeries, { color: '#a78bfa', lineWidth: 2 });
    line.setData(points.map((p) => ({ time: toTime(p.date), value: p.value })));
    chart.timeScale().fitContent();

    const observer = new ResizeObserver(() => chart.applyOptions({ width: container.clientWidth }));
    observer.observe(container);
    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [points, decimals]);

  return <div ref={ref} className="w-full" />;
}
