import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ctaGold =
  'border border-gold/50 text-gold-light bg-transparent backdrop-blur-xs transition-all duration-300 hover:border-gold hover:bg-gold/10 hover:shadow-[0_0_32px_-10px_rgba(212,175,55,0.55)]';

export const ctaGoldPill = cn(
  'inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium',
  ctaGold
);

export const ctaGoldPillSm = cn(
  'inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[13px]',
  ctaGold
);

// Rectangular-rounded variants used by the Hero and the Navbar. They derive from the pill
// tokens above (twMerge lets the later `rounded-*` win), so the pill tokens - and every
// section that still uses them, e.g. Contact - are left exactly as they were.
export const ctaGoldRect = cn(ctaGoldPill, 'rounded-xl');

// Sits inside the navbar (16px radius, 8px padding) -> 8px radius keeps the corners concentric.
export const ctaGoldRectSm = cn(ctaGoldPillSm, 'rounded-lg');