import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import SalesDemoTour from "@/components/tour/SalesDemoTour";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen bg-paper font-body text-ink-2 lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
      <Suspense>
        <SalesDemoTour />
      </Suspense>
    </div>
  );
}
