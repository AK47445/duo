import ComplianceTracker from "@/components/compliance/ComplianceTracker";

export default function CompliancePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-white">Compliance readiness</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          How your assessment answers line up with NIST CSF 2.0, ISO 27001 and SOC 2. Click a requirement to see the
          evidence behind it and what would close the gap.
        </p>
      </header>
      <ComplianceTracker />
    </div>
  );
}
