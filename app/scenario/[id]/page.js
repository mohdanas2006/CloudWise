import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, AlertTriangle, Database } from 'lucide-react';
import { scenariosRepo } from '@/lib/scenariosRepo';
import { isValidUuid } from '@/lib/validation';
import { DatabaseNotConfiguredError } from '@/lib/db';
import { formatCurrency } from '@/lib/format';
import { PERSONAL_VARIANT } from '@/config/personalVariant';
import CopyShareButton from '@/components/CopyShareButton';
import ScalingChart from '@/components/ScalingChart';

export const dynamic = 'force-dynamic';

export default async function SharedScenarioPage({ params }) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  let scenario = null;
  let dbUnconfigured = false;

  try {
    scenario = await scenariosRepo.getScenarioById(id);
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      dbUnconfigured = true;
    } else {
      throw err;
    }
  }

  if (dbUnconfigured) {
    return (
      <div className="glass-card mx-auto my-8 max-w-xl rounded-2xl border-amber-500/35 p-6 text-amber-100">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h2 className="text-lg font-bold text-amber-200">Database Not Configured</h2>
            <p className="mt-1.5 text-sm text-amber-100/85">
              Set <code className="font-mono">DATABASE_URL</code> (Neon or Supabase Postgres) to load
              shared scenario <code className="font-mono">{id}</code>.
            </p>
            <Link href="/scenarios" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Saved Scenarios
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!scenario) {
    notFound();
  }

  const { estimate, workload } = scenario;
  const sim = estimate.simulations.iaas;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl border-blue-500/30 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/scenarios" className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300">
              <ArrowLeft className="h-3.5 w-3.5" /> All Saved Scenarios
            </Link>
            <h2 className="mt-2 text-2xl font-bold text-white">{scenario.name}</h2>
            {scenario.description && (
              <p className="mt-1 text-sm text-slate-300">{scenario.description}</p>
            )}
            <p className="mt-2 font-mono text-[11px] text-slate-400">
              ID: {scenario.id} · Saved {new Date(scenario.createdAt).toLocaleString('en-IN')} · Roll #{PERSONAL_VARIANT.student.rollNumber} ({scenario.variantId})
            </p>
          </div>
          <CopyShareButton path={scenario.shareUrl} />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-navy-950/70 p-3 text-xs">
            <p className="text-slate-500">Cheapest Option</p>
            <p className="mt-1 font-mono text-base font-bold text-emerald-300">
              {formatCurrency(estimate.summary.cheapestMonthlyCost, '₹', 'INR')}
            </p>
            <p className="text-slate-400">{estimate.summary.cheapestOptionName}</p>
          </div>
          <div className="rounded-xl bg-navy-950/70 p-3 text-xs">
            <p className="text-slate-500">Peak Traffic</p>
            <p className="mt-1 font-mono text-base font-bold text-blue-300">
              {estimate.summary.peakRps} req/s
            </p>
            <p className="text-slate-400">{workload.users} SaaS users</p>
          </div>
          <div className="rounded-xl bg-navy-950/70 p-3 text-xs">
            <p className="text-slate-500">Storage / Transfer</p>
            <p className="mt-1 font-mono text-base font-bold text-violet-300">
              {workload.storageGB} / {workload.dataTransferGB} GB
            </p>
            <p className="text-slate-400">₹2/GB & ₹5/GB</p>
          </div>
          <div className="rounded-xl bg-navy-950/70 p-3 text-xs">
            <p className="text-slate-500">IaaS SLA Breaches</p>
            <p className={`mt-1 font-mono text-base font-bold ${sim.summary.slaBreachHoursCount > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
              {sim.summary.slaBreachHoursCount} hrs
            </p>
            <p className="text-slate-400">Waste {sim.summary.overProvisioningWastePercent}%</p>
          </div>
        </div>
      </div>

      {/* 5-option Cost Table */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="mb-3 text-base font-semibold text-white">5-Option Monthly Cost Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-700/60 text-slate-400">
                <th className="py-2 pr-4 font-semibold">Option</th>
                <th className="py-2 pr-4 font-semibold">Compute</th>
                <th className="py-2 pr-4 font-semibold">Storage</th>
                <th className="py-2 pr-4 font-semibold">Data Transfer</th>
                <th className="py-2 pr-4 font-semibold">Total Monthly</th>
                <th className="py-2 font-semibold">SLA Breaches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {estimate.options.map((opt) => (
                <tr key={opt.id} className={opt.isCheapest ? 'bg-emerald-500/5' : ''}>
                  <td className="py-2.5 pr-4 font-semibold text-white">{opt.name}</td>
                  <td className="py-2.5 pr-4 font-mono text-blue-300">{formatCurrency(opt.computeCost, '₹', 'INR')}</td>
                  <td className="py-2.5 pr-4 font-mono text-violet-300">{formatCurrency(opt.storageCost, '₹', 'INR')}</td>
                  <td className="py-2.5 pr-4 font-mono text-cyan-300">{formatCurrency(opt.dataTransferCost, '₹', 'INR')}</td>
                  <td className="py-2.5 pr-4 font-mono font-bold text-white">{formatCurrency(opt.totalMonthlyCost, '₹', 'INR')}</td>
                  <td className="py-2.5 font-mono text-slate-300">{opt.slaBreachHours} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scaling Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="mb-1 text-base font-semibold text-white">24-Hour Auto-Scaling Snapshot ({sim.spec.name})</h3>
        <p className="mb-3 text-xs text-slate-400">
          Fixed peak: {sim.summary.fixedPeakInstances} instances · Saved {formatCurrency(sim.summary.moneySavedMonthly, '₹', 'INR')}/month via scaling
        </p>
        <ScalingChart timeline={sim.timeline} fixedPeakInstances={sim.summary.fixedPeakInstances} mode="instances" height={270} />
        {sim.slaBreaches.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            {sim.slaBreaches.length} SLA breach hour(s): {sim.slaBreaches.map((b) => b.time).join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}
