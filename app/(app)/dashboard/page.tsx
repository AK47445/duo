import LiveOverview from "@/components/LiveOverview";
import RiskHeatmap from "@/components/RiskHeatmap";
import ActivityTable from "@/components/ActivityTable";

const demoTag = (
  <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-300">Sample data</span>
);

export default function Overview() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <LiveOverview />

      <section className="card p-5">
        <div className="flex items-center gap-2">
          <h2 className="font-medium text-white">Risk heatmap</h2>
          {demoTag}
        </div>
        <p className="mb-4 text-xs text-slate-500">5 × 5 likelihood vs. impact from the risk register</p>
        <RiskHeatmap />
      </section>

      <section className="card p-5">
        <div className="mb-4 flex items-center gap-2">
          <h2 className="font-medium text-white">Recent security activity</h2>
          {demoTag}
        </div>
        <ActivityTable />
      </section>
    </div>
  );
}
