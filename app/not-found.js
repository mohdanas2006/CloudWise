import Link from 'next/link';
import { CloudOff, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="glass-card mx-auto my-12 flex max-w-lg flex-col items-center rounded-2xl p-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-700/60 bg-navy-800 text-slate-300">
        <CloudOff className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-2xl font-bold text-white">404 — Route Not Found</h2>
      <p className="mt-2 text-sm text-slate-400">
        The requested CloudWise view does not exist. Head back to the overview dashboard.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cloud-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glowBlue transition hover:brightness-110"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
