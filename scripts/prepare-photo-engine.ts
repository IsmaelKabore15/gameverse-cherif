// Prepare browser dependency assets only; the application build remains managed by Lovable.
import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('public/wasm', { recursive: true });
const result = await Bun.build({ entrypoints: ['scripts/photo-engine-entry.js'], outdir: 'public/js', naming: 'photo-engine.js', target: 'browser', minify: true });
if (!result.success) throw new Error(result.logs.join('\n'));
for (const name of ['ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']) {
  await copyFile(`node_modules/@huggingface/transformers/dist/${name}`, `public/wasm/${name}`);
}