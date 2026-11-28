import { FC, ReactNode } from 'react';

import { Link } from 'react-router-dom';

import { ChevronRightIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface Crumb {
  label: string;
  /** Omit for the current page (last crumb) */
  href?: string;
}

interface PageHeadProps {
  /** Trail after "Home", e.g. [{label:'Government', href:'/government'}, {label:'Elected officials'}] */
  breadcrumbs?: Crumb[];
  title: ReactNode;
  /** One sentence on what the page is for */
  description?: ReactNode;
  /** Right-hand slot next to the title block (buttons, switches) */
  actions?: ReactNode;
  /** Extra content under the description (search field, chips, notices) */
  children?: ReactNode;
  className?: string;
}

/**
 * Top of every page: breadcrumbs, a clear title and one sentence on what the
 * page is for. Figma: "Page head" (36px top, 28px bottom, 44px title).
 */
export const PageHead: FC<PageHeadProps> = ({
  breadcrumbs,
  title,
  description,
  actions,
  children,
  className,
}) => (
  <header className={cn('ba-container pt-6 pb-6 md:pt-9 md:pb-7', className)}>
    {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
    <div className='mt-3 flex flex-col gap-4 md:mt-3.5 md:flex-row md:items-end md:justify-between md:gap-8'>
      <div className='flex max-w-[900px] flex-col gap-3 md:gap-3.5'>
        <h1 className='text-[32px] leading-[38px] font-extrabold tracking-[-0.5px] text-ba-ink md:text-[44px] md:leading-[50px] md:tracking-[-0.66px]'>
          {title}
        </h1>
        {description && (
          <p className='text-base leading-6 text-ba-muted md:text-[18px] md:leading-[27px]'>
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className='flex shrink-0 items-center gap-3'>{actions}</div>
      )}
    </div>
    {children && <div className='mt-5 md:mt-6'>{children}</div>}
  </header>
);

export const Breadcrumbs: FC<{ items: Crumb[]; className?: string }> = ({
  items,
  className,
}) => {
  const all: Crumb[] = [{ label: 'Home', href: '/' }, ...items];
  return (
    <nav aria-label='Breadcrumb' className={className}>
      <ol className='flex flex-wrap items-center gap-2 text-[14px]'>
        {all.map((crumb, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${crumb.label}-${i}`} className='flex items-center gap-2'>
              {i > 0 && (
                <ChevronRightIcon
                  className='size-3.5 text-ba-faint'
                  aria-hidden='true'
                />
              )}
              {last || !crumb.href ? (
                <span
                  className={cn(
                    last
                      ? 'font-semibold text-ba-ink'
                      : 'font-medium text-ba-muted'
                  )}
                  aria-current={last ? 'page' : undefined}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.href}
                  className='font-medium text-ba-muted hover:text-ba-blue hover:underline'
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
