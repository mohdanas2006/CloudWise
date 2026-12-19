'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, ShieldCheck, Activity, Database } from 'lucide-react';
import { PERSONAL_VARIANT } from '@/config/personalVariant';

const PAGE_TITLES = {
  '/': { title: 'Overview Dashboard', subtitle: 'Official ABES Cloud Hackathon 2026 · Cost & Elasticity Console' },
  '/dashboard': { title: 'Overview Dashboard', subtitle: 'Official ABES Cloud Hackathon 2026 · Cost & Elasticity Console' },
  '/advisor': { title: 'Cloud Service Model Advisor', subtitle: 'Transparent rule-based IaaS / PaaS / SaaS selector' },
  '/deployment': { title: 'Cloud Deployment Model Advisor', subtitle: 'Public, Private, Hybrid & Community Cloud evaluation' },
  '/calculator': { title: 'Cloud Cost Calculator', subtitle: '5-option monthly estimator using official ABES fictional rate card' },
  '/autoscaling': { title: 'Auto Scaling Simulator', subtitle: '70% target utilisation · Min 1 instance · 1-hour scale-up delay' },
  '/comparison': { title: '5-Option Cost Comparison', subtitle: 'On-Demand IaaS, Reserved IaaS, PaaS, SaaS & On-Premise' },
  '/scenarios': { title: 'Saved Scenarios', subtitle: 'Persistent PostgreSQL scenarios & side-by-side comparison' },
  '/how-we-decide': { title: 'How We Decide', subtitle: 'Every recommendation rule, formula & official ABES rate card' },
};

export default function Navbar({ onOpenMenu }) {
  const pathname = usePathname();
  const [health, setHealth] = useState({ status: 'checking', databaseConfigured: false });

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Health check failed'))))
      .then((data) => {
        if (active) {
          setHealth({
            status: data.status === 'ok' ? 'ok' : 'degraded',
            databaseConfigured: Boolean(data.databaseConfigured),
          });
        }
      })
      .catch(() => {
        if (active) setHealth({ status: 'offline', databaseConfigured: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const meta =
    pathname.startsWith('/scenario/')
      ? { title: 'Shared Scenario Report', subtitle: 'Persistent scenario snapshot loaded from PostgreSQL' }
      : PAGE_TITLES[pathname] || PAGE_TITLES['/dashboard'];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-700/40 bg-[#070d1d]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg border border-slate-700/50 bg-navy-800/80 p-2 text-slate-300 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden text-xs text-slate-400 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200 lg:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
          Roll #{PERSONAL_VARIANT.student.rollNumber}
        </div>

        <div
          className="hidden items-center gap-1.5 rounded-full border border-slate-700/60 bg-navy-850/90 px-3 py-1 text-xs font-medium md:flex"
          title="Whether DATABASE_URL is configured for Postgres scenario persistence"
        >
          <Database
            className={`h-3.5 w-3.5 ${
              health.databaseConfigured ? 'text-emerald-400' : 'text-amber-400'
            }`}
          />
          <span className="text-slate-300">
            {health.databaseConfigured ? 'DB Ready' : 'DB Unset'}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-navy-850/90 px-3 py-1 text-xs font-medium"
          title="Live status from GET /api/health"
        >
          <Activity
            className={`h-3.5 w-3.5 ${
              health.status === 'ok'
                ? 'text-emerald-400'
                : health.status === 'checking'
                  ? 'text-blue-400'
                  : 'text-rose-400'
            }`}
          />
          <span className="text-slate-300">
            {health.status === 'ok'
              ? 'API Healthy'
              : health.status === 'checking'
                ? 'Checking...'
                : 'API Offline'}
          </span>
        </div>
      </div>
    </header>
  );
}
