import FinancialCalculator from "@/components/financial/FinancialCalculator";

export default function FinancialPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-white">Financial exposure</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Turns your risk assessment into dollars: what each threat could cost per year, and which security fixes
          pay for themselves.
        </p>
      </header>
      <FinancialCalculator />
    </div>
  );
}
