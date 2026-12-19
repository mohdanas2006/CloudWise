'use client';

import { useState } from 'react';
import { Layers, Sparkles, AlertTriangle } from 'lucide-react';
import { SelectField, PrimaryButton } from '@/components/InputForm';
import RecommendationCard from '@/components/RecommendationCard';

const DEFAULT_FORM = {
  applicationType: 'web-api',
  technicalExpertise: 'medium',
  budget: 'medium',
  infrastructureControl: 'medium',
  maintenancePreference: 'minimal',
  applicationManagement: 'code-only',
};

export default function AdvisorPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'service', ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to compute recommendation.');
        return;
      }
      setResult(data);
    } catch {
      setError('Network error while contacting POST /api/recommend.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="xl:col-span-4">
        <form onSubmit={handleSubmit} className="glass-card sticky top-24 space-y-4 rounded-2xl p-5">
          <div className="flex items-center gap-2.5 border-b border-slate-700/50 pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Workload Requirements</h2>
              <p className="text-xs text-slate-400">Transparent rule-based engine</p>
            </div>
          </div>

          <SelectField
            name="applicationType"
            label="Application Type"
            value={form.applicationType}
            onChange={update('applicationType')}
            options={[
              { value: 'web-api', label: 'Web Application / REST API' },
              { value: 'custom-app', label: 'Custom Full-Stack Software' },
              { value: 'standard-software', label: 'Standard Business Tool (Email/CRM/Docs)' },
              { value: 'ml-hpc', label: 'ML Training / HPC / GPU Compute' },
              { value: 'legacy-erp', label: 'Legacy ERP / Specialized OS App' },
            ]}
          />

          <SelectField
            name="technicalExpertise"
            label="Team Technical Expertise"
            value={form.technicalExpertise}
            onChange={update('technicalExpertise')}
            options={[
              { value: 'high', label: 'High (Dedicated DevOps / SysAdmins)' },
              { value: 'medium', label: 'Medium (Developers, light ops)' },
              { value: 'low', label: 'Low (Non-technical / minimal IT)' },
            ]}
          />

          <SelectField
            name="budget"
            label="Budget Profile"
            value={form.budget}
            onChange={update('budget')}
            options={[
              { value: 'low', label: 'Low (Cost-constrained / MVP)' },
              { value: 'medium', label: 'Medium (Balanced growth)' },
              { value: 'high', label: 'High (Enterprise investment)' },
            ]}
          />

          <SelectField
            name="infrastructureControl"
            label="Infrastructure Control Requirement"
            value={form.infrastructureControl}
            onChange={update('infrastructureControl')}
            options={[
              { value: 'high', label: 'High (Root OS, kernel & VPC control)' },
              { value: 'medium', label: 'Medium (Runtime & env configuration)' },
              { value: 'low', label: 'Low (No server access needed)' },
            ]}
          />

          <SelectField
            name="maintenancePreference"
            label="Maintenance Preference"
            value={form.maintenancePreference}
            onChange={update('maintenancePreference')}
            options={[
              { value: 'self-managed', label: 'Self-Managed (We patch & scale)' },
              { value: 'minimal', label: 'Minimal (Managed runtime & patching)' },
              { value: 'none', label: 'None (100% vendor-operated)' },
            ]}
          />

          <SelectField
            name="applicationManagement"
            label="Application Management Requirement"
            value={form.applicationManagement}
            onChange={update('applicationManagement')}
            options={[
              { value: 'full-custom', label: 'Full custom stack & containers' },
              { value: 'code-only', label: 'Code & data only' },
              { value: 'vendor-managed', label: 'Turnkey vendor-managed app' },
            ]}
          />

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <PrimaryButton loading={loading}>
            <Sparkles className="h-4 w-4" />
            Get Service Recommendation
          </PrimaryButton>
        </form>
      </div>

      <div className="xl:col-span-8">
        {result ? (
          <RecommendationCard result={result} />
        ) : (
          <div className="glass-card flex min-h-[420px] flex-col items-center justify-center rounded-2xl p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
              <Layers className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Ready to evaluate IaaS, PaaS, and SaaS
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Configure your workload parameters on the left and run the advisor. You will receive
              a scored recommendation via <code className="font-mono text-xs text-blue-300">POST /api/recommend</code>{' '}
              along with pros, cons, shared responsibility mapping, and rule transparency.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
