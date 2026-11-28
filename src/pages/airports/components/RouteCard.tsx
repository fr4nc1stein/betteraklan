import { FC } from 'react';

import { IconTile } from '@/components/site';

import { cn } from '@/lib/utils';

import { TransferStep } from './airportGuide';

/** Figma: "From Caticlan (MPH)" — airport → jetty → boat → hotel. */
export const RouteCard: FC<{
  title: string;
  steps: TransferStep[];
  className?: string;
}> = ({ title, steps, className }) => (
  <article
    className={cn(
      'flex flex-col gap-3.5 rounded-[18px] border border-ba-line bg-white p-5 sm:p-[22px]',
      className
    )}
  >
    <h3 className='text-[17px] font-bold text-ba-ink'>{title}</h3>
    <ol className='flex flex-col gap-3.5'>
      {steps.map(step => (
        <li key={step.title} className='flex items-center gap-3'>
          <IconTile icon={step.icon} size='sm' className='size-9' />
          <div className='min-w-0 flex-1'>
            <p className='text-[15px] font-semibold text-ba-ink'>
              {step.title}
            </p>
            <p className='text-[13px] text-ba-muted'>{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  </article>
);
