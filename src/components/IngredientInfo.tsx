"use client";

import type { GlossaryEntry } from "@/data/glossary";
import { Modal } from "./Modal";

export function IngredientModal({ entry, fallbackName, onClose }: { entry: GlossaryEntry | null; fallbackName: string; onClose: () => void }) {
  const title = entry ? entry.name : fallbackName;
  return (
    <Modal title={title} onClose={onClose}>
      {entry ? (
        <dl className="space-y-4 text-[15px]">
          {(
            [
              ["Additive number", entry.code ? `INS ${entry.code} (E${entry.code})` : "Not an additive number in this dictionary"],
              ["বাংলা নাম", entry.bn],
              ["বাংলা ব্যাখ্যা", entry.explainBn],
              ["Simple explanation", entry.explainEn],
              ["Common function in food · কাজ", entry.purpose],
              ["Commonly found in · যেখানে থাকে", entry.usedIn],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-ink-mute">{k}</dt>
              <dd className="font-medium leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-[15px] text-ink-soft">
          Information unavailable. This ingredient is not in the Nutri-Lens dictionary yet, so no explanation is given.
          <span className="mt-1 block">এই উপাদানের তথ্য এখনো আমাদের কাছে নেই।</span>
        </p>
      )}
      <p className="mt-5 border-t border-line pt-3 text-xs text-ink-mute">General information about the ingredient, not health advice.</p>
    </Modal>
  );
}
