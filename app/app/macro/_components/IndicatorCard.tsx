'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatNumber, toneClass, type Indicator } from '../../_api/stocks.service';

interface Props {
  indicator: Indicator;
  selected: boolean;
  onSelect: () => void;
}

const LEVEL_LABEL: Record<string, string> = {
  very_low: 'Very low',
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  very_high: 'Very high',
};

/** 1 -> "1st", 2 -> "2nd", 11 -> "11th", 71 -> "71st". */
export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  const suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

export default function IndicatorCard({ indicator, selected, onSelect }: Props) {
  if (indicator.error) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <p className="text-sm font-medium text-zinc-200">{indicator.name}</p>
        <p className="mt-2 text-xs text-zinc-500">Data unavailable</p>
      </div>
    );
  }

  const change = indicator.change ?? null;
  const tone = indicator.interpretation?.tone;
  const percentile = indicator.percentile ?? null;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left rounded-xl border p-4 transition-colors ${
        selected
          ? 'border-violet-500/60 bg-violet-500/10'
          : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-zinc-200">{indicator.name}</p>
        {indicator.level && (
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] ${toneClass(tone)}`}>
            {LEVEL_LABEL[indicator.level] ?? indicator.level}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-zinc-100">
          {formatNumber(indicator.latest, indicator.decimals)}
        </span>
        {change !== null && (
          <span className={`flex items-center text-xs ${change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {formatNumber(Math.abs(change), indicator.decimals)}
          </span>
        )}
      </div>
      {percentile !== null && (
        <div className="mt-3">
          <div className="h-1.5 w-full rounded-full bg-zinc-800">
            <div
              className="h-1.5 rounded-full bg-violet-500"
              style={{ width: `${Math.min(100, Math.max(0, percentile))}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-zinc-500">
            {ordinal(Math.round(percentile))} percentile of its history
          </p>
        </div>
      )}
      {indicator.interpretation?.headline && (
        <p className="mt-3 text-xs text-zinc-400">{indicator.interpretation.headline}</p>
      )}
      <p className="mt-2 text-[11px] text-zinc-600">As of {indicator.as_of ?? '—'}</p>
    </button>
  );
}
