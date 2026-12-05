/** Draws the comparison report on A4 canvases in the browser and packs them into a downloadable PDF. */
import { findIngredients } from "@/data/glossary";
import { formatAmount, forPack, packServings, packSize, teaspoons } from "./nutrition";
import { buildPdf, type PageImage } from "./pdf";
import { NUTRIENTS, type Product } from "./types";
import { formatDate } from "./utils";

export const REPORT_DISCLAIMER =
  "This report provides informational summaries based on available product label data. It is not medical advice or a product safety certification. Always verify information on the original packaging.";

const W = 1240;
const H = 1754;
const M = 80;
const INK = "#10261d";
const MUTE = "#55675e";
const BRAND = "#0b3326";

export const verificationText = (p: Product) =>
  p.verification === "demo" ? "Demo data (invented)" : p.verification === "pending" ? "Unverified (pending)" : "Verified";

function load(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** `art` maps product id to an image URL (uploaded photo or the drawn pack illustration). */
export async function createReport(products: Product[], art: Record<string, string>): Promise<Uint8Array> {
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  await Promise.all([400, 700].map((w) => document.fonts.load(`${w} 24px ${family}`, "Nutri বাংলা").catch(() => [])));
  await document.fonts.ready;

  const canvases: HTMLCanvasElement[] = [];
  let ctx!: CanvasRenderingContext2D;
  let y = 0;

  const font = (size: number, bold = false) => (ctx.font = `${bold ? 700 : 400} ${size}px ${family}`);
  const newPage = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = "top";
    ctx.fillStyle = BRAND;
    ctx.fillRect(0, 0, W, 16);
    font(34, true);
    ctx.fillText("Nutri-Lens", M, 44);
    font(20);
    ctx.fillStyle = MUTE;
    ctx.fillText("Product comparison report · পণ্য তুলনা প্রতিবেদন", M + 220, 56);
    canvases.push(c);
    y = 120;
  };
  const room = (need: number) => {
    if (y + need > H - 190) newPage();
  };
  const wrap = (text: string, width: number): string[] => {
    const lines: string[] = [];
    let line = "";
    for (let word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= width) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      // break a single word that is wider than the column
      while (ctx.measureText(word).width > width && word.length > 1) {
        let n = word.length - 1;
        while (n > 1 && ctx.measureText(word.slice(0, n)).width > width) n--;
        lines.push(word.slice(0, n));
        word = word.slice(n);
      }
      line = word;
    }
    if (line) lines.push(line);
    return lines;
  };
  const paragraph = (text: string, size = 22, color = INK, bold = false) => {
    font(size, bold);
    const lines = wrap(text, W - M * 2);
    for (const l of lines) {
      room(size * 1.5);
      font(size, bold);
      ctx.fillStyle = color;
      ctx.fillText(l, M, y);
      y += size * 1.5;
    }
  };
  /** `need` keeps a heading on the same page as the table under it. */
  const heading = (text: string, need = 520) => {
    room(need);
    y += 22;
    ctx.fillStyle = BRAND;
    ctx.fillRect(M, y, W - M * 2, 4);
    y += 18;
    paragraph(text, 30, BRAND, true);
    y += 8;
  };

  /** `cells[0]` is the row label, followed by one cell per product. */
  const row = (cells: string[], bold = false, shade = false) => {
    const labelW = 270;
    const colW = (W - M * 2 - labelW) / (cells.length - 1);
    font(21, bold);
    const wrapped = cells.map((c, i) => {
      font(21, bold || i === 0);
      return wrap(c, (i === 0 ? labelW : colW) - 20);
    });
    const h = Math.max(...wrapped.map((l) => l.length)) * 30 + 18;
    room(h);
    if (shade) {
      ctx.fillStyle = "#e9f4ed";
      ctx.fillRect(M, y, W - M * 2, h);
    }
    let x = M;
    wrapped.forEach((lines, i) => {
      font(21, bold || i === 0);
      ctx.fillStyle = INK;
      lines.forEach((l, k) => ctx.fillText(l, x + 10, y + 9 + k * 30));
      x += i === 0 ? labelW : colW;
    });
    y += h;
    ctx.fillStyle = "#cfdcd4";
    ctx.fillRect(M, y, W - M * 2, 1);
  };

  newPage();
  paragraph(`Generated ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${products.length} products`, 22, MUTE);
  if (products.some((p) => p.verification !== "verified")) {
    y += 8;
    paragraph("This report includes demo or unverified records. Do not rely on them for purchasing, dietary or allergy decisions.", 22, "#8a4b08", true);
  }

  // three products per table keeps the text large enough to read on a phone
  const groups: Product[][] = [];
  for (let i = 0; i < products.length; i += 3) groups.push(products.slice(i, i + 3));

  for (const group of groups) {
    const images = await Promise.all(group.map((p) => (art[p.id] ? load(art[p.id]) : Promise.resolve(null))));
    const labelW = 270;
    const colW = (W - M * 2 - labelW) / group.length;
    heading("Products · পণ্য", 620);
    room(230);
    images.forEach((img, i) => {
      const x = M + labelW + i * colW + 10;
      const boxW = Math.min(colW - 20, 260);
      ctx.fillStyle = "#eef4f0";
      ctx.fillRect(x, y, boxW, 195);
      if (img && img.width && img.height) {
        const s = Math.min(boxW / img.width, 195 / img.height);
        ctx.drawImage(img, x + (boxW - img.width * s) / 2, y + (195 - img.height * s) / 2, img.width * s, img.height * s);
      } else {
        font(20);
        ctx.fillStyle = MUTE;
        ctx.fillText("Image unavailable", x + 12, y + 85);
      }
    });
    y += 210;

    const line = (label: string, get: (p: Product) => string, shade = false) => row([label, ...group.map(get)], false, shade);
    row(["Product", ...group.map((p) => (p.nameBn ? `${p.name} (${p.nameBn})` : p.name))], true, true);
    line("Brand", (p) => p.brand);
    line("Category", (p) => p.category);
    line("Data source", (p) => p.source);
    line("Verification status", verificationText);
    line("Last updated", (p) => (p.lastUpdated ? formatDate(p.lastUpdated) : "Unavailable"));

    heading("Serving and package · পরিবেশন ও প্যাকেট");
    row(["", ...group.map((p) => p.name)], true, true);
    line("Serving size", (p) => (p.servingSize === null ? "Unavailable" : `${p.servingSize} ${p.unit}`));
    line("Servings per package", (p) => (packServings(p) === null ? "Unavailable" : String(packServings(p))));
    line("Total package size", (p) => (packSize(p) === null ? "Unavailable" : `${packSize(p)} ${p.unit}`));

    for (const [title, get] of [
      ["Nutrition per serving · প্রতি পরিবেশন", (p: Product, k) => p.perServing[k]],
      ["Nutrition per 100 g / ml", (p: Product, k) => p.per100[k]],
      ["Whole package totals · পুরো প্যাকেট", (p: Product, k) => forPack(p, k)],
    ] as [string, (p: Product, k: (typeof NUTRIENTS)[number]["key"]) => number | null][]) {
      heading(title);
      row(["Nutrient", ...group.map((p) => p.name)], true, true);
      for (const n of NUTRIENTS) line(`${n.label} · ${n.labelBn}`, (p) => formatAmount(get(p, n.key), n.key));
    }

    heading("Sugar in teaspoons (approximate, 4 g = 1 teaspoon)", 300);
    row(["", ...group.map((p) => p.name)], true, true);
    const spoon = (g: number | null) => (g === null ? "Sugar information unavailable" : `${formatAmount(g, "sugar")} ≈ ${teaspoons(g)} tsp`);
    line("Per serving", (p) => spoon(p.perServing.sugar));
    line("Whole package", (p) => spoon(forPack(p, "sugar")));
  }

  heading("Ingredient information · উপাদান", 250);
  for (const p of products) {
    paragraph(`${p.name} (${p.brand})`, 23, INK, true);
    paragraph(p.ingredients.length ? `Ingredients: ${p.ingredients.join(", ")}` : "Ingredient information unavailable.", 21);
    paragraph(
      `Declared allergens: ${p.allergens === null ? "Unavailable" : p.allergens.length ? p.allergens.join(", ") : "None listed in this record"}. May contain: ${p.mayContain?.length ? p.mayContain.join(", ") : "No statement recorded"}.`,
      21,
    );
    const explained = Array.from(new Set(p.ingredients.flatMap(findIngredients)));
    if (explained.length) paragraph(`Functions: ${explained.map((e) => `${e.name}: ${e.purpose.toLowerCase()}`).join("; ")}.`, 19, MUTE);
    y += 16;
  }

  // footer with the disclaimer on every page
  const pages: PageImage[] = canvases.map((c, i) => {
    ctx = c.getContext("2d")!;
    ctx.fillStyle = "#cfdcd4";
    ctx.fillRect(M, H - 160, W - M * 2, 2);
    font(19);
    ctx.fillStyle = INK;
    wrap(REPORT_DISCLAIMER, W - M * 2).forEach((l, k) => ctx.fillText(l, M, H - 144 + k * 28));
    ctx.fillStyle = MUTE;
    ctx.fillText(`Page ${i + 1} of ${canvases.length}`, W - M - 130, H - 52);
    const bin = atob(c.toDataURL("image/jpeg", 0.9).split(",")[1]);
    return { jpeg: Uint8Array.from(bin, (ch) => ch.charCodeAt(0)), width: W, height: H };
  });

  return buildPdf(pages);
}
