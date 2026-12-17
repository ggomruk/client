'use client';

import { useState, type FormEvent } from 'react';
import { ExternalLink, LineChart, Search } from 'lucide-react';
import { Input } from '../_components/ui/input';
import {
  errorMessage,
  formatCompact,
  formatNumber,
  stocksService,
  type CompanySnapshot,
  type DailyBars,
  type QuoteExtras,
} from '../_api/stocks.service';
import AssessmentPanel from './_components/AssessmentPanel';
import PriceChart from './_components/PriceChart';
import StatementTable from './_components/StatementTable';

const TICKER_RE = /^[A-Za-z0-9][A-Za-z0-9.\-]{0,11}$/;

const STATEMENTS = [
  { key: 'income_statement', label: 'Income' },
  { key: 'balance_sheet', label: 'Balance sheet' },
  { key: 'cash_flow', label: 'Cash flow' },
] as const;

const KPIS: { key: string; label: string; format: 'compact' | 'eps' | 'pct' }[] = [
  { key: 'revenue', label: 'Revenue', format: 'compact' },
  { key: 'operating_income', label: 'Operating income', format: 'compact' },
  { key: 'net_income', label: 'Net income', format: 'compact' },
  { key: 'operating_cash_flow', label: 'Operating cash flow', format: 'compact' },
  { key: 'eps_diluted', label: 'Diluted EPS', format: 'eps' },
  { key: 'roe', label: 'ROE', format: 'pct' },
];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
      <h2 className="text-sm font-medium text-zinc-300">{title}</h2>
      {children}
    </section>
  );
}

