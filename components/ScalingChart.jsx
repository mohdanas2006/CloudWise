'use client';

import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  return (
    <div className="max-w-xs rounded-xl border border-slate-700/70 bg-[#0b132b]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-white">{label}</p>
        {row.slaBreach && (
          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
            SLA BREACH
          </span>
        )}
      </div>
      <div className="mt-1.5 space-y-0.5 text-slate-300">
        <p>
          Traffic: <span className="font-mono font-semibold text-blue-300">{row.rps} req/s</span>
        </p>
        <p>
          Safe Cap (70%): <span className="font-mono text-cyan-300">{row.safeCapacityRps} req/s</span>
        </p>
        <p>
          Active Instances: <span className="font-mono font-semibold text-violet-300">{row.activeInstances}</span>
        </p>
        <p>
          Instances Needed: <span className="font-mono text-emerald-300">{row.instancesNeeded}</span>
        </p>
        <p>
          Fixed Peak: <span className="font-mono text-rose-300">{row.fixedPeakInstances}</span>
        </p>
        <p>
          Hourly Cost: <span className="font-mono text-amber-300">₹{row.hourlyCost}</span>
        </p>
      </div>
      {row.bootingInstances > 0 && (
        <p className="mt-1 text-[11px] text-amber-300">
          +{row.bootingInstances} booting (ready next hour)
        </p>
      )}
    </div>
  );
}

function getBarColor(row) {
  if (row.slaBreach) return '#F43F5E'; // Red for SLA breach
  if (row.action === 'SCALE_DOWN') return '#10B981'; // Emerald for scale down
  if (row.activatedNow > 0) return '#F59E0B'; // Amber when new instance just came online
  return '#8B5CF6'; // Violet steady
}

export default function ScalingChart({
  timeline = [],
  fixedPeakInstances = 1,
  mode = 'rps',
  height = 280,
}) {
  if (!timeline || timeline.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-700/60 text-sm text-slate-500"
        style={{ height }}
      >
        No simulation timeline available.
      </div>
    );
  }

  if (mode === 'instances') {
    const maxY = Math.max(fixedPeakInstances + 1, 3);
    return (
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <ComposedChart data={timeline} margin={{ top: 12, right: 16, left: -12, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
              tickLine={false}
              interval={2}
            />
            <YAxis
              domain={[0, maxY]}
              allowDecimals={false}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139,92,246,0.08)' }} />
            <Legend wrapperStyle={{ fontSize: 11, color: '#cbd5e1' }} />
            <ReferenceLine
              y={fixedPeakInstances}
              stroke="#F43F5E"
              strokeDasharray="5 4"
              label={{
                value: `Fixed Peak: ${fixedPeakInstances}`,
                fill: '#FDA4AF',
                fontSize: 10,
                position: 'insideTopRight',
              }}
            />
            <Bar name="Active Serving" dataKey="activeInstances" radius={[5, 5, 0, 0]} maxBarSize={24}>
              {timeline.map((row, idx) => (
                <Cell key={`inst-${idx}`} fill={getBarColor(row)} />
              ))}
            </Bar>
            <Line
              name="Needed (70% target)"
              type="stepAfter"
              dataKey="instancesNeeded"
              stroke="#22D3EE"
              strokeWidth={2.5}
              dot={{ r: 2.5, fill: '#22D3EE' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ComposedChart data={timeline} margin={{ top: 12, right: 16, left: -6, bottom: 4 }}>
          <defs>
            <linearGradient id="rpsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
            tickLine={false}
            interval={2}
          />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, color: '#cbd5e1' }} />
          <Area
            name="Traffic (req/s)"
            type="monotone"
            dataKey="rps"
            stroke="#60A5FA"
            strokeWidth={2.5}
            fill="url(#rpsGrad)"
            dot={(props) => {
              const { cx, cy, payload } = props;
              if (!payload?.slaBreach) return null;
              return (
                <circle
                  key={`breach-${payload.hour}`}
                  cx={cx}
                  cy={cy}
                  r={5}
                  fill="#F43F5E"
                  stroke="#fff"
                  strokeWidth={1.5}
                />
              );
            }}
          />
          <Line
            name="Safe Capacity (70%)"
            type="stepAfter"
            dataKey="safeCapacityRps"
            stroke="#10B981"
            strokeWidth={2}
            strokeDasharray="4 3"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
