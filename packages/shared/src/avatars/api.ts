import { client } from '../lib/client';
import type { AuthUser } from '../context/AuthContext';
import { AVATAR_JPEG_QUALITY, chooseAvatarUpload, squareCrop } from './avatarImage';
import { encodeJpeg } from '../lib/photoEncode';

/** Raised before any upload when the photo is over the limit. */
export class AvatarTooLargeError extends Error {
  constructor() {
    super('avatar_too_large');
    this.name = 'AvatarTooLargeError';
  }
}

/** A chosen photo made ready to send: a 512px square JPEG where the browser can make one. */
export async function prepareAvatar(file: Blob): Promise<Blob> {
  const encoded = await encodeJpeg(file, squareCrop, AVATAR_JPEG_QUALITY);
  const { blob, tooLarge } = chooseAvatarUpload(file, encoded);
  if (tooLarge) {
    throw new AvatarTooLargeError();
  }
  return blob;
}

function form(photo: Blob): FormData {
  const data = new FormData();
  const name = photo.type === 'image/jpeg' ? 'avatar.jpg' : (photo as File).name || 'avatar';
  data.append('file', photo, name);
  return data;
}

function progress(onProgress?: (fraction: number) => void) {
  return (event: { loaded: number; total?: number }) => {
    if (onProgress && event.total) {
      onProgress(event.loaded / event.total);
    }
  };
}

/** The signed-in user's own photo. */
export async function uploadMyAvatar(photo: Blob, onProgress?: (fraction: number) => void): Promise<AuthUser> {
  const response = await client.post<{ data: AuthUser }>('/me/avatar', form(photo), {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: progress(onProgress),
  });
  return response.data.data;
}

export async function removeMyAvatar(): Promise<AuthUser> {
  const response = await client.delete<{ data: AuthUser }>('/me/avatar');
  return response.data.data;
}

/** Someone else's photo: needs manage_users. Returns the user as the users list shows them. */
export async function uploadUserAvatar<T>(userId: number, photo: Blob, onProgress?: (fraction: number) => void): Promise<T> {
  const response = await client.post<{ data: T }>(`/users/${userId}/avatar`, form(photo), {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: progress(onProgress),
  });
  return response.data.data;
}

export async function removeUserAvatar<T>(userId: number): Promise<T> {
  const response = await client.delete<{ data: T }>(`/users/${userId}/avatar`);
  return response.data.data;
}
