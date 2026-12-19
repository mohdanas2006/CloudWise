'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Database,
  ExternalLink,
  Trash2,
  GitCompare,
  AlertTriangle,
  BookmarkCheck,
} from 'lucide-react';
import SaveScenarioButton from '@/components/SaveScenarioButton';
import { PERSONAL_VARIANT } from '@/config/personalVariant';
import { formatCurrency } from '@/lib/format';

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dbMissing, setDbMissing] = useState(false);

  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);

  async function loadScenarios() {
    setLoading(true);
    setError('');
    setDbMissing(false);
    try {
      const res = await fetch('/api/scenarios');
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 503 || data.code === 'DATABASE_NOT_CONFIGURED') {
          setDbMissing(true);
        }
        setError(data.error || 'Failed to load scenarios.');
        return;
      }
      setScenarios(data.scenarios || []);
      if (data.scenarios?.length >= 2) {
        setLeftId((prev) => prev || data.scenarios[0].id);
        setRightId((prev) => prev || data.scenarios[1].id);
      } else if (data.scenarios?.length === 1) {
        setLeftId((prev) => prev || data.scenarios[0].id);
      }
    } catch {
      setError('Network error while loading saved scenarios.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadScenarios();
  }, []);

  async function handleDelete(id) {
    setError('');
    try {
      const res = await fetch(`/api/scenarios/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Failed to delete scenario from PostgreSQL.');
        return;
      }
      setScenarios((prev) => prev.filter((s) => s.id !== id));
      if (leftId === id) setLeftId('');
      if (rightId === id) setRightId('');
      setComparison(null);
    } catch {
      setError('Network error while deleting scenario.');
    }
  }

  async function handleCompare() {
    if (!leftId || !rightId || leftId === rightId) return;
    setComparing(true);
    setError('');
    try {
      const res = await fetch(`/api/scenarios/compare?left=${encodeURIComponent(leftId)}&right=${encodeURIComponent(rightId)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to compare scenarios.');
        return;
      }
      setComparison(data);
    } catch {
      setError('Network error while comparing scenarios.');
    } finally {
      setComparing(false);
    }
  }

  const chartData = comparison
    ? comparison.optionComparison.map((o) => ({
        name: o.category,
        leftCost: o.left?.totalMonthlyCost || 0,
        rightCost: o.right?.totalMonthlyCost || 0,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Saved Cloud Scenarios</h2>
          <p className="text-xs text-slate-400">
            Persisted in PostgreSQL (Neon / Supabase free tier) with shareable <code className="font-mono text-blue-300">/scenario/[id]</code> URLs
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadScenarios}
            className="rounded-xl border border-slate-700/70 bg-navy-850 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-navy-800"
          >
            Refresh List
          </button>
          <SaveScenarioButton
            workload={PERSONAL_VARIANT.defaultWorkload}
            label="Save New Scenario"
            onSaved={() => loadScenarios()}
          />
        </div>
      </div>

      {dbMissing && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 text-sm text-amber-100">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h3 className="font-semibold text-amber-200">PostgreSQL Database Not Configured Yet</h3>
              <p className="mt-1 text-xs leading-relaxed text-amber-100/85">
                CloudWise uses real PostgreSQL persistence (no fake in-memory storage). To enable
                saving, sharing (<code className="font-mono">/scenario/[id]</code>), and comparing
                saved scenarios:
              </p>
              <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-amber-100/90">
                <li>Create a free database on <strong>Neon</strong> or <strong>Supabase</strong> (no credit card required).</li>
                <li>Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env.local</code> and set <code className="font-mono">DATABASE_URL</code>.</li>
                <li>Restart the dev server (or add <code className="font-mono">DATABASE_URL</code> in Vercel Environment Variables).</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {!dbMissing && error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Saved Scenarios List */}
      {loading ? (
        <div className="glass-card flex min-h-[160px] items-center justify-center rounded-2xl text-sm text-slate-400">
          Loading saved scenarios...
        </div>
      ) : !dbMissing && scenarios.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-10 text-center">
          <BookmarkCheck className="h-9 w-9 text-slate-500" />
          <p className="mt-3 text-sm font-semibold text-white">No scenarios saved yet</p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            Save any workload from the Cost Calculator, Auto Scaling Simulator, or Comparison page to generate a shareable link.
          </p>
        </div>
      ) : !dbMissing && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {scenarios.map((s) => (
            <div key={s.id} className="glass-card flex flex-col justify-between rounded-2xl p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">{s.name}</h3>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Delete scenario"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {s.description && <p className="mt-1 text-xs text-slate-400 line-clamp-2">{s.description}</p>}
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-navy-950/70 p-2">
                    <p className="text-slate-500">Cheapest</p>
                    <p className="font-mono font-semibold text-emerald-300">
                      {formatCurrency(s.estimate?.summary?.cheapestMonthlyCost || 0, '₹', 'INR')}
                    </p>
                  </div>
                  <div className="rounded-lg bg-navy-950/70 p-2">
                    <p className="text-slate-500">Peak Traffic</p>
                    <p className="font-mono font-semibold text-blue-300">
                      {s.estimate?.summary?.peakRps || 0} req/s
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px]">
                <span className="text-slate-500">
                  {new Date(s.createdAt).toLocaleDateString('en-IN')} · Roll #{PERSONAL_VARIANT.student.rollNumber} ({s.variantId})
                </span>
                <Link
                  href={s.shareUrl}
                  className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300"
                >
                  Open Share Page <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Side-by-Side Scenario Comparison */}
      {scenarios.length >= 2 && (
        <div className="glass-card space-y-5 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                <GitCompare className="h-5 w-5 text-blue-400" />
                Compare Two Saved Scenarios Side-by-Side
              </h3>
              <p className="text-xs text-slate-400">Select any two persisted scenarios from PostgreSQL</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <label className="mb-1 block text-xs font-semibold text-slate-300">Scenario A</label>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="w-full rounded-xl border border-slate-700/70 bg-navy-950/90 px-3 py-2.5 text-sm text-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-5">
              <label className="mb-1 block text-xs font-semibold text-slate-300">Scenario B</label>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="w-full rounded-xl border border-slate-700/70 bg-navy-950/90 px-3 py-2.5 text-sm text-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="button"
                disabled={comparing || !leftId || !rightId || leftId === rightId}
                onClick={handleCompare}
                className="w-full rounded-xl bg-cloud-gradient px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {comparing ? 'Loading...' : 'Compare'}
              </button>
            </div>
          </div>

          {comparison && (
            <div className="space-y-5 pt-2">
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                    <Tooltip contentStyle={{ backgroundColor: '#0b132b', border: '1px solid #334155', borderRadius: 12, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="leftCost" name={`A: ${comparison.left.name}`} fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="rightCost" name={`B: ${comparison.right.name}`} fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-700/60 text-slate-400">
                      <th className="py-2 pr-4 font-semibold">Option</th>
                      <th className="py-2 pr-4 font-semibold">{comparison.left.name}</th>
                      <th className="py-2 pr-4 font-semibold">{comparison.right.name}</th>
                      <th className="py-2 font-semibold">Delta (B − A)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {comparison.optionComparison.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 pr-4 font-semibold text-white">{row.category}</td>
                        <td className="py-2.5 pr-4 font-mono text-blue-300">{formatCurrency(row.left?.totalMonthlyCost || 0, '₹', 'INR')}</td>
                        <td className="py-2.5 pr-4 font-mono text-violet-300">{formatCurrency(row.right?.totalMonthlyCost || 0, '₹', 'INR')}</td>
                        <td className={`py-2.5 font-mono font-semibold ${row.monthlyCostDeltaRightMinusLeft < 0 ? 'text-emerald-300' : row.monthlyCostDeltaRightMinusLeft > 0 ? 'text-rose-300' : 'text-slate-400'}`}>
                          {row.monthlyCostDeltaRightMinusLeft > 0 ? '+' : ''}
                          {formatCurrency(row.monthlyCostDeltaRightMinusLeft, '₹', 'INR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
