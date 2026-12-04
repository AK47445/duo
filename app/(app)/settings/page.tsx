import SettingsPanel from "@/components/settings/SettingsPanel";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="page-title">Settings</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          Your company details, the AI consultant, and the data saved in this browser.
        </p>
      </header>
      <SettingsPanel />
    </div>
  );
}
