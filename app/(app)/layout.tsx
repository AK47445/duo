import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen bg-[#070e1c] font-sans text-slate-200">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
