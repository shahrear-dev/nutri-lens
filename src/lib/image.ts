const MAX_BYTES = 10 * 1024 * 1024;

export type ImageResult = { ok: true; dataUrl: string } | { ok: false; error: string };

/**
 * Reads an image file and returns a downsized JPEG data URL so it fits comfortably in localStorage.
 * Nothing is uploaded anywhere; processing happens in the browser.
 */
export async function fileToCompressedDataUrl(file: File, maxDim = 720, quality = 0.72): Promise<ImageResult> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "That file isn't an image. Choose a JPG, PNG or WebP photo." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "That photo is larger than 10 MB. Choose a smaller one." };
  }
  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode"));
      el.src = objectUrl;
    });
    URL.revokeObjectURL(objectUrl);
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "Your browser couldn't process that image." };
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { ok: true, dataUrl: canvas.toDataURL("image/jpeg", quality) };
  } catch {
    return { ok: false, error: "We couldn't read that image. Try a different photo." };
  }
}
