import type { ReactNode } from 'react';

export function displayDigits(value: string | number): string {
  return String(value).replace(/[٠-٩]/g, (char) => String(char.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (char) => String(char.charCodeAt(0) - 1776));
}

/** Format visible numbers only; links, input values and stored data keep their original values. */
export function LocalizedValue({ value }: { value: ReactNode }) {
  return <>{typeof value === 'number' || typeof value === 'string' ? displayDigits(value) : value}</>;
}
