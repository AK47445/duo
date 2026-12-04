"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type TrendPoint = { label: string; score: number };

export default function ScoreTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-ink)" stopOpacity={0.12} />
              <stop offset="100%" stopColor="var(--color-ink)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgb(0_0_0/0.08)" vertical={false} />
          <XAxis dataKey="label" stroke="var(--color-faint)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis domain={[0, 100]} stroke="var(--color-faint)" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-line)", borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: "var(--color-muted)" }}
            itemStyle={{ color: "var(--color-ink)" }}
          />
          <Area
            type="monotone"
            dataKey="score"
            name="Security score"
            stroke="var(--color-ink)"
            strokeWidth={2}
            fill="url(#scoreFill)"
            dot={{ r: 3, fill: "var(--color-ink)", strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
