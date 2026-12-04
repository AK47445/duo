import AssessmentWizard from "@/components/assessment/AssessmentWizard";

export default function AssessmentPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="page-title">Risk assessment</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          Answer 19 questions about your security controls. Breachmeter scores each answer by how critical the control
          is, works out which threats you&apos;re most exposed to, and ranks what to fix first. Answers are saved in
          this browser only.
        </p>
      </header>
      <AssessmentWizard />
    </div>
  );
}
