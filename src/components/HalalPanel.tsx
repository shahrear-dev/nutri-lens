"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import { HALAL_STATUS, halalStatus } from "@/lib/halal";
import type { Product } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Modal } from "./Modal";

export function HalalPanel({ product }: { product: Product }) {
  const [zoom, setZoom] = useState(false);
  const status = halalStatus(product);
  const text = HALAL_STATUS[status];
  const h = product.halal;
  const verified = status === "verified";
  const checked = h?.lastChecked ? formatDate(h.lastChecked) : "Not recorded";

  return (
    <section aria-labelledby="halal-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 id="halal-title" className="text-2xl font-bold">
        Halal Label Information <span className="text-lg font-semibold text-brand-600">হালাল লেবেল তথ্য</span>
      </h2>
      <div data-halal={status} className="mt-3 rounded-2xl border border-brand-200 bg-brand-50 p-4">
        <p className="font-bold text-brand-900">{text.en}</p>
        <p className="font-semibold text-brand-700">{text.bn}</p>
        <p className="mt-2 text-[15px]">{text.explainEn}</p>
        <p className="mt-1 text-[15px] text-ink-soft">{text.explainBn}</p>
      </div>

      {product.verification !== "verified" && h && (
        <p className="mt-3 text-sm font-semibold text-ochre-700">
          {product.verification === "demo" ? "Demo data: this is not information about a real product." : "Unverified user submission."}
        </p>
      )}

      {h?.image && (
        <figure className="mt-3">
          <button type="button" onClick={() => setZoom(true)} className="block w-full max-w-xs overflow-hidden rounded-2xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={h.image} alt={`Packaging image offered as halal evidence for ${product.name}`} className="w-full object-contain" />
            <span className="flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-brand-800">
              <Expand className="h-4 w-4" aria-hidden="true" />
              Enlarge image · বড় করে দেখুন
            </span>
          </button>
          <figcaption className="mt-1 text-xs text-ink-mute">Packaging evidence</figcaption>
        </figure>
      )}

      {h && (
        <dl className="mt-3 space-y-1.5 text-sm">
          {(
            [
              ["Certification organization · সনদদাতা সংস্থা", h.organization || "Not identified"],
              ["Certificate reference · সনদ নম্বর", h.reference || "Not available"],
              ["Verification status · যাচাই", verified ? "Verified against certification evidence" : "Not independently verified"],
              ["Source / evidence · সূত্র", h.evidence || "Not recorded"],
              ["Last checked · সর্বশেষ দেখা", checked],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="text-ink-mute">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-3 text-xs text-ink-mute">
        Nutri-Lens does not certify products and never judges halal status from an ingredient list. Nutri-Lens কোনো পণ্যকে হালাল সনদ দেয় না।
      </p>

      {zoom && h?.image && (
        <Modal title="Packaging evidence" onClose={() => setZoom(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={h.image} alt={`Enlarged packaging image for ${product.name}`} className="w-full" />
        </Modal>
      )}
    </section>
  );
}
