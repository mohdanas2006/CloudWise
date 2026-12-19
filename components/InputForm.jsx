'use client';

import { cn } from '@/lib/format';

export function SelectField({ label, value, onChange, options, helperText, name }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-xs font-semibold text-slate-300">
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-700/70 bg-navy-950/90 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/20"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-navy-950 text-slate-100">
            {opt.label}
          </option>
        ))}
      </select>
      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
    </div>
  );
}

export function NumberField({ label, value, onChange, min, max, step = 1, unit, helperText, name }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={name} className="block text-xs font-semibold text-slate-300">
          {label}
        </label>
        {unit && <span className="font-mono text-[11px] text-slate-400">{unit}</span>}
      </div>
      <input
        id={name}
        name={name}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const parsed = e.target.value === '' ? 0 : Number(e.target.value);
          onChange(Number.isFinite(parsed) ? parsed : 0);
        }}
        className="w-full rounded-xl border border-slate-700/70 bg-navy-950/90 px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums outline-none transition focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/20"
      />
      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
    </div>
  );
}

export function ToggleField({ label, description, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition',
        checked
          ? 'border-blue-500/45 bg-blue-500/10'
          : 'border-slate-700/60 bg-navy-950/70 hover:border-slate-600'
      )}
    >
      <div>
        <p className="text-xs font-semibold text-slate-200">{label}</p>
        {description && <p className="mt-0.5 text-[11px] text-slate-400">{description}</p>}
      </div>
      <span
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-blue-500' : 'bg-slate-700'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-4 mt-0.5' : 'translate-x-0.5 mt-0.5'
          )}
        />
      </span>
    </button>
  );
}

export function PrimaryButton({ children, loading = false, className, type = 'submit', onClick, disabled }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cloud-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glowBlue transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
    >
      {loading ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          Processing...
        </>
      ) : (
        children
      )}
    </button>
  );
}
