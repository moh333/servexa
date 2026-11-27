declare const __APP_VERSION__: string;

const envVersion = import.meta.env.VITE_APP_VERSION as string | undefined;

export const APP_VERSION: string =
  envVersion && envVersion.trim() ? envVersion.trim() : __APP_VERSION__;
