'use client';

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatCurrency } from '@/lib/format';

function DarkTooltip({ active, payload, label, currencySymbol, currency }) {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-xl border border-slate-700/70 bg-[#0b132b]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">{label || entry.name}</p>
      <p className="mt-1 font-mono text-blue-300 tabular-nums">
        {formatCurrency(entry.value, currencySymbol, currency)}
      </p>
    </div>
  );
}

export default function CostChart({
  data = [],
  currencySymbol = '₹',
  currency = 'INR',
  variant = 'donut',
  height = 280,
}) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-700/60 text-sm text-slate-500"
        style={{ height }}
      >
        No cost breakdown data available.
      </div>
    );
  }

  if (variant === 'bar') {
    return (
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${currencySymbol}${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(59,130,246,0.08)' }}
              content={<DarkTooltip currencySymbol={currencySymbol} currency={currency} />}
            />
            <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={54}>
              {data.map((entry, idx) => (
                <Cell key={`bar-${idx}`} fill={entry.color || '#3B82F6'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="w-full sm:w-3/5" style={{ height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="58%"
              outerRadius="85%"
              paddingAngle={3}
              stroke="rgba(6,10,22,0.8)"
              strokeWidth={2}
            >
              {data.map((entry, idx) => (
                <Cell key={`slice-${idx}`} fill={entry.color || '#3B82F6'} />
              ))}
            </Pie>
            <Tooltip content={<DarkTooltip currencySymbol={currencySymbol} currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full space-y-2.5 sm:w-2/5">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-2 text-slate-300">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="font-mono font-medium text-white tabular-nums">
              {formatCurrency(item.value, currencySymbol, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
