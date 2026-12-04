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
              <stop offset="0%" stopColor="#161615" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#161615" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(22,22,21,0.08)" vertical={false} />
          <XAxis dataKey="label" stroke="#8c8b85" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis domain={[0, 100]} stroke="#8c8b85" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#ffffff", border: "1px solid #e2e0da", borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: "#6b6a65" }}
            itemStyle={{ color: "#161615" }}
          />
          <Area
            type="monotone"
            dataKey="score"
            name="Security score"
            stroke="#161615"
            strokeWidth={2}
            fill="url(#scoreFill)"
            dot={{ r: 3, fill: "#161615", strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
