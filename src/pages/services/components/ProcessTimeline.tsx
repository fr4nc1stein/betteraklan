import { ClipboardListIcon, ClockIcon, ExternalLinkIcon } from 'lucide-react';

import { ClientStep } from '@/types/citizens-charter';

import { DetailCard } from './DetailCard';

interface ProcessTimelineProps {
  steps: ClientStep[];
}

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

export function ProcessTimeline({ steps }: ProcessTimelineProps) {
  if (!steps || steps.length === 0) {
    return null;
  }

  return (
    <DetailCard
      title='How to apply'
      icon={ClipboardListIcon}
      action={
        <span className='text-[13px] font-semibold text-ba-faint'>
          {steps.length} {steps.length === 1 ? 'step' : 'steps'}
        </span>
      }
    >
      <ol className='flex flex-col' data-testid='process-timeline'>
        {steps.map((step, idx) => (
          <li key={idx} className='relative flex gap-4 pb-6 last:pb-0'>
            {idx < steps.length - 1 && (
              <span
                className='absolute top-9 bottom-1 left-[15px] w-px bg-ba-line'
                aria-hidden='true'
              />
            )}
            <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-ba-blue-weak text-[14px] font-bold text-ba-blue'>
              {idx + 1}
            </span>
            <div className='min-w-0 flex-1 pt-1'>
              <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4'>
                <p className='text-[15px] leading-[22px] text-ba-body'>
                  {step.action}
                </p>
                {step.url && (
                  <a
                    href={step.url}
                    target='_blank'
                    rel='noreferrer'
                    className='inline-flex shrink-0 items-center gap-1 text-[14px] font-semibold text-ba-blue hover:underline'
                  >
                    Open the portal
                    <ExternalLinkIcon className='size-3.5' aria-hidden='true' />
                  </a>
                )}
              </div>

              {step.sub_steps && step.sub_steps.length > 0 && (
                <ul className='mt-3 flex flex-col gap-2.5 border-l-2 border-ba-line pl-4'>
                  {step.sub_steps.map((subStep, subIdx) => (
                    <li key={subIdx}>
                      <div className='flex items-start gap-2'>
                        <span className='flex size-5 shrink-0 items-center justify-center rounded bg-ba-surface text-[12px] font-bold text-ba-blue'>
                          {subStep.letter}
                        </span>
                        <p className='text-[14px] leading-5 text-ba-body'>
                          {subStep.action}
                        </p>
                      </div>
                      {subStep.details && subStep.details.length > 0 && (
                        <ul className='mt-1.5 ml-7 flex flex-col gap-1'>
                          {subStep.details.map((detail, detailIdx) => (
                            <li
                              key={detailIdx}
                              className='flex items-start gap-2 text-[13px] leading-[18px] text-ba-muted'
                            >
                              <span className='font-medium text-ba-faint'>
                                {ROMAN[detailIdx] ?? detailIdx + 1}.
                              </span>
                              {detail}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {step.processing_time && (
                <p className='mt-2 inline-flex items-center gap-1.5 rounded-full bg-ba-surface px-2.5 py-1 text-[12px] font-semibold text-ba-body'>
                  <ClockIcon className='size-3.5' aria-hidden='true' />
                  {step.processing_time}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </DetailCard>
  );
}
