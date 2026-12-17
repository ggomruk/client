'use client';

import { formatCompact, type FinancialStatement } from '../../_api/stocks.service';

export default function StatementTable({ statement }: { statement?: FinancialStatement | null }) {
  if (!statement || statement.rows.length === 0) {
    return <p className="text-sm text-zinc-500">No statement in the latest 10-K filings.</p>;
  }
  const periods = statement.periods;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-800 text-zinc-500">
            <th className="py-2 pr-4 text-left font-normal">Line item</th>
            {periods.map((p) => (
              <th key={p} className="py-2 pl-4 text-right font-normal">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {statement.rows.map((row, i) => (
            <tr key={`${row.label}-${i}`} className="border-b border-zinc-900">
              <td
                className={`py-1.5 pr-4 ${row.is_total ? 'font-medium text-zinc-100' : 'text-zinc-300'}`}
                style={{ paddingLeft: `${Math.min(row.depth, 5) * 12}px` }}
              >
                {row.label}
              </td>
              {periods.map((p) => (
                <td key={p} className="py-1.5 pl-4 text-right tabular-nums text-zinc-300">
                  {formatCompact(row.values[p])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
