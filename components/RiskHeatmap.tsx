"use client";

import { useState } from "react";
import { riskLevel } from "@/lib/demo-data";

type HeatmapRisk = { id: string; title: string; likelihood: number; impact: number; owner: string };

const levelStyle: Record<string, string> = {
  Critical: "bg-red-500/70 hover:bg-red-500/90",
  High: "bg-orange-500/60 hover:bg-orange-500/80",
  Medium: "bg-yellow-500/45 hover:bg-yellow-500/65",
  Low: "bg-emerald-500/35 hover:bg-emerald-500/55",
};

export default function RiskHeatmap({ risks, stacked = false }: { risks: HeatmapRisk[]; stacked?: boolean }) {
  const [selected, setSelected] = useState<{ l: number; i: number } | null>(null);
  const rows = [5, 4, 3, 2, 1]; // impact, top to bottom
  const cols = [1, 2, 3, 4, 5]; // likelihood

  const inCell = (l: number, i: number) => risks.filter((r) => r.likelihood === l && r.impact === i);
  const shown = selected ? inCell(selected.l, selected.i) : [];

  return (
    <div className={`flex flex-col gap-5 ${stacked ? "" : "lg:flex-row"}`}>
      <div className="flex gap-2">
        <div className="flex items-center">
          <span className="rotate-180 whitespace-nowrap text-xs text-slate-500 [writing-mode:vertical-rl]">Impact →</span>
        </div>
        <div>
          <div className="grid grid-cols-5 gap-1.5">
            {rows.map((i) =>
              cols.map((l) => {
                const count = inCell(l, i).length;
                const level = riskLevel(l, i);
                const isSel = selected?.l === l && selected?.i === i;
                return (
                  <button
                    key={`${l}-${i}`}
                    onClick={() => setSelected(isSel ? null : { l, i })}
                    className={`flex h-12 w-12 items-center justify-center rounded-md text-sm font-semibold text-white transition ${
                      levelStyle[level]
                    } ${isSel ? "ring-2 ring-cyan-300" : ""}`}
                    aria-label={`Likelihood ${l}, impact ${i}: ${count} risks (${level})`}
                  >
                    {count || ""}
                  </button>
                );
              })
            )}
          </div>
          <p className="mt-2 text-center text-xs text-slate-500">Likelihood →</p>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        {selected ? (
          <>
            <p className="mb-2 text-sm text-slate-300">
              Likelihood {selected.l} × Impact {selected.i}{" "}
              <span className="text-slate-500">({riskLevel(selected.l, selected.i)})</span>
            </p>
            {shown.length ? (
              <ul className="space-y-2">
                {shown.map((r) => (
                  <li key={r.id} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm">
                    <span className="mr-2 font-mono text-xs text-cyan-400">{r.id}</span>
                    <span className="text-slate-200">{r.title}</span>
                    <span className="block text-xs text-slate-500">Owner: {r.owner}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No risks in this cell.</p>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">Click a cell to see the risks in it.</p>
        )}
      </div>
    </div>
  );
}
