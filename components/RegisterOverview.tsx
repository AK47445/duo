"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import RiskHeatmap from "@/components/RiskHeatmap";
import ActivityTable from "@/components/ActivityTable";
import { isActive, useRegister } from "@/lib/register";

/** Dashboard sections that read from the risk register. */
export default function RegisterOverview() {
  const { loaded, risks, activity } = useRegister();
  if (!loaded) return <div className="card h-64 animate-pulse" />;
  const active = risks.filter(isActive);

  return (
    <>
      <section className="card p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-medium text-white">Risk heatmap</h2>
            <p className="text-xs text-slate-500">{active.length} active risks from the risk register</p>
          </div>
          <Link href="/register" className="flex items-center gap-1 text-sm text-cyan-300 hover:underline">
            Manage risks <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-4">
          <RiskHeatmap risks={active} />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 font-medium text-white">Recent security activity</h2>
        <ActivityTable items={activity} />
      </section>
    </>
  );
}
