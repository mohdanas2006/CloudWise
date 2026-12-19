'use client';

import { CheckCircle2, AlertCircle, Sparkles, Shield, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/format';

export default function RecommendationCard({ result }) {
  if (!result) return null;

  return (
    <div className="space-y-5">
      {/* Winner Hero */}
      <div className="glass-card relative overflow-hidden rounded-2xl border-blue-500/35 p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/35 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              Recommended Model
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
              {result.recommendedName}
              {result.fullName && (
                <span className="ml-2 text-base font-normal text-slate-400">
                  ({result.fullName})
                </span>
              )}
            </h2>
            <p className="mt-1.5 text-sm text-blue-200/85">{result.tagline}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-300/80">
              Confidence
            </p>
            <p className="text-lg font-bold text-emerald-300">{result.confidence}</p>
            <p className="text-[11px] text-emerald-200/70">+{result.scoreMargin} pt margin</p>
          </div>
        </div>

        <p className="relative mt-4 rounded-xl border border-slate-700/50 bg-navy-950/60 p-4 text-sm leading-relaxed text-slate-300">
          {result.explanation}
        </p>

        {/* Score Ranking Bars */}
        <div className="relative mt-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Compatibility Score Breakdown
          </p>
          {result.ranking.map((item, idx) => (
            <div key={item.id}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className={cn('font-semibold', idx === 0 ? 'text-white' : 'text-slate-400')}>
                  {item.name} {idx === 0 && '(Winner)'}
                </span>
                <span className="font-mono text-slate-300 tabular-nums">
                  {item.normalizedScore}/100 ({item.rawScore} pts)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-800">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-500',
                    idx === 0
                      ? 'bg-cloud-gradient'
                      : idx === 1
                        ? 'bg-slate-500/80'
                        : 'bg-slate-600/60'
                  )}
                  style={{ width: `${Math.max(4, item.normalizedScore)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Representative Providers:</span>{' '}
          {result.examples}
        </p>
      </div>

      {/* Advantages / Disadvantages */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Key Advantages
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
            {result.advantages.map((adv, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{adv}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-300">
            <AlertCircle className="h-4 w-4" />
            Trade-offs & Disadvantages
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
            {result.disadvantages.map((dis, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{dis}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Shared Responsibility (only for Service Models) */}
      {result.sharedResponsibility && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
            <Shield className="h-4 w-4" />
            Shared Responsibility Split (Unit 2)
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Managed by You
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {result.sharedResponsibility.managedByYou.map((layer) => (
                  <span
                    key={layer}
                    className="rounded-lg border border-violet-400/30 bg-violet-950/60 px-2.5 py-1 text-xs font-medium text-violet-100"
                  >
                    {layer}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                Managed by Cloud Provider
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {result.sharedResponsibility.managedByProvider.map((layer) => (
                  <span
                    key={layer}
                    className="rounded-lg border border-blue-400/30 bg-blue-950/60 px-2.5 py-1 text-xs font-medium text-blue-100"
                  >
                    {layer}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Why alternatives are less suitable */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">
          Why Alternative Models Are Less Suitable
        </h3>
        <div className="mt-3 space-y-3">
          {result.alternatives.map((alt) => (
            <div
              key={alt.id}
              className="rounded-xl border border-slate-700/50 bg-navy-950/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-sm font-semibold text-slate-200">{alt.name}</span>
                </div>
                <span className="rounded-full bg-navy-800 px-2.5 py-0.5 font-mono text-xs text-slate-400 tabular-nums">
                  {alt.normalizedScore}/100 (−{alt.scoreGap} raw pts)
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{alt.whyLessSuitable}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Transparent Rule Audit Table */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">Rule-by-Rule Scoring Transparency</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-700/60 text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Factor</th>
                <th className="py-2.5 pr-4 font-semibold">Selected</th>
                <th className="py-2.5 pr-4 font-semibold">Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {result.ruleBreakdown.map((rule, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 pr-4 font-medium text-slate-200">{rule.factor}</td>
                  <td className="py-2.5 pr-4 font-mono text-blue-300">{rule.selectedValue}</td>
                  <td className="py-2.5 text-slate-400">{rule.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
