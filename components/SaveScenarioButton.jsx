'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookmarkPlus, Check, Copy, ExternalLink, AlertTriangle, X } from 'lucide-react';

export default function SaveScenarioButton({ workload, label = 'Save & Share Scenario', className = '', onSaved = null }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(workload?.name || 'CloudWise Scenario');
  const [description, setDescription] = useState(workload?.description || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  const openModal = () => {
    setName(workload?.name || 'CloudWise Scenario');
    setDescription(workload?.description || '');
    setError('');
    setSaved(null);
    setCopied(false);
    setOpen(true);
  };

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...workload,
          name: name.trim(),
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save scenario.');
        return;
      }
      setSaved(data);
      if (typeof onSaved === 'function') {
        onSaved(data);
      }
    } catch {
      setError('Network error while saving scenario to PostgreSQL.');
    } finally {
      setSaving(false);
    }
  }

  async function copyShareUrl() {
    if (!saved) return;
    setCopyError('');
    try {
      const fullUrl = `${window.location.origin}${saved.shareUrl}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError('Clipboard access denied. Copy the URL shown above manually.');
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={`inline-flex items-center gap-2 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25 hover:text-white ${className}`}
      >
        <BookmarkPlus className="h-4 w-4" />
        {label}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card relative w-full max-w-md rounded-2xl border-indigo-500/35 p-6">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-navy-800 hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-base font-semibold text-white">Save Scenario to PostgreSQL</h3>
            <p className="mt-1 text-xs text-slate-400">
              Creates a persistent record with a shareable <code className="font-mono text-indigo-300">/scenario/[id]</code> URL.
            </p>

            {saved ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                  <p className="font-semibold text-emerald-300">Scenario saved successfully!</p>
                  <p className="mt-1 font-mono text-[11px] text-emerald-200/90 break-all">
                    {saved.shareUrl}
                  </p>
                </div>
                {copyError && (
                  <p className="text-xs text-rose-300">{copyError}</p>
                )}
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={copyShareUrl}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-600/70 bg-navy-850 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied!' : 'Copy Share Link'}
                  </button>
                  <Link
                    href={saved.shareUrl}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cloud-gradient px-3 py-2 text-xs font-semibold text-white"
                  >
                    Open Report
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSave} className="mt-4 space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Scenario Name</label>
                  <input
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/70 bg-navy-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500/70"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Notes (optional)</label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/70 bg-navy-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500/70"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cloud-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glowBlue disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Scenario'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
