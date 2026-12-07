/* Règles partagées par le studio et ses tests. */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTO_PIXELS = 16_000_000;
export function validatePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choisissez une photo JPG, PNG ou WEBP.');
  if (!file.size || file.size > MAX_PHOTO_BYTES) throw new Error('La photo doit peser au maximum 5 Mo.');
}
export function validateDimensions(width, height) {
  if (!(width > 0 && height > 0) || width * height > MAX_PHOTO_PIXELS) throw new Error('Photo trop grande : maximum 16 millions de pixels.');
}
export function photoVersions(existing, original, optimized, useOptimized) {
  return {
    original_image: original || existing?.original_image || existing?.image || null,
    optimized_image: optimized || existing?.optimized_image || null,
    image: useOptimized ? optimized : original,
  };
}
export function foregroundBounds(data, width, height) {
  let left = width, top = height, right = -1, bottom = -1, count = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if ((data[(y * width + x) * 4 + 3] ?? 0) > 16) {
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y); count++;
    }
  }
  if (count < Math.max(4, width * height * 0.001) || count > width * height * 0.995) throw new Error('Détourage incertain : conservez la photo originale.');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}