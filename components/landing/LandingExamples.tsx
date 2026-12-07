"use client";

import { withBase } from "@/lib/basePath";
import { useState } from "react";
import ExampleCompanies from "@/components/settings/ExampleCompanies";
import { loadWorkspaceFile } from "@/lib/workspaceFile";

/** The example companies on the landing page: drag one in, or click, and the dashboard opens with it. */
export default function LandingExamples() {
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <ExampleCompanies
        gridClassName="md:grid-cols-3"
        onLoad={(text, name) => {
          const err = loadWorkspaceFile(text, name);
          if (err === "") return;
          if (err) return setError(err);
          // A full page load, so the dashboard reads the newly saved data.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = withBase("/dashboard");
        }}
      />
      {error && <p className="mt-3 text-sm text-red-700">Couldn&apos;t load it: {error}.</p>}
    </div>
  );
}
