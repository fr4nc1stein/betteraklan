import { FC } from 'react';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

const LOGO_ART = '/betteraklan-logo.png';

interface LogoProps {
  /** light = for white headers; dark = artwork on a white tile for navy */
  theme?: 'light' | 'dark';
  /** large = desktop, small = phone */
  size?: 'large' | 'small';
  className?: string;
}

/**
 * BetterAklan logo: the betteraklan.org artwork (sun, palms and paraw)
 * with the wordmark. Figma: Components / Logo.
 */
export const Logo: FC<LogoProps> = ({
  theme = 'light',
  size = 'large',
  className,
}) => {
  const small = size === 'small';
  const dark = theme === 'dark';

  const art = (
    <img
      src={LOGO_ART}
      alt=''
      aria-hidden='true'
      className={cn(
        'object-contain',
        dark
          ? 'h-8 w-[54px]'
          : small
            ? 'h-9 w-[60px] max-[360px]:w-11'
            : 'h-10 w-[67px]'
      )}
    />
  );

  return (
    <span
      className={cn(
        'flex items-center',
        small ? 'gap-2' : 'gap-2.5',
        className
      )}
    >
      {dark ? (
        <span className='flex rounded-[10px] bg-white px-1.5 py-1'>{art}</span>
      ) : (
        art
      )}
      <span className='flex flex-col gap-px whitespace-nowrap'>
        <span
          className={cn(
            'font-extrabold',
            small
              ? 'text-[18px] leading-[22px] tracking-[-0.36px]'
              : 'text-[20px] leading-6 tracking-[-0.4px]',
            dark ? 'text-white' : 'text-ba-ink'
          )}
        >
          {config.portal.name}
        </span>
        <span
          className={cn(
            'font-medium',
            small
              ? 'text-[11px] leading-[14px] max-[360px]:hidden'
              : 'text-xs leading-[15px]',
            dark ? 'text-white/72' : 'text-ba-muted'
          )}
        >
          Community portal of {config.lgu.name}
        </span>
      </span>
    </span>
  );
};
