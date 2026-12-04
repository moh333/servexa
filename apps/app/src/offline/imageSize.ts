/** Longest side a photo is sent at: enough to read a nameplate, small enough for hospital wifi. */
export const PHOTO_MAX_EDGE = 1600;
export const PHOTO_JPEG_QUALITY = 0.8;

/**
 * The size to encode at: the long edge brought down to maxEdge, keeping the
 * proportions. Never enlarged.
 */
export function fitWithin(width: number, height: number, maxEdge: number = PHOTO_MAX_EDGE): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxEdge || longest === 0) {
    return { width, height };
  }
  const scale = maxEdge / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** photo-2026-12-04-0915.jpg: a readable name for the server to keep. */
export function photoFileName(takenAt: Date, index: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = `${takenAt.getFullYear()}-${pad(takenAt.getMonth() + 1)}-${pad(takenAt.getDate())}-${pad(takenAt.getHours())}${pad(takenAt.getMinutes())}`;
  return `photo-${stamp}-${index + 1}.jpg`;
}
