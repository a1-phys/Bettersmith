const MAX_EDGE = 1280;

/**
 * Redraws a photo as a smaller JPEG and returns it as base64. Redrawing drops the
 * file's metadata, which on phone photos usually includes the GPS location.
 */
export async function preparePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
}
