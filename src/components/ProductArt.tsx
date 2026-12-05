import type { Product } from "@/lib/types";
import { DEFAULT_ART } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Illustrated placeholder pack. These are not photos of real products: they are generic pack shapes
 * coloured per record so the catalogue looks alive without implying any real brand imagery.
 */
export function ProductArt({ product, className }: { product: Product; className?: string }) {
  if (product.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={product.image}
        alt={`Label photo for ${product.name}`}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }
  const art = product.art ?? DEFAULT_ART[product.category];
  const initial = (product.brand.trim()[0] ?? "N").toUpperCase();
  const { bg, pack, kind } = art;

  return (
    <svg
      viewBox="0 0 200 150"
      role="img"
      aria-label={`Illustration of a ${product.category.toLowerCase()} pack`}
      className={cn("h-full w-full", className)}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="200" height="150" fill={bg} />
      <circle cx="162" cy="30" r="46" fill="#ffffff" opacity="0.35" />
      <circle cx="30" cy="132" r="34" fill="#ffffff" opacity="0.28" />
      <ellipse cx="100" cy="138" rx="46" ry="5" fill="#000" opacity="0.1" />

      {kind === "pouch" && (
        <g>
          <rect x="62" y="20" width="76" height="114" rx="7" fill={pack} />
          <rect x="62" y="20" width="76" height="9" rx="4" fill="#000" opacity="0.18" />
          <rect x="62" y="125" width="76" height="9" rx="4" fill="#000" opacity="0.18" />
          <ellipse cx="100" cy="76" rx="25" ry="27" fill="#fff" opacity="0.94" />
          <text x="100" y="86" textAnchor="middle" fontSize="28" fontWeight="700" fill={pack} fontFamily="system-ui, sans-serif">
            {initial}
          </text>
          <rect x="74" y="108" width="52" height="4" rx="2" fill="#fff" opacity="0.7" />
        </g>
      )}

      {kind === "pillow" && (
        <g>
          <rect x="34" y="38" width="132" height="82" rx="16" fill={pack} />
          <rect x="34" y="38" width="9" height="82" rx="4" fill="#000" opacity="0.18" />
          <rect x="157" y="38" width="9" height="82" rx="4" fill="#000" opacity="0.18" />
          <circle cx="100" cy="79" r="26" fill="#fff" opacity="0.94" />
          <text x="100" y="89" textAnchor="middle" fontSize="28" fontWeight="700" fill={pack} fontFamily="system-ui, sans-serif">
            {initial}
          </text>
          <path d="M58 106c12-8 24-8 36 0s24 8 36 0" stroke="#fff" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
        </g>
      )}

      {kind === "bottle" && (
        <g>
          <rect x="88" y="10" width="24" height="16" rx="4" fill={pack} />
          <path d="M91 26h18v14c0 8 18 12 18 28v56c0 6-4 10-10 10H83c-6 0-10-4-10-10V68c0-16 18-20 18-28V26Z" fill={pack} opacity="0.9" />
          <rect x="73" y="68" width="54" height="40" fill="#fff" opacity="0.94" />
          <text x="100" y="97" textAnchor="middle" fontSize="26" fontWeight="700" fill={pack} fontFamily="system-ui, sans-serif">
            {initial}
          </text>
        </g>
      )}

      {kind === "carton" && (
        <g>
          <path d="M68 48 84 22h32l16 26Z" fill={pack} opacity="0.75" />
          <rect x="68" y="48" width="64" height="86" fill={pack} />
          <rect x="68" y="48" width="64" height="7" fill="#000" opacity="0.15" />
          <ellipse cx="100" cy="92" rx="22" ry="24" fill="#fff" opacity="0.94" />
          <text x="100" y="102" textAnchor="middle" fontSize="26" fontWeight="700" fill={pack} fontFamily="system-ui, sans-serif">
            {initial}
          </text>
        </g>
      )}

      {kind === "cup" && (
        <g>
          <path d="M64 58h72l-9 74H73Z" fill={pack} />
          <rect x="58" y="48" width="84" height="12" rx="5" fill="#fff" opacity="0.92" />
          <rect x="58" y="48" width="84" height="12" rx="5" fill={pack} opacity="0.25" />
          <ellipse cx="100" cy="94" rx="21" ry="20" fill="#fff" opacity="0.94" />
          <text x="100" y="103" textAnchor="middle" fontSize="24" fontWeight="700" fill={pack} fontFamily="system-ui, sans-serif">
            {initial}
          </text>
        </g>
      )}
    </svg>
  );
}
