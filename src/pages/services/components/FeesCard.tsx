import { BanknoteIcon } from 'lucide-react';

import { NotListed } from '@/components/site';

import type { ServiceFee } from '@/types/servicesTypes';

import { DetailCard } from './DetailCard';

interface FeesCardProps {
  fees: ServiceFee | ServiceFee[];
}

/** "None" → "No fee", "" → null (not listed), anything else as written. */
function feeLabel(amount?: string | null): string | null {
  const text = (amount ?? '').trim();
  if (!text) return null;
  if (/^(none|free|n\/a|no fee)$/i.test(text)) return 'No fee';
  return text.replace(/^P(?=\d)/, '₱');
}

export function FeesCard({ fees }: FeesCardProps) {
  const feeArray = (Array.isArray(fees) ? fees : [fees]).filter(Boolean);
  const required = feeArray.filter(f => f.required !== false);
  const optional = feeArray.filter(f => f.required === false);
  const listed = feeArray.some(f => feeLabel(f.amount));

  return (
    <DetailCard title='Fees' icon={BanknoteIcon}>
      {!listed ? (
        <NotListed
          label='The fee is not listed yet'
          className='text-[15px] text-ba-muted'
        />
      ) : (
        <div className='flex flex-col gap-4'>
          <ul className='flex flex-col divide-y divide-ba-line'>
            {required.map((fee, idx) => (
              <li
                key={idx}
                className='flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6'
              >
                <span className='text-[15px] text-ba-body'>
                  {fee.description || 'Fee'}
                </span>
                <span className='text-[17px] font-bold text-ba-ink sm:text-right'>
                  {feeLabel(fee.amount) ?? (
                    <NotListed className='text-[14px] font-normal' />
                  )}
                </span>
              </li>
            ))}
          </ul>
          {optional.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-[12px] font-bold tracking-[0.72px] text-ba-faint uppercase'>
                Only if it applies to you
              </p>
              <ul className='flex flex-col gap-2'>
                {optional.map((fee, idx) => (
                  <li
                    key={idx}
                    className='flex items-baseline justify-between gap-4 rounded-xl border border-dashed border-ba-line px-4 py-3 text-[14px]'
                  >
                    <span className='text-ba-body'>{fee.description}</span>
                    <span className='font-semibold text-ba-ink'>
                      {feeLabel(fee.amount) ?? '—'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </DetailCard>
  );
}
