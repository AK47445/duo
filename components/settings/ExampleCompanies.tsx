"use client";

import { withBase } from "@/lib/basePath";
import { useEffect, useRef, useState } from "react";
import { Download, FileJson, Move } from "lucide-react";

const DRAG_TYPE = "application/x-breachmeter-example";

export const examples = [
  {
    file: "brightsmile-dental.json",
    name: "BrightSmile Dental Group",
    tag: "Score 29 · Critical",
    blurb: "48 staff and 22,000 patient records, run with an outside IT vendor. Few controls, shared logins, untested backups.",
  },
  {
    file: "northwind-saas.json",
    name: "Northwind Analytics",
    tag: "Score 74 · Moderate",
    blurb: "A SaaS company with strong cloud controls but 900,000 customer records. A good score can still mean a big dollar figure.",
  },
  {
    file: "lakeshore-credit-union.json",
    name: "Lakeshore Credit Union",
    tag: "Score 95 · Low",
    blurb: "A mature, regulated team with a rising score over six months. See what a short, mostly mitigated register looks like.",
  },
] as const;

/**
 * Example company files: drag one onto the page, click "Load it", or download it.
 * Your own exported .json files can be dropped anywhere on the page too.
 */
export default function ExampleCompanies({
  onLoad,
  gridClassName = "sm:grid-cols-2 2xl:grid-cols-3",
}: {
  onLoad: (text: string, fileName: string) => void;
  gridClassName?: string;
}) {
  const [dragging, setDragging] = useState(false);
  const onLoadRef = useRef(onLoad);
  useEffect(() => {
    onLoadRef.current = onLoad;
  });

  useEffect(() => {
    let depth = 0;
    const wants = (e: DragEvent) => {
      const t = e.dataTransfer?.types;
      return !!t && (Array.from(t).includes(DRAG_TYPE) || Array.from(t).includes("Files"));
    };
    const enter = (e: DragEvent) => {
      if (!wants(e)) return;
      depth++;
      setDragging(true);
    };
    const leave = () => {
      depth = Math.max(0, depth - 1);
      if (!depth) setDragging(false);
    };
    const over = (e: DragEvent) => {
      if (!wants(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    };
    const drop = async (e: DragEvent) => {
      depth = 0;
      setDragging(false);
      if (!wants(e)) return;
      e.preventDefault();
      const name = e.dataTransfer?.getData(DRAG_TYPE);
      if (name) {
        const res = await fetch(withBase(`/examples/${name}`));
        onLoadRef.current(await res.text(), name);
        return;
      }
      const file = e.dataTransfer?.files?.[0];
      if (file) onLoadRef.current(await file.text(), file.name);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, []);

  async function load(file: string) {
    const res = await fetch(withBase(`/examples/${file}`));
    onLoad(await res.text(), file);
  }

  return (
    <>
      <div className={`grid gap-3 ${gridClassName}`}>
        {examples.map((ex) => (
          <div
            key={ex.file}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "copy";
              e.dataTransfer.setData(DRAG_TYPE, ex.file);
              e.dataTransfer.setData("text/plain", ex.file);
              // Chrome and Edge: dragging the card to the desktop saves the file
              e.dataTransfer.setData("DownloadURL", `application/json:${ex.file}:${location.origin}${withBase(`/examples/${ex.file}`)}`);
            }}
            className="group flex cursor-grab flex-col rounded-lg border border-dashed border-line-strong bg-surface p-4 transition-colors hover:border-solid hover:border-ink active:cursor-grabbing"
          >
            <div className="flex items-start gap-3">
              <FileJson className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
              <div className="min-w-0">
                <p className="font-medium text-ink">{ex.name}</p>
                <p className="truncate font-mono text-xs text-faint">{ex.file}</p>
              </div>
            </div>
            <p className="mt-2 text-xs font-medium text-muted">{ex.tag}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{ex.blurb}</p>
            <div className="mt-auto flex items-center gap-4 pt-3 text-sm">
              <button onClick={() => load(ex.file)} className="font-medium text-ink underline underline-offset-2">
                Load it
              </button>
              <a href={withBase(`/examples/${ex.file}`)} download className="inline-flex items-center gap-1 text-muted hover:text-ink">
                <Download className="h-3.5 w-3.5" /> Download
              </a>
              <span className="ml-auto hidden items-center gap-1 text-xs text-faint sm:inline-flex" aria-hidden>
                <Move className="h-3.5 w-3.5" /> drag me
              </span>
            </div>
          </div>
        ))}
      </div>
      {dragging && (
        <div className="pointer-events-none fixed inset-3 z-[60] flex items-center justify-center rounded-2xl border-[3px] border-dashed border-accent bg-black/40 backdrop-blur-[2px]">
          <span className="rounded-xl bg-surface px-6 py-4 font-medium text-ink shadow-xl">Drop it to open this company</span>
        </div>
      )}
    </>
  );
}
