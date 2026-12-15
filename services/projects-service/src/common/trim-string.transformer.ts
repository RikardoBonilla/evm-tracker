import { Transform } from 'class-transformer';

/** Trims text before validation runs, so a value made only of spaces is rejected as empty. */
export const TrimString = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));
