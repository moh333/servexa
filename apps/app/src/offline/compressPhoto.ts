import { PHOTO_JPEG_QUALITY, fitWithin } from './imageSize';

/**
 * A phone photo (often 4 MB or more) re-encoded in the browser before it is
 * queued: long edge 1600 px, JPEG at 0.8. EXIF orientation is applied by
 * createImageBitmap, so the result is upright. If the browser cannot decode
 * the format (HEIC outside Safari, say), the original is sent as it is and
 * the server judges it.
 */
export async function compressPhoto(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file;
  }

  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      return file;
    }
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', PHOTO_JPEG_QUALITY),
    );
    // Keep whichever is smaller: a tiny PNG can beat its JPEG
    return blob && blob.size < file.size ? blob : file;
  } finally {
    bitmap.close();
  }
}
