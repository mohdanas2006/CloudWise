'use client';

import { useEffect, useState } from 'react';
import { Calculator, RefreshCw, AlertTriangle, Award } from 'lucide-react';
import { SelectField, NumberField } from '@/components/InputForm';
import CostChart from '@/components/CostChart';
import SaveScenarioButton from '@/components/SaveScenarioButton';
import { PERSONAL_VARIANT } from '@/config/personalVariant';
import { RATE_CARD } from '@/config/rateCard';
import { formatCurrency } from '@/lib/format';

const RPS_PRESETS = {
  diurnal: {
    label: 'Campus Diurnal (28–460 req/s)',
    hourlyRps: [...PERSONAL_VARIANT.defaultWorkload.hourlyRps],
  },
  steady: {
    label: 'Steady Office Load (140 req/s)',
    hourlyRps: Array(24).fill(140),
  },
  spiky: {
    label: 'Exam Result Spike (30–780 req/s)',
    hourlyRps: [
      30, 25, 20, 20, 25, 40,
      80, 140, 380, 720, 780, 650,
      490, 320, 210, 180, 240, 310,
      190, 120, 80, 55, 40, 30,
    ],
  },
};

export default function CalculatorPage() {
  const [form, setForm] = useState({
    name: PERSONAL_VARIANT.defaultWorkload.name,
    description: PERSONAL_VARIANT.defaultWorkload.description,
    instanceType: PERSONAL_VARIANT.defaultWorkload.instanceType,
    users: PERSONAL_VARIANT.defaultWorkload.users,
    storageGB: PERSONAL_VARIANT.defaultWorkload.storageGB,
    dataTransferGB: PERSONAL_VARIANT.defaultWorkload.dataTransferGB,
    hoursPerMonth: PERSONAL_VARIANT.defaultWorkload.hoursPerMonth,
    initialInstances: PERSONAL_VARIANT.defaultWorkload.initialInstances,
    hourlyRps: [...PERSONAL_VARIANT.defaultWorkload.hourlyRps],
  });
  const [preset, setPreset] = useState('diurnal');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  const applyPreset = (key) => {
    setPreset(key);
    setForm((prev) => ({ ...prev, hourlyRps: [...RPS_PRESETS[key].hourlyRps] }));
  };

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
        const data = await res.json();
        if (!res.ok) {
          const detailText = data.details ? Object.values(data.details).join(' ') : '';
          setError(`${data.error || 'Estimate failed.'} ${detailText}`.trim());
          return;
        }
        setResult(data);
      } catch {
        setError('Network error while contacting POST /api/estimate.');
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [form]);

  const barData = result
    ? result.options.map((o, idx) => ({
        name: o.category.replace('On-Demand IaaS', 'On-Dem IaaS').replace('Reserved IaaS', 'Reserved IaaS'),
        value: o.totalMonthlyCost,
        color: ['#3B82F6', '#6366F1', '#8B5CF6', '#22D3EE', '#10B981'][idx],
      }))
    : [];

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Inputs */}
      <div className="xl:col-span-4">
        <div className="glass-card space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Workload Estimator</h2>
                <p className="text-xs text-slate-400">Powered by POST /api/estimate</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPreset('diurnal');
                setForm({ ...PERSONAL_VARIANT.defaultWorkload, hourlyRps: [...PERSONAL_VARIANT.defaultWorkload.hourlyRps] });
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700/60 bg-navy-850 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RefreshCw className="h-3 w-3" /> Reset
            </button>
          </div>

          <SelectField
            name="instanceType"
            label="IaaS Instance Tier (for On-Demand & Reserved)"
            value={form.instanceType}
            onChange={update('instanceType')}
            options={Object.values(RATE_CARD.iaasTiers).map((t) => ({
              value: t.id,
              label: `${t.name} — ₹${t.hourlyRate}/hr (${t.capacityRps} req/s raw, ${t.safeCapacityRps} safe)`,
            }))}
          />

          <SelectField
            name="preset"
            label="24-Hour Traffic Profile Preset"
            value={preset}
            onChange={applyPreset}
            options={Object.entries(RPS_PRESETS).map(([k, v]) => ({ value: k, label: v.label }))}
          />

          <div className="grid gap-3.5 sm:grid-cols-2">
            <NumberField name="users" label="SaaS Users" value={form.users} onChange={update('users')} min={0} max={1000000} helperText="₹150/user/month" />
            <NumberField name="storageGB" label="Storage" value={form.storageGB} onChange={update('storageGB')} min={0} max={1000000} unit="GB" helperText="₹2/GB-month" />
            <NumberField name="dataTransferGB" label="Data Transfer Out" value={form.dataTransferGB} onChange={update('dataTransferGB')} min={0} max={10000000} unit="GB" helperText="₹5/GB" />
            <NumberField name="hoursPerMonth" label="Hours / Month" value={form.hoursPerMonth} onChange={update('hoursPerMonth')} min={1} max={744} unit="hrs" helperText="Reserved always 720h" />
            <NumberField name="initialInstances" label="Initial Instances (hr 0)" value={form.initialInstances} onChange={update('initialInstances')} min={1} max={100} helperText="Minimum 1 instance" />
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-navy-950/60 p-3 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">Official Shared Parameters</p>
            <p className="mt-1 font-mono text-[11px] text-cyan-300">
              needed = max(1, ceil(rps / (capacity × 0.70)))
            </p>
            <p className="mt-1">Scale-up delay: <strong>1 hour</strong> · Min: <strong>1 instance</strong></p>
          </div>

          <SaveScenarioButton workload={form} className="w-full justify-center py-2.5" />
        </div>
      </div>

      {/* Results */}
      <div className="space-y-5 xl:col-span-8">
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <>
            <div className="glass-card relative overflow-hidden rounded-2xl border-emerald-500/35 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <Award className="h-4 w-4" /> Cheapest Total Monthly Option {loading && '· Updating...'}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                    {formatCurrency(result.summary.cheapestMonthlyCost, '₹', 'INR')}
                    <span className="ml-2 text-base font-normal text-slate-300">
                      ({result.summary.cheapestOptionName})
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Peak traffic: {result.summary.peakRps} req/s · Avg: {result.summary.avgRps} req/s ·
                    Shared Storage: {formatCurrency(result.sharedCosts.storageCost, '₹', 'INR')} ·
                    Shared Egress: {formatCurrency(result.sharedCosts.dataTransferCost, '₹', 'INR')}
                  </p>
                </div>
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-right text-xs">
                  <p className="text-blue-200">Best Zero-Breach Option</p>
                  <p className="font-semibold text-white">{result.summary.recommendedOptionName}</p>
                  <p className="font-mono text-cyan-300">
                    {formatCurrency(result.summary.recommendedMonthlyCost, '₹', 'INR')}/mo
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5">
              <h3 className="mb-3 text-base font-semibold text-white">5-Option Total Cost Chart</h3>
              <CostChart data={barData} currencySymbol="₹" currency="INR" variant="bar" height={240} />
            </div>

            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-base font-semibold text-white">Exact Cost Breakdown (All 5 Options)</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-700/60 text-slate-400">
                      <th className="py-2.5 pr-3 font-semibold">Option</th>
                      <th className="py-2.5 pr-3 font-semibold">Compute</th>
                      <th className="py-2.5 pr-3 font-semibold">Storage</th>
                      <th className="py-2.5 pr-3 font-semibold">Transfer</th>
                      <th className="py-2.5 pr-3 font-semibold">Total / mo</th>
                      <th className="py-2.5 pr-3 font-semibold">SLA Breaches</th>
                      <th className="py-2.5 font-semibold">Formula</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {result.options.map((opt) => (
                      <tr key={opt.id} className={opt.isCheapest ? 'bg-emerald-500/5' : ''}>
                        <td className="py-3 pr-3 font-semibold text-white">
                          {opt.name}
                          {opt.isCheapest && (
                            <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                              LOWEST
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-mono text-blue-300 tabular-nums">{formatCurrency(opt.computeCost, '₹', 'INR')}</td>
                        <td className="py-3 pr-3 font-mono text-violet-300 tabular-nums">{formatCurrency(opt.storageCost, '₹', 'INR')}</td>
                        <td className="py-3 pr-3 font-mono text-cyan-300 tabular-nums">{formatCurrency(opt.dataTransferCost, '₹', 'INR')}</td>
                        <td className="py-3 pr-3 font-mono font-bold text-white tabular-nums">{formatCurrency(opt.totalMonthlyCost, '₹', 'INR')}</td>
                        <td className="py-3 pr-3">
                          <span className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${opt.slaBreachHours > 0 ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                            {opt.slaBreachHours} hrs
                          </span>
                        </td>
                        <td className="py-3 font-mono text-[11px] text-slate-400">{opt.formula}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
