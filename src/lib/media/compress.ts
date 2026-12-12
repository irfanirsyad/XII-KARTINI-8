/**
 * Client-side WebP image compression via HTMLCanvasElement.
 * Preserves PNG transparency when keepAlpha is true (e.g., Hero cutout).
 */
export interface CompressedImageResult {
  file: File;
  width: number;
  height: number;
}

export async function compressImageToWebP(
  file: File,
  options: { maxWidth?: number; quality?: number; keepPng?: boolean } = {}
): Promise<CompressedImageResult> {
  const { maxWidth = 1920, quality = 0.82, keepPng = false } = options;

  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return { file, width: bitmap.width, height: bitmap.height };
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const mime = keepPng && file.type === "image/png" ? "image/png" : "image/webp";
  const ext = mime === "image/png" ? "png" : "webp";

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, mime === "image/webp" ? quality : undefined)
  );

  if (!blob) {
    return { file, width, height };
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  const outFile = new File([blob], `${baseName}.${ext}`, { type: mime });
  return { file: outFile, width, height };
}
