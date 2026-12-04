import RiskRegister from "@/components/register/RiskRegister";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-white">Risk register</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Every known risk with its likelihood, impact, owner and status. Add risks by hand or import the gaps from
          your assessment. Saved in this browser only.
        </p>
      </header>
      <RiskRegister />
    </div>
  );
}
