import { Suspense } from "react";
import LiveOverview from "@/components/LiveOverview";
import RegisterOverview from "@/components/RegisterOverview";
import GuidedTour from "@/components/tour/GuidedTour";

export default function Overview() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <LiveOverview />
      <RegisterOverview />
      <Suspense>
        <GuidedTour />
      </Suspense>
    </div>
  );
}
