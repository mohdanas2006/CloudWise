'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  Server,
  AlertTriangle,
  IndianRupee,
  Percent,
  RotateCcw,
  Info,
} from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import ScalingChart from '@/components/ScalingChart';
import SaveScenarioButton from '@/components/SaveScenarioButton';
import { NumberField, SelectField, PrimaryButton } from '@/components/InputForm';
import { PERSONAL_VARIANT } from '@/config/personalVariant';
import { RATE_CARD } from '@/config/rateCard';
import { formatCurrency } from '@/lib/format';

export default function AutoScalingPage() {
  const [platform, setPlatform] = useState('iaas');
  const [instanceType, setInstanceType] = useState(PERSONAL_VARIANT.defaultWorkload.instanceType);
  const [initialInstances, setInitialInstances] = useState(1);
  const [hourlyRps, setHourlyRps] = useState([...PERSONAL_VARIANT.defaultWorkload.hourlyRps]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function runSimulation(overrides = {}) {
    setLoading(true);
    setError('');
    const payload = {
      platform: overrides.platform ?? platform,
      instanceType: overrides.instanceType ?? instanceType,
      initialInstances: overrides.initialInstances ?? initialInstances,
      hourlyRps: overrides.hourlyRps ?? hourlyRps,
      hoursPerMonth: 720,
    };

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const detailText = data.details ? Object.values(data.details).join(' ') : '';
        setError(`${data.error || 'Simulation failed.'} ${detailText}`.trim());
        return;
      }
      setResult(data);
    } catch {
      setError('Network error while contacting POST /api/simulate.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSimulation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, instanceType]);

  const updateHourRps = (idx, value) => {
    const parsed = value === '' ? 0 : Math.max(0, Number(value));
    setHourlyRps((prev) => {
      const copy = [...prev];
      copy[idx] = Number.isFinite(parsed) ? parsed : 0;
      return copy;
    });
  };

  const handleReset = () => {
    const def = [...PERSONAL_VARIANT.defaultWorkload.hourlyRps];
    setPlatform('iaas');
    setInstanceType(PERSONAL_VARIANT.defaultWorkload.instanceType);
    setInitialInstances(1);
    setHourlyRps(def);
    runSimulation({ platform: 'iaas', instanceType: PERSONAL_VARIANT.defaultWorkload.instanceType, initialInstances: 1, hourlyRps: def });
  };

  const workloadForSave = {
    ...PERSONAL_VARIANT.defaultWorkload,
    name: `Auto-Scale ${platform === 'paas' ? 'PaaS' : RATE_CARD.iaasTiers[instanceType].name}`,
    instanceType,
    initialInstances,
    hourlyRps,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-100">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          <div>
            <span className="font-semibold text-cyan-200">Official CloudWise Scaling Rules:</span>{' '}
            Target utilisation <strong>70%</strong> · Minimum <strong>1 instance</strong> at every hour ·{' '}
            <strong>1-hour scale-up delay</strong> (new instances serve traffic only from the next hour).{' '}
            <span className="font-mono text-cyan-300">needed = max(1, ceil(rps / (capacity × 0.70)))</span>
          </div>
        </div>
        <SaveScenarioButton workload={workloadForSave} label="Save Simulation" />
      </div>

      {/* Required KPI Metrics */}
      {result && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <DashboardCard
            title="Fixed Peak Provisioning"
            value={`${result.summary.fixedPeakInstances} inst`}
            subtitle={`${result.summary.fixedPeakInstanceHours24h} inst-hrs/day`}
            badge={`${formatCurrency(result.summary.fixedPeakMonthlyCost, '₹', 'INR')}/mo`}
            icon={Server}
            accent="violet"
          />
          <DashboardCard
            title="Over-Provisioning Waste"
            value={`${result.summary.overProvisioningWastePercent}%`}
            subtitle={`Fixed peak vs true demand`}
            badge={`Scaled waste: ${result.summary.scaledResidualWastePercent}%`}
            icon={Percent}
            accent="amber"
          />
          <DashboardCard
            title="Money Saved (Monthly)"
            value={formatCurrency(result.summary.moneySavedMonthly, '₹', 'INR')}
            subtitle={`${formatCurrency(result.summary.moneySavedDaily, '₹', 'INR')} saved / day`}
            badge={`${result.summary.scalingSavingsPercent}% reduction`}
            icon={IndianRupee}
            accent="emerald"
          />
          <DashboardCard
            title="SLA Breach Hours"
            value={`${result.summary.slaBreachHoursCount} hrs`}
            subtitle="Caused by 1-hour scale-up delay"
            badge={result.summary.slaBreachHoursCount > 0 ? 'Action Required' : 'Zero Breaches'}
            icon={AlertTriangle}
            accent={result.summary.slaBreachHoursCount > 0 ? 'rose' : 'emerald'}
          />
          <DashboardCard
            title="Active Fleet (Scaled)"
            value={`${result.summary.minActiveInstances}–${result.summary.peakActiveInstances}`}
            subtitle={`Avg ${result.summary.avgActiveInstances} inst`}
            badge={`${result.summary.totalScaledInstanceHours24h} inst-hrs/day`}
            icon={Activity}
            accent="blue"
          />
        </div>
      )}

      {/* Controls + Charts */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSimulation();
            }}
            className="glass-card space-y-4 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Simulator Settings</h2>
                <p className="text-xs text-slate-400">Deterministic POST /api/simulate</p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700/60 bg-navy-850 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'iaas', label: 'IaaS (Jump to Need)' },
                { id: 'paas', label: 'PaaS (+1/−1 per hr)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPlatform(opt.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    platform === opt.id
                      ? 'border-blue-500/50 bg-blue-500/20 text-white'
                      : 'border-slate-700/60 bg-navy-950/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {platform === 'iaas' ? (
              <SelectField
                name="instanceType"
                label="IaaS Instance Tier"
                value={instanceType}
                onChange={setInstanceType}
                options={Object.values(RATE_CARD.iaasTiers).map((t) => ({
                  value: t.id,
                  label: `${t.name} — ₹${t.hourlyRate}/hr (${t.capacityRps} req/s, 70% = ${t.safeCapacityRps})`,
                }))}
              />
            ) : (
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-xs text-violet-100">
                <strong>PaaS Rate Card:</strong> ₹{RATE_CARD.paas.hourlyRate}/hr ·{' '}
                {RATE_CARD.paas.capacityRps} req/s raw ({RATE_CARD.paas.safeCapacityRps} req/s safe at 70%) ·
                scales strictly <strong>1 instance at a time</strong>.
              </div>
            )}

            <NumberField
              name="initialInstances"
              label="Starting Instances (Hour 00:00)"
              value={initialInstances}
              onChange={setInitialInstances}
              min={1}
              max={100}
              helperText="Minimum 1 instance enforced every hour"
            />

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-300">
                Edit Hourly Traffic (req/s for 00:00–23:00)
              </p>
              <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto pr-1">
                {hourlyRps.map((val, h) => (
                  <div key={h} className="space-y-0.5">
                    <label className="block font-mono text-[10px] text-slate-400">
                      {String(h).padStart(2, '0')}h
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      value={val}
                      onChange={(e) => updateHourRps(h, e.target.value)}
                      className="w-full rounded-lg border border-slate-700/70 bg-navy-950/90 px-2 py-1 font-mono text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <PrimaryButton loading={loading}>
              <Activity className="h-4 w-4" />
              Run 24-Hour Simulation
            </PrimaryButton>
          </form>
        </div>

        <div className="space-y-6 xl:col-span-8">
          {result && (
            <>
              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-base font-semibold text-white">
                  Traffic (req/s) vs Active Safe Capacity (70%)
                </h3>
                <p className="mb-3 text-xs text-slate-400">
                  Red dots mark every SLA breach hour where traffic exceeded active 70% safe capacity
                </p>
                <ScalingChart
                  timeline={result.timeline}
                  fixedPeakInstances={result.summary.fixedPeakInstances}
                  mode="rps"
                  height={250}
                />
              </div>

              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-base font-semibold text-white">
                  Instances Needed vs Active Serving vs Fixed Peak
                </h3>
                <p className="mb-3 text-xs text-slate-400">
                  Red bar = SLA breach · Amber = post-boot activation · Emerald = scale down · Violet = steady
                </p>
                <ScalingChart
                  timeline={result.timeline}
                  fixedPeakInstances={result.summary.fixedPeakInstances}
                  mode="instances"
                  height={260}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* SLA Breach Table */}
      {result && (
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                SLA Breach Hours (1-Hour Scale-Up Delay Impact)
              </h3>
              <p className="text-xs text-slate-400">
                Every hour where newly requested instances were still booting so active capacity fell below 70% target
              </p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${result.slaBreaches.length > 0 ? 'border-rose-500/35 bg-rose-500/15 text-rose-300' : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'}`}>
              {result.slaBreaches.length} breach hour(s)
            </span>
          </div>

          {result.slaBreaches.length === 0 ? (
            <p className="rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/5 p-5 text-center text-sm text-emerald-300">
              No SLA breach hours under this workload profile and starting instance count.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-700/60 text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Hour</th>
                    <th className="py-2.5 pr-4 font-semibold">Traffic</th>
                    <th className="py-2.5 pr-4 font-semibold">Active / Needed</th>
                    <th className="py-2.5 pr-4 font-semibold">Safe Cap</th>
                    <th className="py-2.5 pr-4 font-semibold">Shortfall</th>
                    <th className="py-2.5 font-semibold">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {result.slaBreaches.map((b) => (
                    <tr key={b.hour} className="bg-rose-500/5">
                      <td className="py-2.5 pr-4 font-mono font-semibold text-rose-300">{b.time}</td>
                      <td className="py-2.5 pr-4 font-mono text-white">{b.rps} req/s</td>
                      <td className="py-2.5 pr-4 font-mono text-amber-300">
                        {b.activeInstances} / {b.instancesNeeded}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-slate-300">{b.safeCapacityRps} req/s</td>
                      <td className="py-2.5 pr-4 font-mono font-bold text-rose-300">−{b.shortfallRps} req/s</td>
                      <td className="py-2.5 text-slate-300">{b.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Full 24-Hour Table */}
      {result && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-3 text-base font-semibold text-white">Hour-by-Hour Breakdown (00:00 – 23:00)</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-700/60 text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Hour</th>
                  <th className="py-2 pr-3 font-semibold">RPS</th>
                  <th className="py-2 pr-3 font-semibold">Needed</th>
                  <th className="py-2 pr-3 font-semibold">Active</th>
                  <th className="py-2 pr-3 font-semibold">Fixed Peak</th>
                  <th className="py-2 pr-3 font-semibold">Util %</th>
                  <th className="py-2 pr-3 font-semibold">Hourly Cost</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {result.timeline.map((r) => (
                  <tr key={r.hour} className={r.slaBreach ? 'bg-rose-500/5' : ''}>
                    <td className="py-2 pr-3 font-mono text-white">{r.time}</td>
                    <td className="py-2 pr-3 font-mono text-blue-300">{r.rps}</td>
                    <td className="py-2 pr-3 font-mono text-cyan-300">{r.instancesNeeded}</td>
                    <td className="py-2 pr-3 font-mono text-violet-300">{r.activeInstances}</td>
                    <td className="py-2 pr-3 font-mono text-slate-400">{r.fixedPeakInstances}</td>
                    <td className="py-2 pr-3 font-mono text-slate-300">{r.utilisationPercent}%</td>
                    <td className="py-2 pr-3 font-mono text-amber-300">₹{r.hourlyCost}</td>
                    <td className="py-2">
                      {r.slaBreach ? (
                        <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                          {r.bootingInstances > 0
                            ? `SLA BREACH (+${r.bootingInstances} booting)`
                            : 'SLA BREACH (pending boot)'}
                        </span>
                      ) : r.action === 'SCALE_DOWN' ? (
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          SCALE DOWN
                        </span>
                      ) : r.activatedNow > 0 ? (
                        <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          +{r.activatedNow} ONLINE
                        </span>
                      ) : (
                        <span className="text-slate-500">Steady</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
