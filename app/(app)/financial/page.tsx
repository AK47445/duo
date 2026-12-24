import FinancialCalculator from "@/components/financial/FinancialCalculator";

export default function FinancialPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8" data-tour="pitch-financial">
      <header>
        <h1 className="page-title">Financial exposure</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          Turns your risk assessment into dollars: what each threat could cost per year, and which security fixes
          pay for themselves.
        </p>
      </header>
      <FinancialCalculator />
    </div>
  );
}
