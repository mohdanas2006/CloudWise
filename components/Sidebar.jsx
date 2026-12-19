'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Layers,
  Globe,
  Calculator,
  Activity,
  GitCompare,
  BookmarkCheck,
  BookOpenCheck,
  Cloud,
  X,
} from 'lucide-react';
import { cn } from '@/lib/format';
import { PERSONAL_VARIANT } from '@/config/personalVariant';

export const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, unit: 'All' },
  { href: '/advisor', label: 'Service Advisor', icon: Layers, unit: 'Unit 1–2' },
  { href: '/deployment', label: 'Deployment Advisor', icon: Globe, unit: 'Unit 1' },
  { href: '/calculator', label: 'Cost Calculator', icon: Calculator, unit: 'Unit 2–3' },
  { href: '/autoscaling', label: 'Auto Scaling', icon: Activity, unit: 'Unit 2–3' },
  { href: '/comparison', label: 'Cost Comparison', icon: GitCompare, unit: '5 Models' },
  { href: '/scenarios', label: 'Saved Scenarios', icon: BookmarkCheck, unit: 'Postgres' },
  { href: '/how-we-decide', label: 'How We Decide', icon: BookOpenCheck, unit: 'Rules' },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === '/dashboard') {
      return pathname === '/' || pathname === '/dashboard';
    }
    if (href === '/scenarios') {
      return pathname === '/scenarios' || pathname.startsWith('/scenario/');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-700/40 bg-[#080e1f]/95 backdrop-blur-xl transition-transform duration-200 ease-out lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-700/40 px-5">
          <Link href="/dashboard" className="flex items-center gap-3" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cloud-gradient shadow-glowBlue">
              <Cloud className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white">CloudWise</div>
              <div className="text-[11px] font-medium text-blue-300/80">Service & Cost Advisor</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Cloud Console
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'border border-blue-500/35 bg-gradient-to-r from-blue-600/25 via-indigo-600/15 to-violet-600/10 text-white shadow-glowBlue'
                    : 'border border-transparent text-slate-400 hover:border-slate-700/50 hover:bg-navy-800/70 hover:text-slate-100'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4 transition-colors',
                      active ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-300'
                    )}
                  />
                  {item.label}
                </span>
                <span
                  className={cn(
                    'rounded-md px-1.5 py-0.5 text-[10px] font-semibold',
                    active
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-navy-800/80 text-slate-500 group-hover:text-slate-400'
                  )}
                >
                  {item.unit}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-700/40 p-4">
          <div className="rounded-xl border border-indigo-500/25 bg-gradient-to-br from-navy-800/90 to-indigo-950/50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                Student Label
              </span>
              <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-xs font-bold text-indigo-200">
                Roll #{PERSONAL_VARIANT.student.rollNumber}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {PERSONAL_VARIANT.student.institution}
              <br />
              Cloud Hackathon 2026 · {PERSONAL_VARIANT.student.variantId}
            </p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-emerald-200">Official Rate Card Active</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
