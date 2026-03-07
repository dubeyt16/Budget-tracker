import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format amount for display: whole numbers or max 2 decimal places, no float rounding errors */
export function formatAmount(n: number): string {
  const r = Math.round(n * 100) / 100
  return r % 1 === 0 ? r.toString() : r.toFixed(2)
}
