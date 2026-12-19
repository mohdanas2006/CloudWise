'use client';

import Link from 'next/link';
import {
  IndianRupee,
  Layers,
  Globe,
  Cpu,
  AlertTriangle,
  ArrowUpRight,
  Calculator,
  Activity,
  GitCompare,
  BookmarkCheck,
  BookOpenCheck,
  Sparkles,
} from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import CostChart from '@/components/CostChart';
import ScalingChart from '@/components/ScalingChart';
import { formatCurrency } from '@/lib/format';
import { PERSONAL_VARIANT } from '@/config/personalVariant';

const QUICK_MODULES = [
  { href: '/advisor', title: 'Service Advisor', description: 'Rule-based IaaS, PaaS, and SaaS scoring.', icon: Layers, accent: 'text-blue-400 bg-blue-500/15 border-blue-500/25' },
  { href: '/deployment', title: 'Deployment Advisor', description: 'Public, Private, Hybrid & Community evaluation.', icon: Globe, accent: 'text-violet-400 bg-violet-500/15 border-violet-500/25' },
  { href: '/calculator', title: 'Cost Calculator', description: 'Official ABES rate card with POST /api/estimate.', icon: Calculator, accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/25' },
  { href: '/autoscaling', title: 'Auto Scaling', description: '70% target, min 1, 1h delay & SLA breaches.', icon: Activity, accent: 'text-amber-400 bg-amber-500/15 border-amber-500/25' },
  { href: '/comparison', title: '5-Option Compare', description: 'On-Demand, Reserved, PaaS, SaaS & On-Prem.', icon: GitCompare, accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25' },
  { href: '/scenarios', title: 'Saved Scenarios', description: 'Postgres persistence, share URLs & A/B compare.', icon: BookmarkCheck, accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/25' },
  { href: '/how-we-decide', title: 'How We Decide', description: 'Transparent rules, formulas & rate card.', icon: BookOpenCheck, accent: 'text-rose-400 bg-rose-500/15 border-rose-500/25' },
];

export default function OverviewClient({ serviceRec, deploymentRec, estimate }) {
  const sim = estimate.simulations.iaas;
  const costBars = estimate.options.map((o, idx) => ({
    name: o.category.replace('On-Demand IaaS', 'On-Dem').replace('Reserved IaaS', 'Reserved').replace('On-Premise', 'On-Prem'),
    value: o.totalMonthlyCost,
    color: ['#3B82F6', '#6366F1', '#8B5CF6', '#22D3EE', '#10B981'][idx],
  }));

  return (
    <div className="space-y-6">
      <section className="glass-card relative overflow-hidden rounded-2xl border-blue-500/25 p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              Official ABES Cloud Hackathon 2026 · Roll #{PERSONAL_VARIANT.student.rollNumber} ({PERSONAL_VARIANT.student.variantId})
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Smart Cloud Service, Cost & Elasticity Console
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Shared official parameters: <strong>70% target utilisation</strong>,{' '}
              <strong>minimum 1 instance</strong>, and <strong>1-hour scale-up delay</strong> across
              the exact ABES fictional rate card (On-Demand IaaS, Reserved IaaS, PaaS, SaaS & On-Premise).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/comparison"
              className="inline-flex items-center gap-2 rounded-xl bg-cloud-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glowBlue transition hover:brightness-110"
            >
              Compare 5 Options
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/autoscaling"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 bg-navy-850/90 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-blue-400/50 hover:bg-navy-800"
            >
              Open Simulator
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard
          title="Cheapest Option"
          value={formatCurrency(estimate.summary.cheapestMonthlyCost, '₹', 'INR')}
          subtitle={estimate.summary.cheapestOptionName}
          badge={`Saves ${formatCurrency(estimate.summary.maxMonthlySavings, '₹', 'INR')}/mo`}
          icon={IndianRupee}
          accent="emerald"
        />
        <DashboardCard
          title="Service Model"
          value={serviceRec.recommendedName}
          subtitle={`${serviceRec.scores[serviceRec.recommended]}/100 fit score`}
          badge="Default Profile"
          icon={Layers}
          accent="blue"
        />
        <DashboardCard
          title="Deployment Model"
          value={deploymentRec.recommendedName.replace(' Cloud', '')}
          subtitle={`${deploymentRec.scores[deploymentRec.recommended]}/100 fit score`}
          badge="NIST Model"
          icon={Globe}
          accent="violet"
        />
        <DashboardCard
          title="Peak Traffic / Waste"
          value={`${sim.summary.peakRps} req/s`}
          subtitle={`Fixed peak: ${sim.summary.fixedPeakInstances} inst`}
          badge={`${sim.summary.overProvisioningWastePercent}% fixed waste`}
          icon={Cpu}
          accent="cyan"
        />
        <DashboardCard
          title="SLA Breach Hours"
          value={`${sim.summary.slaBreachHoursCount} hrs`}
          subtitle="Due to 1h scale-up delay"
          badge={`Saved ${formatCurrency(sim.summary.moneySavedMonthly, '₹', 'INR')}/mo`}
          icon={AlertTriangle}
          accent={sim.summary.slaBreachHoursCount > 0 ? 'rose' : 'emerald'}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">5-Option Monthly Totals</h3>
              <p className="text-xs text-slate-400">
                Compute + Storage (₹2/GB-mo) + Transfer (₹5/GB)
              </p>
            </div>
            <Link href="/comparison" className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300">
              Details <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <CostChart data={costBars} currencySymbol="₹" currency="INR" variant="bar" height={260} />
        </div>

        <div className="glass-card rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">24-Hour Workload vs Safe Capacity (70%)</h3>
              <p className="text-xs text-slate-400">
                {sim.spec.name} · Red dots mark SLA breach hours caused by 1-hour scale-up delay
              </p>
            </div>
            <Link href="/autoscaling" className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300">
              Simulate <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ScalingChart
            timeline={sim.timeline}
            fixedPeakInstances={sim.summary.fixedPeakInstances}
            mode="rps"
            height={260}
          />
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">CloudWise Modules</h3>
          <span className="text-xs text-slate-400">Every advisory, estimation, persistence & explanation view</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {QUICK_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.href} href={mod.href} className="glass-card glass-card-hover group flex flex-col justify-between rounded-2xl p-4">
                <div>
                  <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${mod.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h4 className="mt-3 text-sm font-semibold text-white group-hover:text-blue-300">{mod.title}</h4>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{mod.description}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-blue-400">
                  Open <ArrowUpRight className="h-3 w-3" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
