import { BookOpenCheck, Calculator, Layers, Globe, Activity } from 'lucide-react';
import { SERVICE_WEIGHT_RULES } from '@/lib/recommendation';
import { DEPLOYMENT_WEIGHT_RULES } from '@/lib/deployment';
import { RATE_CARD } from '@/config/rateCard';
import { SYSTEM_PARAMETERS } from '@/config/personalVariant';

export default function HowWeDecidePage() {
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl border-blue-500/25 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">How CloudWise Makes Every Decision</h2>
            <p className="mt-1 text-sm text-slate-300">
              Every recommendation rule, weight, formula, and rate below is imported directly from
              the live backend engines (<code className="font-mono text-xs text-blue-300">lib/recommendation.js</code>,{' '}
              <code className="font-mono text-xs text-blue-300">lib/deployment.js</code>,{' '}
              <code className="font-mono text-xs text-blue-300">config/rateCard.js</code>). Zero black boxes or randomness.
            </p>
          </div>
        </div>
      </div>

      {/* Exact System Parameters & Rate Card */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Activity className="h-4 w-4 text-cyan-400" />
            Official Scaling Parameters (Shared by All Students)
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-300">
            <li className="rounded-lg bg-navy-950/70 p-3">
              <strong>Target Utilisation:</strong> {SYSTEM_PARAMETERS.targetUtilisationPercent}% per instance
            </li>
            <li className="rounded-lg bg-navy-950/70 p-3">
              <strong>Minimum Instances:</strong> {SYSTEM_PARAMETERS.minInstances} instance at every hour
            </li>
            <li className="rounded-lg bg-navy-950/70 p-3">
              <strong>Scale-Up Delay:</strong> {SYSTEM_PARAMETERS.scaleUpDelayHours} hour (newly added instance serves traffic only from the next hour, causing SLA breach if current capacity is insufficient)
            </li>
            <li className="rounded-lg bg-navy-950/70 p-3 font-mono text-cyan-300">
              instancesNeeded = max(1, ceil(rps / (instanceCapacity × 0.70)))
            </li>
            <li className="rounded-lg bg-navy-950/70 p-3">
              <strong>PaaS Scaling Constraint:</strong> Scales strictly one instance at a time (±1 per hour).
            </li>
          </ul>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Calculator className="h-4 w-4 text-emerald-400" />
            Official ABES Fictional Rate Card
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-800/70">
                {Object.values(RATE_CARD.iaasTiers).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 font-semibold text-white">{t.name}</td>
                    <td className="py-2 font-mono text-blue-300">₹{t.hourlyRate}/hour</td>
                    <td className="py-2 text-slate-400">{t.capacityRps} req/s (safe {t.safeCapacityRps})</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2 font-semibold text-white">Reserved IaaS</td>
                  <td className="py-2 font-mono text-indigo-300">40% off</td>
                  <td className="py-2 text-slate-400">Charged for all 720 hours/month</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-white">PaaS</td>
                  <td className="py-2 font-mono text-violet-300">₹{RATE_CARD.paas.hourlyRate}/hour</td>
                  <td className="py-2 text-slate-400">{RATE_CARD.paas.capacityRps} req/s, scales 1 at a time</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-white">SaaS</td>
                  <td className="py-2 font-mono text-cyan-300">₹{RATE_CARD.saas.ratePerUserMonth}/user/mo</td>
                  <td className="py-2 text-slate-400">Unlimited capacity</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-white">On-Premise</td>
                  <td className="py-2 font-mono text-emerald-300">₹2,40,000 ÷ 36 + ₹3,000/mo</td>
                  <td className="py-2 text-slate-400">400 req/s capacity</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-white">Storage</td>
                  <td className="py-2 font-mono text-amber-300">₹{RATE_CARD.storage.ratePerGBMonth}/GB-month</td>
                  <td className="py-2 text-slate-400">Applied equally to all 5 options</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-white">Data Transfer Out</td>
                  <td className="py-2 font-mono text-rose-300">₹{RATE_CARD.dataTransferOut.ratePerGB}/GB</td>
                  <td className="py-2 text-slate-400">Applied equally to all 5 options</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Service Model Rules */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-white">
          <Layers className="h-4 w-4 text-blue-400" />
          Service Model Rules (IaaS / PaaS / SaaS)
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Each user choice adds deterministic points to IaaS, PaaS, and SaaS. The highest normalized score wins (tie-break: PaaS → IaaS → SaaS).
        </p>
        <div className="mt-4 space-y-5">
          {SERVICE_WEIGHT_RULES.map((group) => (
            <div key={group.field}>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
                {group.label}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-800/80">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="bg-navy-950/80 text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Option</th>
                      <th className="px-3 py-2 font-semibold">IaaS</th>
                      <th className="px-3 py-2 font-semibold">PaaS</th>
                      <th className="px-3 py-2 font-semibold">SaaS</th>
                      <th className="px-3 py-2 font-semibold">Reasoning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {Object.entries(group.rules).map(([val, rule]) => (
                      <tr key={val}>
                        <td className="px-3 py-2 font-mono text-white">{val}</td>
                        <td className="px-3 py-2 font-mono text-blue-300">+{rule.iaas}</td>
                        <td className="px-3 py-2 font-mono text-violet-300">+{rule.paas}</td>
                        <td className="px-3 py-2 font-mono text-cyan-300">+{rule.saas}</td>
                        <td className="px-3 py-2 text-slate-400">{rule.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deployment Model Rules */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-white">
          <Globe className="h-4 w-4 text-violet-400" />
          Deployment Model Rules (Public / Private / Hybrid / Community)
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Each factor awards points across all four NIST deployment models (tie-break: Public → Hybrid → Private → Community).
        </p>
        <div className="mt-4 space-y-5">
          {DEPLOYMENT_WEIGHT_RULES.map((group) => (
            <div key={group.field}>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                {group.label}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-800/80">
                <table className="w-full min-w-[740px] text-left text-xs">
                  <thead className="bg-navy-950/80 text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Option</th>
                      <th className="px-3 py-2 font-semibold">Public</th>
                      <th className="px-3 py-2 font-semibold">Private</th>
                      <th className="px-3 py-2 font-semibold">Hybrid</th>
                      <th className="px-3 py-2 font-semibold">Community</th>
                      <th className="px-3 py-2 font-semibold">Reasoning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {Object.entries(group.rules).map(([val, rule]) => (
                      <tr key={val}>
                        <td className="px-3 py-2 font-mono text-white">{val}</td>
                        <td className="px-3 py-2 font-mono text-blue-300">+{rule.public}</td>
                        <td className="px-3 py-2 font-mono text-rose-300">+{rule.private}</td>
                        <td className="px-3 py-2 font-mono text-violet-300">+{rule.hybrid}</td>
                        <td className="px-3 py-2 font-mono text-emerald-300">+{rule.community}</td>
                        <td className="px-3 py-2 text-slate-400">{rule.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
