import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AVATAR_MAX_BYTES, chooseAvatarUpload, squareCrop } from '../src/avatars/avatarImage.ts';

test('a photo is cut to its centred square and drawn at 512px, whatever its shape', () => {
  assert.deepEqual(squareCrop(4032, 3024), { sx: 504, sy: 0, sw: 3024, sh: 3024, width: 512, height: 512 });
  assert.deepEqual(squareCrop(3024, 4032), { sx: 0, sy: 504, sw: 3024, sh: 3024, width: 512, height: 512 });
  // Smaller than the target: still a 512px square, as the server makes it
  assert.deepEqual(squareCrop(300, 300), { sx: 0, sy: 0, sw: 300, sh: 300, width: 512, height: 512 });
});

test('a photo over 4 MB is refused before uploading, with or without re-encoding', () => {
  const sixMegabytes = new Blob([new Uint8Array(6 * 1024 * 1024)], { type: 'image/heic' });
  const small = new Blob([new Uint8Array(90_000)], { type: 'image/jpeg' });

  // Re-encoded: what is sent is the small JPEG
  assert.deepEqual(chooseAvatarUpload(sixMegabytes, small), { blob: small, tooLarge: false });
  // The browser could not decode it (HEIC outside Safari): the original would go, and it is too big
  assert.equal(chooseAvatarUpload(sixMegabytes, null).tooLarge, true);
  assert.equal(chooseAvatarUpload(new Blob([new Uint8Array(AVATAR_MAX_BYTES)]), null).tooLarge, false);
});
