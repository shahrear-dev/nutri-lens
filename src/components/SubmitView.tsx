"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductForm } from "./ProductForm";
import { Notice, PageHeader } from "./Feedback";
import { VerificationBadge } from "./Badges";
import { emptyForm } from "@/lib/productForm";
import { formatDate } from "@/lib/utils";

export function SubmitView() {
  const router = useRouter();
  const params = useSearchParams();
  const { findByBarcode, addSubmission, submissions, removeSubmission, toast, ready } = useApp();
  const barcode = (params.get("barcode") ?? "").replace(/\D/g, "").slice(0, 14);

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="Submit a product"
        titleBn="নতুন পণ্য যোগ করুন"
        description="Know a product that isn't here? Add it from the label so others can understand it too."
      />

      <Notice className="mt-6" title="How community submissions work">
        New products are marked <strong>Pending verification</strong> until their values are checked against the real label. In this
        demo they are saved only in your browser and are never sent anywhere.
      </Notice>

      <div className="mt-8">
        <ProductForm
          key={barcode}
          initial={emptyForm({ barcode })}
          origin="community"
          source="Community submission (demo mode, saved in this browser). Not yet checked against the real label."
          submitLabel="Submit for verification"
          barcodeTaken={(code) => Boolean(findByBarcode(code))}
          onSubmit={(p) => {
            addSubmission(p);
            toast("Submitted. It is marked pending verification.", "success");
            router.push(`/products/${p.id}`);
          }}
        />
      </div>

      {ready && submissions.length > 0 && (
        <section aria-labelledby="mine-title" className="mt-16 border-t-[6px] border-brand-950 pt-6">
          <h2 id="mine-title" className="text-2xl font-bold">
            Your submissions
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-3xl border border-line bg-white">
            {submissions.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <Link href={`/products/${p.id}`} className="font-semibold hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-sm text-ink-soft">
                    {p.brand} · added {formatDate(p.lastUpdated)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <VerificationBadge status={p.verification} />
                  <button
                    type="button"
                    onClick={() => {
                      removeSubmission(p.id);
                      toast(`Removed ${p.name}`, "info");
                    }}
                    aria-label={`Remove ${p.name}`}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line text-ochre-700 hover:bg-ochre-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
