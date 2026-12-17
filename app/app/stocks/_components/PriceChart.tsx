'use client';

import { useEffect, useRef } from 'react';
import {
  CandlestickSeries,
  ColorType,
  createChart,
  LineSeries,
  LineStyle,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { DailyBars } from '../../_api/stocks.service';

const toTime = (date: string) => (Date.parse(`${date}T00:00:00Z`) / 1000) as UTCTimestamp;

export default function PriceChart({ data }: { data: DailyBars }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container || data.bars.length === 0) return;
    const chart = createChart(container, {
      height: 340,
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#a1a1aa' },
      grid: { vertLines: { color: '#27272a' }, horzLines: { color: '#27272a' } },
      rightPriceScale: { borderColor: '#3f3f46' },
      timeScale: { borderColor: '#3f3f46' },
    });

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#f43f5e',
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e',
      borderVisible: false,
    });
    candles.setData(
      data.bars
        .filter((b) => b.open !== null && b.high !== null && b.low !== null)
        .map((b) => ({ time: toTime(b.date), open: b.open!, high: b.high!, low: b.low!, close: b.close })),
    );

    const ema = (key: 'ema9' | 'ema21', color: string) => {
      const line = chart.addSeries(LineSeries, {
        color,
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      line.setData(
        data.bars
          .filter((b) => b[key] !== null)
          .map((b) => ({ time: toTime(b.date), value: b[key]! })),
      );
    };
    ema('ema9', '#a78bfa');
    ema('ema21', '#22d3ee');

    if (data.high_52w != null) {
      candles.createPriceLine({
        price: data.high_52w,
        color: '#71717a',
        lineStyle: LineStyle.Dashed,
        lineWidth: 1,
        title: '52w high',
      });
    }
    if (data.low_52w != null) {
      candles.createPriceLine({
        price: data.low_52w,
        color: '#71717a',
        lineStyle: LineStyle.Dashed,
        lineWidth: 1,
        title: '52w low',
      });
    }
    chart.timeScale().fitContent();

    const observer = new ResizeObserver(() => chart.applyOptions({ width: container.clientWidth }));
    observer.observe(container);
    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [data]);

  return <div ref={ref} className="w-full" />;
}
