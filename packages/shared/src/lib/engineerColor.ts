/**
 * An engineer's identity colour, derived from their id so the same person is
 * the same colour on every screen. Eight validated categorical slots
 * (--engineer-1 … --engineer-8 in ui.css); with more than eight engineers two
 * people share a colour, so colour is never shown without initials or a name.
 */
export const ENGINEER_COLOR_COUNT = 8;

export function engineerColorSlot(engineerId: number): number {
  const id = Math.abs(Math.trunc(engineerId));
  return (((id - 1) % ENGINEER_COLOR_COUNT) + ENGINEER_COLOR_COUNT) % ENGINEER_COLOR_COUNT + 1;
}

export function engineerColorVar(engineerId: number): string {
  return `var(--engineer-${engineerColorSlot(engineerId)})`;
}

// Alef + Lam, built from code points so the source stays free of Arabic script.
const ARABIC_DEFINITE_ARTICLE = String.fromCharCode(0x0627, 0x0644);
const ZERO_WIDTH_NON_JOINER = '‌';

/**
 * Up to two initials. Titles such as "Eng." are skipped and the Arabic
 * definite article is not counted as an initial. Arabic initials are kept
 * apart with a zero-width non-joiner so they do not join into one glyph.
 */
export function engineerInitials(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 0 && !word.endsWith('.'));

  const initials = words.slice(0, 2).map((word) => {
    const base =
      word.startsWith(ARABIC_DEFINITE_ARTICLE) && word.length > 2
        ? word.slice(2)
        : word;
    return base.charAt(0).toLocaleUpperCase();
  });

  if (initials.length === 0) {
    return name.trim().charAt(0).toLocaleUpperCase() || '?';
  }

  return initials.join(ZERO_WIDTH_NON_JOINER);
}
