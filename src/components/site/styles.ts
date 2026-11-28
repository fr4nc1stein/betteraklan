import { cn } from '@/lib/utils';

/** Primary blue button classes (Figma: "Button / …", 10px radius). */
export const buttonPrimary =
  'inline-flex items-center justify-center gap-2 rounded-[10px] bg-ba-blue px-5 py-3 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-ba-blue-hover focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:ring-offset-2 focus-visible:outline-none';

/** Secondary outline button classes. */
export const buttonSecondary =
  'inline-flex items-center justify-center gap-2 rounded-[10px] border border-ba-line bg-white px-4 py-2.5 text-[14px] font-semibold whitespace-nowrap text-ba-ink transition-colors hover:bg-ba-surface';

/** Rounded pill chip (popular searches, filters). */
export const chipClass = (active = false) =>
  cn(
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[14px] font-medium whitespace-nowrap transition-colors',
    active
      ? 'border-ba-blue bg-ba-blue-weak text-ba-blue'
      : 'border-ba-line bg-white text-ba-body hover:border-ba-blue-line hover:bg-ba-blue-weak'
  );
