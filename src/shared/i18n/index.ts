import { ar } from './ar';
import { en } from './en';

export type Locale = 'ar' | 'en';

export type Widened<T> = {
  [K in keyof T]: T[K] extends string ? string : Widened<T[K]>;
};

export type Dictionary = Widened<typeof ar>;

export const dictionaries: Record<Locale, Dictionary> = {
  ar,
  en,
};

export { ar, en };
