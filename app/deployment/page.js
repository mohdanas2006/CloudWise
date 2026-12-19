'use client';

import { useState } from 'react';
import { Globe, Sparkles, AlertTriangle } from 'lucide-react';
import { SelectField, PrimaryButton } from '@/components/InputForm';
import RecommendationCard from '@/components/RecommendationCard';

const DEFAULT_FORM = {
  securityRequirement: 'high',
  budget: 'medium',
  scalabilityRequirement: 'elastic-high',
  organizationType: 'enterprise',
  controlRequirement: 'balanced',
};

export default function DeploymentPage() {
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
        body: JSON.stringify({ mode: 'deployment', ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to compute deployment recommendation.');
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
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Organization Profile</h2>
              <p className="text-xs text-slate-400">Public · Private · Hybrid · Community</p>
            </div>
          </div>

          <SelectField
            name="securityRequirement"
            label="Security & Compliance Requirements"
            value={form.securityRequirement}
            onChange={update('securityRequirement')}
            options={[
              { value: 'standard', label: 'Standard Commercial Security' },
              { value: 'high', label: 'High (Regulated / Sensitive Data)' },
              { value: 'critical', label: 'Critical (Single-Tenant Isolation)' },
              { value: 'collaborative', label: 'Collaborative Sector Compliance' },
            ]}
          />

          <SelectField
            name="budget"
            label="Budget Profile"
            value={form.budget}
            onChange={update('budget')}
            options={[
              { value: 'low', label: 'Low (Zero CapEx preferred)' },
              { value: 'medium', label: 'Medium (Balanced CapEx/OpEx)' },
              { value: 'high', label: 'High (Can fund dedicated hardware)' },
            ]}
          />

          <SelectField
            name="scalabilityRequirement"
            label="Scalability Requirements"
            value={form.scalabilityRequirement}
            onChange={update('scalabilityRequirement')}
            options={[
              { value: 'elastic-high', label: 'High Elasticity & Burst Traffic' },
              { value: 'moderate', label: 'Moderate Planned Growth' },
              { value: 'predictable', label: 'Steady & Predictable Capacity' },
            ]}
          />

          <SelectField
            name="organizationType"
            label="Organization Type"
            value={form.organizationType}
            onChange={update('organizationType')}
            options={[
              { value: 'startup-sme', label: 'Startup / SME' },
              { value: 'enterprise', label: 'Large Enterprise' },
              { value: 'government-healthcare', label: 'Government / Healthcare' },
              { value: 'academic-consortium', label: 'University / Research Consortium' },
            ]}
          />

          <SelectField
            name="controlRequirement"
            label="Infrastructure Control Requirement"
            value={form.controlRequirement}
            onChange={update('controlRequirement')}
            options={[
              { value: 'low-managed', label: 'Low (Provider-managed hardware)' },
              { value: 'balanced', label: 'Balanced (Core private + cloud burst)' },
              { value: 'full-dedicated', label: 'Full Dedicated Physical Control' },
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
            Recommend Deployment Model
          </PrimaryButton>
        </form>
      </div>

      <div className="xl:col-span-8">
        {result ? (
          <RecommendationCard result={result} />
        ) : (
          <div className="glass-card flex min-h-[420px] flex-col items-center justify-center rounded-2xl p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10 text-violet-400">
              <Globe className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Compare all four NIST deployment models
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Submit your organization constraints to evaluate Public, Private, Hybrid, and Community
              Cloud architectures via <code className="font-mono text-xs text-violet-300">POST /api/recommend</code>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
