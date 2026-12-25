import ReportView from "@/components/reports/ReportView";
import CompanyComparison from "@/components/reports/CompanyComparison";

export default function ReportsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8 print:max-w-none print:p-0" data-tour="pitch-reports">
      <header className="print:hidden">
        <h1 className="page-title">Reports</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          A board-ready summary of your score, financial exposure, top fixes, risk register and compliance readiness.
          Choose the sections, then download it as a PDF.
        </p>
      </header>
      <CompanyComparison />
      <ReportView />
    </div>
  );
}
