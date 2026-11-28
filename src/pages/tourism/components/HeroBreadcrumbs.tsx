import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ChevronRightIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import type { Crumb } from '@/components/site';

/** Breadcrumbs in white, for photo heroes (Figma: hero "Breadcrumb"). */
export const HeroBreadcrumbs: FC<{ items: Crumb[]; className?: string }> = ({
  items,
  className,
}) => {
  const all: Crumb[] = [{ label: 'Home', href: '/' }, ...items];
  return (
    <nav aria-label='Breadcrumb' className={className}>
      <ol className='flex flex-wrap items-center gap-2 text-sm'>
        {all.map((crumb, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${crumb.label}-${i}`} className='flex items-center gap-2'>
              {i > 0 && (
                <ChevronRightIcon
                  className='size-3.5 text-white/70'
                  aria-hidden='true'
                />
              )}
              {last || !crumb.href ? (
                <span
                  className={cn(
                    last
                      ? 'font-semibold text-white'
                      : 'font-medium text-white/80'
                  )}
                  aria-current={last ? 'page' : undefined}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.href}
                  className='font-medium text-white/80 hover:text-white hover:underline'
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
