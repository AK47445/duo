import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen bg-paper font-body text-ink-2">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
