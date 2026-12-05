import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonClasses } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-brand-700">
        <SearchX className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-4xl font-extrabold">That page doesn't exist</h1>
      <p className="mx-auto mt-2 max-w-md text-ink-soft">The link may be mistyped or out of date. Head back to the start or browse products.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses("primary", "md")}>
          Go home
        </Link>
        <Link href="/explore" className={buttonClasses("outline", "md")}>
          Explore products
        </Link>
      </div>
    </div>
  );
}
