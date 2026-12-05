import type { EncodePlan } from '../lib/photoEncode';

/** Profile photos are a square this size; the server makes them so too. */
export const AVATAR_SIZE = 512;
export const AVATAR_JPEG_QUALITY = 0.85;
/** The server's limit for what it receives (4 MB). */
export const AVATAR_MAX_BYTES = 4 * 1024 * 1024;

/** The centred square of the photo, drawn at AVATAR_SIZE. */
export function squareCrop(width: number, height: number, size: number = AVATAR_SIZE): EncodePlan {
  const side = Math.min(width, height);
  return {
    sx: Math.floor((width - side) / 2),
    sy: Math.floor((height - side) / 2),
    sw: side,
    sh: side,
    width: size,
    height: size,
  };
}

/**
 * What to send: the cropped JPEG, or (where the browser could not decode
 * the photo) the original, for the server to judge. Too large either way:
 * refused here with the same limit the server applies, so the user hears
 * why at once rather than after a long upload.
 */
export function chooseAvatarUpload(original: Blob, encoded: Blob | null): { blob: Blob; tooLarge: boolean } {
  const blob = encoded ?? original;
  return { blob, tooLarge: blob.size > AVATAR_MAX_BYTES };
}