export default function StocksPage() {
  const [query, setQuery] = useState('');
  const [ticker, setTicker] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [company, setCompany] = useState<CompanySnapshot | null>(null);
  const [quote, setQuote] = useState<QuoteExtras | null>(null);
  const [bars, setBars] = useState<DailyBars | null>(null);
  const [statement, setStatement] = useState<(typeof STATEMENTS)[number]['key']>('income_statement');

  const lookup = async (e?: FormEvent) => {
    e?.preventDefault();
    const t = query.trim().toUpperCase();
    if (!TICKER_RE.test(t)) {
      setError('Enter a US ticker such as AAPL or BRK.B.');
      return;
    }
    setLoading(true);
    setError(null);
    setCompany(null);
    setQuote(null);
    setBars(null);
    setTicker(t);
    const [c, q, b] = await Promise.allSettled([
      stocksService.company(t),
      stocksService.quote(t),
      stocksService.bars(t),
    ]);
    if (c.status === 'fulfilled') setCompany(c.value);
    else setError(errorMessage(c.reason, `Could not load ${t}.`));
    if (q.status === 'fulfilled') setQuote(q.value);
    if (b.status === 'fulfilled') setBars(b.value);
    setLoading(false);
  };

  const live = quote?.configured ? quote : null;
  const price = live?.quote?.price ?? null;
  const changePct = live?.quote?.change_pct ?? null;
  const trend = live?.recommendation_trends?.[0];

  return (
    <div className="w-full h-full min-h-screen bg-[#09090b] text-zinc-100 p-6 space-y-6 py-8 px-12 lg:px-16 xl:px-20 relative">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-violet-600 to-cyan-500">
          <LineChart size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Stocks</h1>
          <p className="text-sm text-zinc-400">US companies: SEC filings, price, news and analyst views</p>
        </div>
      </div>

      <form onSubmit={lookup} className="flex max-w-xl items-end gap-2">
        <div className="flex-1">
          <Input
            value={query}
            onChange={setQuery}
            placeholder="Ticker, e.g. AAPL"
            leftIcon={<Search size={16} />}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-[48px] rounded-lg bg-violet-600 px-4 text-sm text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Look up'}
        </button>
      </form>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      {company && ticker && (
        <>
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {company.profile.name}{' '}
                  <span className="text-zinc-500">{company.profile.ticker}</span>
                </h2>
                <p className="text-sm text-zinc-400">
                  {[company.profile.sic_description, company.profile.exchanges.join(', ')]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {company.profile.website && (
                  <a
                    href={company.profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-violet-300 hover:underline"
                  >
                    {company.profile.website} <ExternalLink size={12} />
                  </a>
                )}
              </div>
              <div className="text-right">
                <p className="text-3xl font-semibold tabular-nums">{price !== null ? `$${formatNumber(price)}` : '—'}</p>
                {changePct !== null && (
                  <p className={`text-sm ${changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {changePct >= 0 ? '+' : ''}
                    {formatNumber(changePct)}% today
                  </p>
                )}
                <p className="text-xs text-zinc-500">
                  P/E (TTM) {formatNumber(live?.metrics?.pe_ttm ?? null, 1)}
                  {live?.earnings?.next_date ? ` · Next earnings ${live.earnings.next_date}` : ''}
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {KPIS.map(({ key, label, format }) => {
                const item = company.kpis?.[key];
                const value = item?.value ?? null;
                const shown =
                  format === 'compact'
                    ? formatCompact(value)
                    : format === 'eps'
                      ? formatNumber(value)
                      : value !== null
                        ? `${formatNumber(value, 1)}%`
                        : '—';
                return (
                  <div key={key} className="rounded-lg border border-zinc-800 p-3">
                    <p className="text-[11px] text-zinc-500">{label}</p>
                    <p className="mt-1 text-base font-medium tabular-nums">{shown}</p>
                    <p className="text-[11px] text-zinc-600">{item?.as_of ?? ''}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <Card title="Price, last 12 months">
            {bars && bars.bars.length > 0 ? (
              <>
                <PriceChart data={bars} />
                <p className="text-[11px] text-zinc-500">
                  Daily candles with EMA 9 (violet) and EMA 21 (cyan). 52-week range $
                  {formatNumber(bars.low_52w ?? null)} – ${formatNumber(bars.high_52w ?? null)}.
                </p>
              </>
            ) : (
              <p className="text-sm text-zinc-500">
                {bars && !bars.configured ? 'Price bars are not configured on the server.' : 'No price data.'}
              </p>
            )}
          </Card>

          <AssessmentPanel key={ticker} ticker={ticker} />

          <Card title="Financial statements (annual, 10-K)">
            <div className="flex gap-1">
              {STATEMENTS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStatement(s.key)}
                  className={`rounded-md px-2.5 py-1 text-xs ${
                    statement === s.key ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <StatementTable statement={company[statement]} />
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Analyst recommendations">
              {trend ? (
                <div className="space-y-2">
                  {(
                    [
                      ['Strong buy', trend.strong_buy, 'bg-emerald-500'],
                      ['Buy', trend.buy, 'bg-emerald-400/70'],
                      ['Hold', trend.hold, 'bg-zinc-500'],
                      ['Sell', trend.sell, 'bg-rose-400/70'],
                      ['Strong sell', trend.strong_sell, 'bg-rose-500'],
                    ] as const
                  ).map(([label, count, color]) => {
                    const total =
                      trend.strong_buy + trend.buy + trend.hold + trend.sell + trend.strong_sell || 1;
                    return (
                      <div key={label} className="flex items-center gap-3 text-xs">
                        <span className="w-20 text-zinc-400">{label}</span>
                        <div className="h-2 flex-1 rounded-full bg-zinc-800">
                          <div className={`h-2 rounded-full ${color}`} style={{ width: `${(count / total) * 100}%` }} />
                        </div>
                        <span className="w-6 text-right tabular-nums text-zinc-300">{count}</span>
                      </div>
                    );
                  })}
                  <p className="text-[11px] text-zinc-500">Period {trend.period}, from Finnhub</p>
                </div>
              ) : (
                <p className="text-sm text-zinc-500">No analyst data.</p>
              )}
            </Card>

            <Card title="Recent news">
              {live?.news?.length ? (
                <ul className="space-y-3">
                  {live.news.slice(0, 6).map((n, i) => (
                    <li key={`${n.url}-${i}`}>
                      <a
                        href={n.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-zinc-200 hover:text-violet-300"
                      >
                        {n.headline}
                      </a>
                      <p className="text-[11px] text-zinc-500">
                        {[n.source, n.datetime?.slice(0, 10)].filter(Boolean).join(' · ')}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-zinc-500">No recent news.</p>
              )}
            </Card>
          </div>

          <Card title="Insider trades (Form 4)">
            {company.insider_transactions.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="py-2 pr-4 text-left font-normal">Date</th>
                      <th className="py-2 pr-4 text-left font-normal">Insider</th>
                      <th className="py-2 pr-4 text-left font-normal">Type</th>
                      <th className="py-2 pl-4 text-right font-normal">Shares</th>
                      <th className="py-2 pl-4 text-right font-normal">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {company.insider_transactions.slice(0, 15).map((t, i) => (
                      <tr key={i} className="border-b border-zinc-900 text-zinc-300">
                        <td className="py-1.5 pr-4">{t.date ?? '—'}</td>
                        <td className="py-1.5 pr-4">
                          {t.insider}
                          {t.position && <span className="text-zinc-500"> · {t.position}</span>}
                        </td>
                        <td className="py-1.5 pr-4">{t.transaction_type}</td>
                        <td className="py-1.5 pl-4 text-right tabular-nums">{formatCompact(t.shares)}</td>
                        <td className="py-1.5 pl-4 text-right tabular-nums">{formatCompact(t.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-zinc-500">No recent insider trades.</p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
