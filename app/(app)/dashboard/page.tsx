import LiveOverview from "@/components/LiveOverview";
import RegisterOverview from "@/components/RegisterOverview";

export default function Overview() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <LiveOverview />
      <RegisterOverview />
    </div>
  );
}
