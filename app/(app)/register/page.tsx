import RiskRegister from "@/components/register/RiskRegister";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8" data-tour="pitch-register">
      <header>
        <h1 className="page-title">Risk register</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          Every known risk with its likelihood, impact, owner and status. Add risks by hand or import the gaps from
          your assessment. Saved in this browser, and to your account when you sign in.
        </p>
      </header>
      <RiskRegister />
    </div>
  );
}
