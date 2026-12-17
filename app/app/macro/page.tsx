'use client';

import { useEffect, useMemo, useState } from 'react';
import { Globe, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  errorMessage,
  stocksService,
  type Indicator,
  type IndicatorGroup,
  type RegimeSummary,
  type SeriesHistory,
} from '../_api/stocks.service';
import IndicatorCard from './_components/IndicatorCard';
import SeriesChart from './_components/SeriesChart';

const LOOKBACKS = [
  { label: '1Y', years: 1 },
  { label: '5Y', years: 5 },
  { label: '10Y', years: 10 },
];

const startFor = (years: number) => {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString().slice(0, 10);
};

const SHOW_REGIME = false;

export default function MacroPage() {
  const [groups, setGroups] = useState<IndicatorGroup[]>([]);
  const [regime, setRegime] = useState<RegimeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Indicator | null>(null);
  const [years, setYears] = useState(5);
  const [series, setSeries] = useState<{ key: string; data: SeriesHistory } | null>(null);

  const fetchAll = async () => {
    const [indicators, summary] = await Promise.allSettled([
      stocksService.indicators(),
      stocksService.regime(),
    ]);
    if (indicators.status === 'fulfilled') setGroups(indicators.value.groups);
    else toast.error(errorMessage(indicators.reason, 'Could not load indicators'));
    if (summary.status === 'fulfilled') setRegime(summary.value);
    setLoading(false);
  };

  const refresh = () => {
    setLoading(true);
    fetchAll();
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const seriesKey = selected ? `${selected.series_id}:${years}` : null;

  useEffect(() => {
    if (!selected || !seriesKey) return;
    let cancelled = false;
    stocksService
      .series(selected.series_id, startFor(years))
      .then((data) => !cancelled && setSeries({ key: seriesKey, data }))
      .catch((e) => !cancelled && toast.error(errorMessage(e, 'Could not load series')));
    return () => {
      cancelled = true;
    };
  }, [selected, years, seriesKey]);

  const total = useMemo(() => groups.reduce((n, g) => n + g.indicators.length, 0), [groups]);

  return (
    <div className="w-full h-full min-h-screen bg-[#09090b] text-zinc-100 p-6 space-y-6 py-8 px-12 lg:px-16 xl:px-20 relative">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-violet-600 to-cyan-500">
            <Globe size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Macro</h1>
            <p className="text-sm text-zinc-400">
              {total ? `${total} US indicators from FRED` : 'US economic indicators from FRED'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 hover:border-zinc-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Current regime hidden for now (rule-based text only until an
          Anthropic key is set). Set SHOW_REGIME to true to bring it back. */}
      {SHOW_REGIME && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-300">Current regime</h2>
            {regime && (
              <span className="text-[11px] text-zinc-500">
                {regime.source === 'llm' ? 'Written by Claude' : 'Rule-based summary'}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-6 text-zinc-200">
            {regime?.summary ?? (loading ? 'Loading…' : 'Regime summary is unavailable.')}
          </p>
        </section>
      )}

      {selected && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-medium">{selected.name}</h2>
              {selected.why_it_matters && (
                <p className="text-xs text-zinc-400 max-w-3xl">{selected.why_it_matters}</p>
              )}
            </div>
            <div className="flex gap-1">
              {LOOKBACKS.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  onClick={() => setYears(l.years)}
                  className={`rounded-md px-2.5 py-1 text-xs ${
                    years === l.years ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          {!series || series.key !== seriesKey ? (
            <div className="flex h-[260px] items-center justify-center text-sm text-zinc-500">Loading…</div>
          ) : (
            <SeriesChart points={series.data.observations} decimals={selected.decimals} />
          )}
          {selected.interpretation?.meaning && (
            <p className="text-xs text-zinc-400">{selected.interpretation.meaning}</p>
          )}
        </section>
      )}

      {groups.map((group) => (
        <section key={group.id} className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">{group.title}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {group.indicators.map((indicator) => (
              <IndicatorCard
                key={indicator.series_id}
                indicator={indicator}
                selected={selected?.series_id === indicator.series_id}
                onSelect={() => {
                  setSelected(indicator);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
