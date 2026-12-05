/** The screens reached from the bottom navigation: their header shows the logo, not a back button. */
const TOP_LEVEL = new Set(['/', '/devices', '/warranties', '/more']);

/** Segments that are not screens of their own: one step up from them is home. */
const NOT_SCREENS = new Set(['/visits', '/contracts']);

function normalise(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function isTopLevel(pathname: string): boolean {
  return TOP_LEVEL.has(normalise(pathname));
}

/**
 * Where back goes when there is no history to go back through (the screen
 * was opened from a notification or a link): one level up, e.g. a device's
 * schedule form → the device → the devices list.
 */
export function parentPath(pathname: string): string {
  const path = normalise(pathname);
  const parent = path.slice(0, path.lastIndexOf('/')) || '/';
  return NOT_SCREENS.has(parent) ? '/' : parent;
}
