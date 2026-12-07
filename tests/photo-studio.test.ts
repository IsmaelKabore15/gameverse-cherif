import { test, expect } from 'bun:test';
import { validatePhoto, validateDimensions, photoVersions, foregroundBounds, MAX_PHOTO_BYTES } from '../public/js/photo-rules.js';
test('photos accept only JPG PNG WEBP up to five megabytes', () => {
  expect(MAX_PHOTO_BYTES).toBe(5 * 1024 * 1024);
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) expect(() => validatePhoto({type, size: MAX_PHOTO_BYTES})).not.toThrow();
  expect(() => validatePhoto({type: 'image/svg+xml', size: 30})).toThrow();
  expect(() => validatePhoto({type: 'image/png', size: MAX_PHOTO_BYTES + 1})).toThrow();
});
test('oversized decoded photographs are rejected', () => {
  expect(() => validateDimensions(4000, 4000)).not.toThrow();
  expect(() => validateDimensions(4001, 4000)).toThrow();
});
test('using optimized photo retains original and restoration retains optimized version', () => {
  const versions = photoVersions(null, 'original.png', 'optimized.png', true);
  expect(versions.image).toBe('optimized.png');
  expect(versions.original_image).toBe('original.png');
  const restored = photoVersions(versions, 'original.png', null, false);
  expect(restored.image).toBe('original.png');
  expect(restored.optimized_image).toBe('optimized.png');
});
test('empty and unchanged masks are refused, valid bounds preserve proportions', () => {
  expect(() => foregroundBounds(new Uint8ClampedArray(400), 10, 10)).toThrow();
  expect(() => foregroundBounds(new Uint8ClampedArray(400).fill(255), 10, 10)).toThrow();
  const pixels = new Uint8ClampedArray(400);
  for (let y=2; y<6; y++) for (let x=3; x<8; x++) pixels[(y*10+x)*4+3]=255;
  expect(foregroundBounds(pixels,10,10)).toEqual({left:3,top:2,width:5,height:4});
});