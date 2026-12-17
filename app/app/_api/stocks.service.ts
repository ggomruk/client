import axiosInstance from './axios';
import { unwrap } from './unwrap';

// Shapes returned by the stock server through the NestJS /stocks proxy.

export type Tone = 'cherry' | 'amber' | 'sage' | 'muted';

export interface Interpretation {
  headline: string;
  meaning: string;
  tone: Tone;
}

export interface Indicator {
  series_id: string;
  name: string;
  why_it_matters?: string;
  decimals: number;
  units?: string | null;
  frequency?: string | null;
  latest?: number | null;
  change?: number | null;
  change_pct?: number | null;
  as_of?: string | null;
  next_release?: string | null;
  sparkline?: { date: string; value: number }[];
  percentile?: number | null;
  level?: string | null;
  trend?: string | null;
  interpretation?: Interpretation | null;
  error?: string;
}

export interface IndicatorGroup {
  id: string;
  title: string;
  indicators: Indicator[];
}

export interface RegimeSummary {
  summary: string;
  source: 'llm' | 'rules';
  generated_at: string;
  headlines?: { headline: string; url?: string; source?: string }[];
}

export interface SeriesHistory extends Indicator {
  observations: { date: string; value: number }[];
}

export interface KpiPrint {
  label: string;
  value: number | null;
  as_of?: string | null;
}

export interface StatementRow {
  label: string;
  depth: number;
  is_total: boolean;
  values: Record<string, number | null>;
}

export interface FinancialStatement {
  name: string;
  periods: string[];
  rows: StatementRow[];
}

export interface InsiderTransaction {
  date?: string | null;
  insider: string;
  position?: string | null;
  transaction_type: string;
  shares?: number | null;
  price?: number | null;
  value?: number | null;
}

export interface CompanySnapshot {
  profile: {
    ticker: string;
    name: string;
    sic_description?: string | null;
    exchanges: string[];
    fiscal_year_end?: string | null;
    shares_outstanding?: number | null;
    website?: string | null;
    description?: string | null;
  };
  income_statement?: FinancialStatement | null;
  balance_sheet?: FinancialStatement | null;
  cash_flow?: FinancialStatement | null;
  kpis?: Record<string, KpiPrint | null> | null;
  insider_transactions: InsiderTransaction[];
}

export interface QuoteExtras {
  configured: boolean;
  error?: string;
  quote?: {
    price: number | null;
    change: number | null;
    change_pct: number | null;
    high: number | null;
    low: number | null;
    as_of?: string | null;
  } | null;
  recommendation_trends?: {
    period: string;
    strong_buy: number;
    buy: number;
    hold: number;
    sell: number;
    strong_sell: number;
  }[];
  news?: { headline: string; summary?: string; source?: string; url?: string; datetime?: string }[];
  earnings?: { next_date?: string | null } | null;
  metrics?: {
    pe_ttm?: number | null;
    roe_ttm?: number | null;
    eps_ttm?: number | null;
    operating_margin_ttm?: number | null;
  } | null;
}

export interface DailyBar {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number;
  volume: number | null;
  ema9: number | null;
  ema21: number | null;
}

export interface DailyBars {
  configured: boolean;
  symbol: string;
  high_52w?: number | null;
  low_52w?: number | null;
  bars: DailyBar[];
  error?: string;
}

export type AssessmentLabel = 'favorable' | 'neutral' | 'unfavorable';

export interface CompanyAssessment {
  ticker: string;
  name: string;
  assessment: AssessmentLabel;
  summary: string;
  disclaimer: string;
  generated_at: string;
  source: 'llm' | 'rules';
}

const get = async <T>(path: string, params?: Record<string, string>) =>
  unwrap<T>((await axiosInstance.get(`/stocks${path}`, { params })).data);

const ticker = (value: string) => encodeURIComponent(value.trim().toUpperCase());

export const stocksService = {
  indicators: () => get<{ groups: IndicatorGroup[] }>('/market/indicators'),
  regime: () => get<RegimeSummary>('/market/regime'),
  series: (id: string, start?: string) =>
    get<SeriesHistory>(`/market/series/${encodeURIComponent(id)}`, start ? { start } : undefined),
  company: (t: string) => get<CompanySnapshot>(`/company/${ticker(t)}`),
  quote: (t: string) => get<QuoteExtras>(`/market/quote/${ticker(t)}`),
  bars: (t: string) => get<DailyBars>(`/market/bars/${ticker(t)}`),
  assessment: (t: string) => get<CompanyAssessment>(`/company/${ticker(t)}/insight`),
};

// Formatting helpers shared by the macro and stocks pages.

export function formatNumber(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K`;
  return `${sign}${abs.toFixed(2)}`;
}

export function toneClass(tone?: Tone | null): string {
  switch (tone) {
    case 'cherry':
      return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
    case 'amber':
      return 'text-amber-300 border-amber-500/30 bg-amber-500/10';
    case 'sage':
      return 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10';
    default:
      return 'text-zinc-300 border-zinc-700 bg-zinc-800/50';
  }
}

export function errorMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { status?: number; data?: { detail?: string; error?: string } } };
  if (e?.response?.status === 429 && e.response.data?.error === 'quota_exceeded') {
    return 'Daily assessment limit reached. It resets at midnight UTC.';
  }
  return e?.response?.data?.detail || fallback;
}
