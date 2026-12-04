import AssessmentWizard from "@/components/assessment/AssessmentWizard";

export default function AssessmentPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-white">Risk assessment</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Answer 19 questions about your security controls. RiskLens scores each answer by how critical the control
          is, works out which threats you&apos;re most exposed to, and ranks what to fix first. Answers are saved in
          this browser only.
        </p>
      </header>
      <AssessmentWizard />
    </div>
  );
}
