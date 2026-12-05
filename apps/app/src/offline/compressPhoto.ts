import { encodeJpeg } from '@servexa/shared';
import { PHOTO_JPEG_QUALITY, fitWithin } from './imageSize';

/**
 * A phone photo (often 4 MB or more) re-encoded in the browser before it is
 * queued: long edge 1600 px, JPEG at 0.8, upright. The shared path profile
 * photos also use. If the browser cannot decode the format (HEIC outside
 * Safari, say), the original is sent as it is and the server judges it.
 */
export async function compressPhoto(file: Blob): Promise<Blob> {
  const blob = await encodeJpeg(
    file,
    (width, height) => ({ sx: 0, sy: 0, sw: width, sh: height, ...fitWithin(width, height) }),
    PHOTO_JPEG_QUALITY,
  );
  // Keep whichever is smaller: a tiny PNG can beat its JPEG
  return blob && blob.size < file.size ? blob : file;
}
