import { useEffect, useMemo, useState } from 'react';
import { listActivePapers, listDebtors, ApiError } from '@/api/creditorClient';
import type { Debtor, PaperWithDebtor, TransactionRow } from '@/types';
import u from '@/styles/ui.module.css';

function isPaper(x: unknown): x is PaperWithDebtor {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return typeof o._id === 'string' && o.debtor != null && Array.isArray(o.transactions);
}

export default function Dashboard() {
  const [papers, setPapers] = useState<PaperWithDebtor[]>([]);
  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError(null);
      setLoading(true);
      try {
        const [rawPapers, rawDebtors] = await Promise.all([listActivePapers(), listDebtors()]);
        if (cancelled) return;
        setPapers(rawPapers.filter(isPaper));
        setDebtors(
          rawDebtors.filter(
            (d): d is Debtor => !!d && typeof d === 'object' && typeof (d as Debtor)._id === 'string',
          ),
        );
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Failed to load dashboard');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const txCount = useMemo(
    () => papers.reduce((n, p) => n + (p.transactions?.length ?? 0), 0),
    [papers],
  );

  const recent = useMemo(() => {
    const rows: (TransactionRow & { debtorLabel: string })[] = [];
    for (const p of papers) {
      const label =
        [p.debtor?.firstName, p.debtor?.lastName].filter(Boolean).join(' ') ||
        p.debtor?.username ||
        p.debtor?.email ||
        'Debtor';
      for (const t of p.transactions ?? []) {
        rows.push({ ...t, debtorLabel: label });
      }
    }
    rows.sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
    return rows.slice(0, 8);
  }, [papers]);

  return (
    <div className={u.page}>
      <h1 className={u.title}>Dashboard</h1>
      <p className={u.subtitle}>Summary from your active papers and debtors (v2 creditor API).</p>
      {error ? <p className={u.error}>{error}</p> : null}
      {loading ? <p className={u.muted}>Loading…</p> : null}

      {!loading && !error ? (
        <>
          <div className={u.stats}>
            <div className={u.stat}>
              <div className={u.statValue}>{papers.length}</div>
              <div className={u.statLabel}>Active papers</div>
            </div>
            <div className={u.stat}>
              <div className={u.statValue}>{txCount}</div>
              <div className={u.statLabel}>Transactions</div>
            </div>
            <div className={u.stat}>
              <div className={u.statValue}>{debtors.length}</div>
              <div className={u.statLabel}>Debtors listed</div>
            </div>
          </div>

          <div className={u.card}>
            <h2 className={u.cardTitle}>Recent transactions</h2>
            {recent.length === 0 ? (
              <p className={u.muted}>No transactions yet. Open Transactions to register one.</p>
            ) : (
              <div className={u.tableWrap}>
                <table className={u.table}>
                  <thead>
                    <tr>
                      <th>Debtor</th>
                      <th>Type</th>
                      <th>Value</th>
                      <th>Currency</th>
                      <th>Text</th>
                      <th>When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((t) => (
                      <tr key={t._id ?? `${t.debtorLabel}-${t.createdAt}-${t.text}`}>
                        <td>{t.debtorLabel}</td>
                        <td>{t.type ?? '—'}</td>
                        <td>{t.value ?? '—'}</td>
                        <td>{t.currency ?? '—'}</td>
                        <td>{t.text ?? '—'}</td>
                        <td className={u.muted}>
                          {t.createdAt ? new Date(t.createdAt).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
