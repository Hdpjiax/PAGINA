export interface OptimizedImageResult {
  dataUrl: string;
  originalKb: number;
  compressedKb: number;
  dominantHex: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0"))
      .join("")
  );
}

export async function extractDominantColorFromImage(
  img: HTMLImageElement
): Promise<string> {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return "#C67D53";

    canvas.width = 24;
    canvas.height = 24;
    ctx.drawImage(img, 0, 0, 24, 24);
    const { data } = ctx.getImageData(0, 0, 24, 24);

    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;

    // Sample center region to avoid white/bright background bias
    for (let y = 5; y < 19; y++) {
      for (let x = 5; x < 19; x++) {
        const idx = (y * 24 + x) * 4;
        const alpha = data[idx + 3];
        if (alpha < 128) continue;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        count++;
      }
    }

    if (count === 0) return "#C67D53";
    return rgbToHex(
      Math.round(r / count),
      Math.round(g / count),
      Math.round(b / count)
    );
  } catch {
    return "#C67D53";
  }
}

export async function compressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.82
): Promise<OptimizedImageResult> {
  const originalKb = Math.round(file.size / 1024);

  const dataUrlRaw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = dataUrlRaw;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetW = Math.round(img.width * scale);
  const targetH = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      dataUrl: dataUrlRaw,
      originalKb,
      compressedKb: originalKb,
      dominantHex: "#C67D53",
    };
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);
  const compressedDataUrl = canvas.toDataURL("image/webp", quality);
  const base64Length = compressedDataUrl.split(",")[1]?.length ?? 0;
  const compressedKb = Math.max(1, Math.round((base64Length * 3) / 4 / 1024));
  const dominantHex = await extractDominantColorFromImage(img);

  return {
    dataUrl: compressedDataUrl,
    originalKb,
    compressedKb,
    dominantHex,
  };
}
