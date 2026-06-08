import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createTransaction,
  listActivePapers,
  listDebtors,
  ApiError,
} from '@/api/creditorClient';
import type { Debtor, PaperWithDebtor, TransactionCurrency } from '@/types';
import { TRANSACTION_CURRENCIES } from '@/types';
import u from '@/styles/ui.module.css';

function isPaper(x: unknown): x is PaperWithDebtor {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return typeof o._id === 'string' && o.debtor != null && Array.isArray(o.transactions);
}

function isDebtor(x: unknown): x is Debtor {
  return !!x && typeof x === 'object' && typeof (x as Debtor)._id === 'string';
}

export default function Transactions() {
  const [papers, setPapers] = useState<PaperWithDebtor[]>([]);
  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    debtor_id: '',
    type: '',
    value: '',
    currency: '$' as TransactionCurrency,
    text: '',
    description: '',
    local_id: '',
  });

  const load = useCallback(async () => {
    setError(null);
    const [p, d] = await Promise.all([listActivePapers(), listDebtors()]);
    setPapers(p.filter(isPaper));
    setDebtors(d.filter(isDebtor));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const debtorOptions = useMemo(() => {
    const m = new Map<string, string>();
    for (const d of debtors) {
      const label =
        [d.firstName, d.lastName].filter(Boolean).join(' ') || d.username || d.email || d._id;
      m.set(d._id, label);
    }
    return [...m.entries()];
  }, [debtors]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const value = Number(form.value);
      if (Number.isNaN(value)) throw new Error('Value must be a number');
      const body: Record<string, unknown> = {
        debtor_id: form.debtor_id,
        type: form.type.trim(),
        value,
        currency: form.currency,
        text: form.text.trim(),
      };
      if (form.description.trim()) body.description = form.description.trim();
      if (form.local_id.trim()) body.local_id = form.local_id.trim();
      await createTransaction(body);
      setForm((f) => ({
        ...f,
        type: '',
        value: '',
        text: '',
        description: '',
        local_id: '',
      }));
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={u.page}>
      <h1 className={u.title}>Transactions</h1>
      <p className={u.subtitle}>
        Active papers with nested transactions from <code>GET /v2/creditor/api/transaction</code>.
        Register via <code>POST /v2/creditor/api/transaction</code>.
      </p>
      {error ? <p className={u.error}>{error}</p> : null}

      <div className={u.card}>
        <h2 className={u.cardTitle}>New transaction</h2>
        <form onSubmit={submit}>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>Debtor *</span>
              <select
                className={u.select}
                required
                value={form.debtor_id}
                onChange={(ev) => setForm({ ...form, debtor_id: ev.target.value })}
              >
                <option value="">Select debtor</option>
                {debtorOptions.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className={u.field}>
              <span className={u.label}>Type *</span>
              <input
                className={u.input}
                value={form.type}
                onChange={(ev) => setForm({ ...form, type: ev.target.value })}
                placeholder="e.g. payment, note"
                required
              />
            </div>
          </div>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>Value *</span>
              <input
                className={u.input}
                type="number"
                step="any"
                value={form.value}
                onChange={(ev) => setForm({ ...form, value: ev.target.value })}
                required
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Currency *</span>
              <select
                className={u.select}
                value={form.currency}
                onChange={(ev) =>
                  setForm({ ...form, currency: ev.target.value as TransactionCurrency })
                }
              >
                {TRANSACTION_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className={u.field}>
              <span className={u.label}>Local id</span>
              <input
                className={u.input}
                value={form.local_id}
                onChange={(ev) => setForm({ ...form, local_id: ev.target.value })}
                placeholder="Optional"
              />
            </div>
          </div>
          <div className={u.field}>
            <span className={u.label}>Text *</span>
            <input
              className={u.input}
              value={form.text}
              onChange={(ev) => setForm({ ...form, text: ev.target.value })}
              required
            />
          </div>
          <div className={u.field}>
            <span className={u.label}>Description</span>
            <textarea
              className={u.textarea}
              value={form.description}
              onChange={(ev) => setForm({ ...form, description: ev.target.value })}
            />
          </div>
          <button type="submit" className={u.btnPrimary} disabled={submitting || debtorOptions.length === 0}>
            {submitting ? 'Submitting…' : 'Create transaction'}
          </button>
          {debtorOptions.length === 0 ? (
            <p className={u.muted}>Add at least one debtor before creating a transaction.</p>
          ) : null}
        </form>
      </div>

      <div className={u.card}>
        <h2 className={u.cardTitle}>Active papers</h2>
        {loading ? (
          <p className={u.muted}>Loading…</p>
        ) : papers.length === 0 ? (
          <p className={u.muted}>No active papers. Creating a transaction opens a paper automatically.</p>
        ) : (
          papers.map((p) => {
            const d = p.debtor;
            const dlabel =
              [d?.firstName, d?.lastName].filter(Boolean).join(' ') ||
              d?.username ||
              d?.email ||
              'Debtor';
            return (
              <div key={p._id} className={u.paperBlock}>
                <div className={u.paperHead}>
                  <strong>{dlabel}</strong>
                  <span className={u.muted}>Paper {p._id}</span>
                </div>
                <div className={u.tableWrap}>
                  <table className={u.table}>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Value</th>
                        <th>Currency</th>
                        <th>Text</th>
                        <th>Description</th>
                        <th>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(p.transactions ?? []).length === 0 ? (
                        <tr>
                          <td colSpan={6} className={u.muted}>
                            No lines yet.
                          </td>
                        </tr>
                      ) : (
                        (p.transactions ?? []).map((t) => (
                          <tr key={t._id ?? `${t.text}-${t.createdAt}`}>
                            <td>{t.type}</td>
                            <td>{t.value}</td>
                            <td>{t.currency}</td>
                            <td>{t.text}</td>
                            <td>{t.description ?? '—'}</td>
                            <td className={u.muted}>
                              {t.createdAt ? new Date(t.createdAt).toLocaleString() : '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
