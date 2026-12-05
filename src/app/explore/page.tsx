import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreView } from "@/components/ExploreView";
import { SkeletonGrid } from "@/components/Feedback";

export const metadata: Metadata = {
  title: "Explore products",
  description: "Search and filter the Nutri-Lens catalogue of packaged food. Sample records are demo data.",
};

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-10">
          <SkeletonGrid count={6} />
        </div>
      }
    >
      <ExploreView />
    </Suspense>
  );
}
