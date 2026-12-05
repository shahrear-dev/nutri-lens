"use client";

import { useEffect, useState } from "react";
import { FileDown } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductArt } from "./ProductArt";
import { createReport } from "@/lib/report";
import type { Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";

const MAX = 6;

/** Image URL for the report: the uploaded photo, or the on-screen pack drawing turned into a data URL. */
function artUrl(p: Product, holder: Element | null): string | null {
  if (p.image) return p.image;
  const svg = holder?.querySelector("svg");
  if (!svg) return null;
  const copy = svg.cloneNode(true) as SVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", "400");
  copy.setAttribute("height", "300");
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}

export function ReportBuilder({ preselected }: { preselected: string[] }) {
  const { products, toast } = useApp();
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const pre = preselected.filter(Boolean).join(",");

  useEffect(() => {
    if (pre) setIds((s) => Array.from(new Set([...pre.split(","), ...s])).slice(0, MAX));
  }, [pre]);

  const chosen = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
  const toggle = (id: string) => setIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < MAX ? [...s, id] : s));

  const download = async () => {
    setBusy(true);
    try {
      const art: Record<string, string> = {};
      for (const p of chosen) {
        const url = artUrl(p, document.querySelector(`[data-art="${p.id}"]`));
        if (url) art[p.id] = url;
      }
      const bytes = await createReport(chosen, art);
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "nutri-lens-comparison.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast("PDF report created");
    } catch (err) {
      console.error(err);
      toast("The PDF could not be created in this browser. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="report-title" className="mt-12 rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 id="report-title" className="text-2xl font-bold">
        PDF comparison report <span className="text-lg font-semibold text-brand-600">পিডিএফ প্রতিবেদন</span>
      </h2>
      <p className="mt-1 text-[15px] text-ink-soft">Choose 2 to {MAX} products. The report is made on your device.</p>
      <div className="mt-4 grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line p-3 text-sm has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
            <input type="checkbox" className="h-4 w-4 accent-brand-900" value={p.id} checked={ids.includes(p.id)} disabled={!ids.includes(p.id) && ids.length >= MAX} onChange={() => toggle(p.id)} />
            <span>
              <span className="block font-semibold">{p.name}</span>
              <span className="text-ink-mute">{p.brand} · {p.category}</span>
            </span>
          </label>
        ))}
      </div>
      <div hidden>
        {chosen.map((p) => (
          <span key={p.id} data-art={p.id}><ProductArt product={p} /></span>
        ))}
      </div>
      <button type="button" onClick={download} disabled={busy || chosen.length < 2} className={buttonClasses("primary", "md", "mt-4")}>
        <FileDown className="h-4 w-4" aria-hidden="true" />
        {busy ? "Creating PDF…" : `Download PDF (${chosen.length} selected)`}
      </button>
    </section>
  );
}
