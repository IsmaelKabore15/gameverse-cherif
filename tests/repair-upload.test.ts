import { test, expect } from 'bun:test';
import { issueRepairUpload, verifyRepairUpload, repairPhotoPath, validRepairPhoto, REPAIR_PHOTO_MAX_BYTES } from '../src/lib/repair-upload';

const secret = 'unit-test-only-secret-not-a-production-credential';
test('an upload capability belongs to one visitor and expires after ten minutes', async () => {
  const first = await issueRepairUpload(secret, 1000);
  const second = await issueRepairUpload(secret, 1000);
  expect(await verifyRepairUpload(first.token, first.id, secret, 1001)).toBe(true);
  expect(await verifyRepairUpload(first.token, second.id, secret, 1001)).toBe(false);
  expect(await verifyRepairUpload(first.token, first.id, secret, 601000)).toBe(false);
});
test('forged capabilities cannot authorize writes', async () => {
  const capability = await issueRepairUpload(secret, 1000);
  expect(await verifyRepairUpload(capability.token, capability.id, 'wrong-signing-secret', 1001)).toBe(false);
  expect(await verifyRepairUpload(capability.token.replace('.601000.', '.602000.'), capability.id, secret, 1001)).toBe(false);
  expect(await verifyRepairUpload('', capability.id, secret, 1001)).toBe(false);
});
test('the upload path cannot be chosen by a visitor or target another folder', async () => {
  const capability = await issueRepairUpload(secret);
  expect(repairPhotoPath(capability.id)).toBe(`demandes/${capability.id}.img`);
  expect(() => repairPhotoPath('../another-visitor')).toThrow();
});
test('repair photos remain images of at most five megabytes', () => {
  expect(REPAIR_PHOTO_MAX_BYTES).toBe(5 * 1024 * 1024);
  expect(validRepairPhoto(new File(['photo'], 'repair.png', { type: 'image/png' }))).toBe(true);
  expect(validRepairPhoto(new File(['text'], 'repair.txt', { type: 'text/plain' }))).toBe(false);
  expect(validRepairPhoto(new File([new Uint8Array(REPAIR_PHOTO_MAX_BYTES + 1)], 'repair.png', { type: 'image/png' }))).toBe(false);
});