import { FC, ReactNode } from 'react';

import { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface DetailCardProps {
  title: ReactNode;
  icon?: LucideIcon;
  /** Right side of the card header (counts, links) */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** White bordered card with a titled header: the service page's sections. */
export const DetailCard: FC<DetailCardProps> = ({
  title,
  icon: Icon,
  action,
  children,
  className,
  bodyClassName,
}) => (
  <section
    className={cn('rounded-2xl border border-ba-line bg-white', className)}
  >
    <header className='flex items-center gap-2.5 border-b border-ba-line px-5 py-4 md:px-6'>
      {Icon && (
        <Icon
          className='size-[18px] shrink-0 text-ba-blue'
          aria-hidden='true'
        />
      )}
      <h2 className='min-w-0 flex-1 text-[17px] font-bold text-ba-ink md:text-[18px]'>
        {title}
      </h2>
      {action}
    </header>
    <div className={cn('p-5 md:p-6', bodyClassName)}>{children}</div>
  </section>
);
