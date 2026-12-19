'use client';

import { useEffect, useState } from 'react';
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
import { Award, TrendingDown, AlertTriangle, GitCompare } from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import SaveScenarioButton from '@/components/SaveScenarioButton';
import { NumberField, SelectField } from '@/components/InputForm';
import { PERSONAL_VARIANT } from '@/config/personalVariant';
import { RATE_CARD } from '@/config/rateCard';
import { formatCurrency } from '@/lib/format';

function StackedTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const total = payload.reduce((acc, p) => acc + Number(p.value || 0), 0);
  return (
    <div className="rounded-xl border border-slate-700/70 bg-[#0b132b]/95 p-3 text-xs shadow-xl backdrop-blur-md">
      <p className="mb-1.5 font-semibold text-white">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-mono text-slate-100 tabular-nums">
            {formatCurrency(entry.value, '₹', 'INR')}
          </span>
        </div>
      ))}
      <div className="mt-1.5 flex items-center justify-between border-t border-slate-700/60 pt-1.5 font-semibold text-cyan-300">
        <span>Total Monthly</span>
        <span className="font-mono tabular-nums">{formatCurrency(total, '₹', 'INR')}</span>
      </div>
    </div>
  );
}

export default function ComparisonPage() {
  const [form, setForm] = useState({
    ...PERSONAL_VARIANT.defaultWorkload,
    hourlyRps: [...PERSONAL_VARIANT.defaultWorkload.hourlyRps],
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || 'Failed to load 5-option comparison.');
          return;
        }
        setData(json);
      } catch {
        setError('Network error while calling POST /api/estimate.');
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [form]);

  const chartRows = data
    ? data.options.map((opt) => ({
        name: opt.category,
        Compute: opt.computeCost,
        'Storage (₹2/GB)': opt.storageCost,
        'Transfer (₹5/GB)': opt.dataTransferCost,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Inline Workload Controls */}
      <div className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Adjust Workload Inputs</h2>
            <p className="text-xs text-slate-400">
              Compares all 5 official ABES options with Compute, Storage, and Data Transfer separated
            </p>
          </div>
          <SaveScenarioButton workload={form} label="Save as Scenario" />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField
            name="instanceType"
            label="IaaS Tier"
            value={form.instanceType}
            onChange={update('instanceType')}
            options={Object.values(RATE_CARD.iaasTiers).map((t) => ({
              value: t.id,
              label: `${t.name} (₹${t.hourlyRate}/hr, ${t.capacityRps} req/s)`,
            }))}
          />
          <NumberField name="users" label="SaaS Users" value={form.users} onChange={update('users')} min={0} max={1000000} unit="users" />
          <NumberField name="storageGB" label="Storage" value={form.storageGB} onChange={update('storageGB')} min={0} max={1000000} unit="GB" />
          <NumberField name="dataTransferGB" label="Data Transfer Out" value={form.dataTransferGB} onChange={update('dataTransferGB')} min={0} max={10000000} unit="GB" />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardCard
              title="Lowest Monthly Cost"
              value={formatCurrency(data.summary.cheapestMonthlyCost, '₹', 'INR')}
              subtitle={data.summary.cheapestOptionName}
              badge={loading ? 'Updating...' : 'Cheapest Overall'}
              icon={TrendingDown}
              accent="emerald"
            />
            <DashboardCard
              title="Recommended (Zero Breach)"
              value={formatCurrency(data.summary.recommendedMonthlyCost, '₹', 'INR')}
              subtitle={data.summary.recommendedOptionName}
              badge={`Peak ${data.summary.peakRps} req/s`}
              icon={Award}
              accent="blue"
            />
            <DashboardCard
              title="Max Monthly Savings"
              value={formatCurrency(data.summary.maxMonthlySavings, '₹', 'INR')}
              subtitle="Highest vs cheapest among all 5 options"
              badge="5 models benchmarked"
              icon={GitCompare}
              accent="violet"
            />
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-base font-semibold text-white">
              Monthly Cost Breakdown Across All 5 Options
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Stacked view isolating Compute, Storage (₹2/GB-month), and Data Transfer Out (₹5/GB)
            </p>
            <div style={{ width: '100%', height: 340 }}>
              <ResponsiveContainer>
                <BarChart data={chartRows} margin={{ top: 10, right: 16, left: 4, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                  <Tooltip content={<StackedTooltip />} cursor={{ fill: 'rgba(59,130,246,0.06)' }} />
                  <Legend wrapperStyle={{ fontSize: 12, color: '#cbd5e1' }} />
                  <Bar dataKey="Compute" stackId="a" fill="#3B82F6" maxBarSize={64} />
                  <Bar dataKey="Storage (₹2/GB)" stackId="a" fill="#8B5CF6" maxBarSize={64} />
                  <Bar dataKey="Transfer (₹5/GB)" stackId="a" fill="#22D3EE" radius={[8, 8, 0, 0]} maxBarSize={64} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-3 text-base font-semibold text-white">Detailed 5-Option Matrix</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-700/60 text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Option</th>
                    <th className="py-2.5 pr-4 font-semibold">Compute</th>
                    <th className="py-2.5 pr-4 font-semibold">Storage (₹2/GB)</th>
                    <th className="py-2.5 pr-4 font-semibold">Transfer (₹5/GB)</th>
                    <th className="py-2.5 pr-4 font-semibold">Total Monthly</th>
                    <th className="py-2.5 pr-4 font-semibold">Sizing / Capacity</th>
                    <th className="py-2.5 pr-4 font-semibold">SLA Breaches</th>
                    <th className="py-2.5 font-semibold">Savings vs Highest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.options.map((opt) => (
                    <tr key={opt.id} className={opt.isCheapest ? 'bg-emerald-500/5' : ''}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-white">{opt.name}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-500">{opt.formula}</p>
                      </td>
                      <td className="py-3 pr-4 font-mono text-blue-300 tabular-nums">{formatCurrency(opt.computeCost, '₹', 'INR')}</td>
                      <td className="py-3 pr-4 font-mono text-violet-300 tabular-nums">{formatCurrency(opt.storageCost, '₹', 'INR')}</td>
                      <td className="py-3 pr-4 font-mono text-cyan-300 tabular-nums">{formatCurrency(opt.dataTransferCost, '₹', 'INR')}</td>
                      <td className="py-3 pr-4 font-mono font-bold text-white tabular-nums">{formatCurrency(opt.totalMonthlyCost, '₹', 'INR')}</td>
                      <td className="py-3 pr-4 text-slate-300">{opt.instancesUsed}</td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${opt.slaBreachHours > 0 ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                          {opt.slaBreachHours} hrs
                        </span>
                      </td>
                      <td className="py-3 font-mono text-emerald-300">
                        {opt.savingsVsHighest > 0
                          ? `${formatCurrency(opt.savingsVsHighest, '₹', 'INR')} (${opt.savingsPercentVsHighest}%)`
                          : 'Highest'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
