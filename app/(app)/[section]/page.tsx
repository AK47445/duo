import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Construction } from "lucide-react";
import { navItems } from "@/lib/demo-data";

// Sections that have their own page folder are excluded here.
const built = ["/dashboard", "/assessment", "/financial", "/register", "/consultant", "/compliance"];
const sections = navItems.filter((n) => !built.includes(n.href));

export function generateStaticParams() {
  return sections.map((n) => ({ section: n.href.slice(1) }));
}

async function SectionContent({ params }: { params: PageProps<"/[section]">["params"] }) {
  const { section } = await params;
  const item = sections.find((n) => n.href === `/${section}`);
  if (!item) notFound();

  return (
    <>
      <h1 className="text-2xl font-semibold text-white">{item.label}</h1>
      <div className="card mt-6 flex flex-col items-center gap-3 p-12 text-center">
        <Construction className="h-8 w-8 text-cyan-400" />
        <p className="text-slate-300">This module is coming in a later phase.</p>
        <p className="text-sm text-slate-500">See the roadmap in the README.</p>
      </div>
    </>
  );
}

// Reading the URL params happens inside Suspense so navigation stays instant.
export default function SectionPage({ params }: PageProps<"/[section]">) {
  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <Suspense fallback={<div className="card h-64 animate-pulse" />}>
        <SectionContent params={params} />
      </Suspense>
    </div>
  );
}
