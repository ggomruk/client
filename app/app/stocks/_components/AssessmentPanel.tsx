'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  errorMessage,
  stocksService,
  type AssessmentLabel,
  type CompanyAssessment,
} from '../../_api/stocks.service';

const LABEL: Record<AssessmentLabel, { text: string; className: string }> = {
  favorable: { text: 'Favorable', className: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
  neutral: { text: 'Neutral', className: 'text-zinc-300 border-zinc-600 bg-zinc-800/60' },
  unfavorable: { text: 'Unfavorable', className: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
};

export default function AssessmentPanel({ ticker }: { ticker: string }) {
  const [result, setResult] = useState<CompanyAssessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await stocksService.assessment(ticker));
    } catch (e) {
      setError(errorMessage(e, 'Could not generate the assessment.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-zinc-300">AI assessment</h2>
        {!result && (
          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-1.5 text-sm text-white hover:bg-violet-500 disabled:opacity-50"
          >
            <Sparkles size={14} />
            {loading ? 'Generating…' : 'Generate'}
          </button>
        )}
      </div>
      {!result && !error && (
        <p className="text-xs text-zinc-500">
          Reads the 10-K numbers, current price and macro regime. Counts toward your daily limit
          unless a recent one is cached.
        </p>
      )}
      {error && <p className="text-sm text-rose-400">{error}</p>}
      {result && (
        <>
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-xs ${LABEL[result.assessment].className}`}>
              {LABEL[result.assessment].text}
            </span>
            <span className="text-[11px] text-zinc-500">
              {result.source === 'llm' ? 'Written by Claude' : 'Rule-based'} ·{' '}
              {new Date(result.generated_at).toLocaleString()}
            </span>
          </div>
          <div className="space-y-2 text-sm leading-6 text-zinc-200 whitespace-pre-line">{result.summary}</div>
          <p className="text-[11px] text-zinc-500">{result.disclaimer}</p>
        </>
      )}
    </section>
  );
}
