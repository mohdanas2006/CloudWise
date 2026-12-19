import { cn } from '@/lib/format';

const ACCENT_STYLES = {
  blue: 'from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/25',
  violet: 'from-violet-500/20 to-violet-600/5 text-violet-400 border-violet-500/25',
  cyan: 'from-cyan-500/20 to-cyan-600/5 text-cyan-400 border-cyan-500/25',
  emerald: 'from-emerald-500/20 to-emerald-600/5 text-emerald-400 border-emerald-500/25',
  amber: 'from-amber-500/20 to-amber-600/5 text-amber-400 border-amber-500/25',
  rose: 'from-rose-500/20 to-rose-600/5 text-rose-400 border-rose-500/25',
};

export default function DashboardCard({
  title,
  value,
  subtitle,
  badge,
  icon: Icon,
  accent = 'blue',
  className,
  children,
}) {
  return (
    <div className={cn('glass-card glass-card-hover rounded-2xl p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-white tabular-nums sm:text-[26px]">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br',
              ACCENT_STYLES[accent] || ACCENT_STYLES.blue
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {badge && (
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-slate-700/60 bg-navy-800/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
            {badge}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
