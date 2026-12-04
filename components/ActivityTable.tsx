import type { Activity } from "@/lib/demo-data";

const statusStyle = {
  Resolved: "bg-emerald-500/15 text-emerald-300",
  "In progress": "bg-amber-500/15 text-amber-300",
  Open: "bg-red-500/15 text-red-300",
};

export default function ActivityTable({ items }: { items: Activity[] }) {
  const recentActivity = items.slice(0, 8);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="pb-3 font-medium">Date</th>
            <th className="pb-3 font-medium">Event</th>
            <th className="pb-3 font-medium">Category</th>
            <th className="pb-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {recentActivity.map((a, i) => (
            <tr key={`${i}-${a.date}-${a.event}`}>
              <td className="py-3 pr-4 whitespace-nowrap tabular-nums text-slate-400">{a.date}</td>
              <td className="py-3 pr-4 text-slate-200">{a.event}</td>
              <td className="py-3 pr-4 text-slate-400">{a.category}</td>
              <td className="py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[a.status]}`}>{a.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
