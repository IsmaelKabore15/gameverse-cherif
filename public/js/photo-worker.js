import { removeBackground } from './photo-engine.js';
import { foregroundBounds } from './photo-rules.js';

/* BG0's canvas adapter runs off the main thread; no image bytes leave the device. */
class StudioCanvas extends OffscreenCanvas {
  constructor() { super(1, 1); }
  toBlob(callback, type) { this.convertToBlob({ type }).then(callback).catch(() => callback(null)); }
}
globalThis.document = { createElement: () => new StudioCanvas() };
self.onmessage = async ({ data }) => {
  try {
    const result = await removeBackground(data.file, { quality: 'quality', onProgress: (progress) => self.postMessage({ progress }) });
    self.postMessage({ progress: { stage: 'finishing', progress: 0.95 } });
    const bitmap = await createImageBitmap(result.blob);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Traitement indisponible sur cet appareil.');
    ctx.drawImage(bitmap, 0, 0);
    const bounds = foregroundBounds(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    // Keep original colors and proportions; cap export resolution for phone photos.
    const padding = Math.max(16, Math.round(Math.max(bounds.width, bounds.height) * 0.08));
    const fullWidth = bounds.width + padding * 2, fullHeight = bounds.height + padding * 2;
    const scale = Math.min(1, 2000 / Math.max(fullWidth, fullHeight));
    const output = new OffscreenCanvas(Math.round(fullWidth * scale), Math.round(fullHeight * scale));
    const out = output.getContext('2d');
    if (!out) throw new Error('Export indisponible.');
    out.fillStyle = '#FFFFFF'; out.fillRect(0, 0, output.width, output.height);
    out.scale(scale, scale);
    if (data.shadow) {
      out.save(); out.globalAlpha = 0.12; out.fillStyle = '#000000'; out.filter = `blur(${Math.max(3, padding / 4)}px)`;
      out.beginPath(); out.ellipse(fullWidth / 2, fullHeight - padding * 0.8, bounds.width * 0.35, padding * 0.18, 0, 0, Math.PI * 2); out.fill(); out.restore();
    }
    out.drawImage(bitmap, bounds.left, bounds.top, bounds.width, bounds.height, padding, padding, bounds.width, bounds.height);
    bitmap.close();
    const blob = await output.convertToBlob({ type: 'image/png' });
    if (blob.size > 5 * 1024 * 1024) throw new Error('Résultat supérieur à 5 Mo : utilisez une photo moins grande ou conservez l’originale.');
    self.postMessage({ blob });
  } catch (error) { self.postMessage({ error: error.message || 'Impossible de traiter la photo sur cet appareil.' }); }
};