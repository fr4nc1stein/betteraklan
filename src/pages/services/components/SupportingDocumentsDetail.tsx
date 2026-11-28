import { FC, ReactNode, useState } from 'react';

import {
  AlertCircleIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  FilesIcon,
  InfoIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import {
  SupportingDocument,
  SupportingDocumentsDetail as SupportingDocumentsDetailType,
} from '@/types/citizens-charter';

import { DetailCard } from './DetailCard';

interface SupportingDocumentsDetailProps {
  detail: SupportingDocumentsDetailType;
}

const GroupTitle: FC<{ children: ReactNode }> = ({ children }) => (
  <h3 className='text-[12px] font-bold tracking-[0.72px] text-ba-faint uppercase'>
    {children}
  </h3>
);

const DocRow: FC<{
  doc: SupportingDocument;
  index: number;
  tone?: 'default' | 'required';
}> = ({ doc, index, tone = 'default' }) => (
  <li
    className={cn(
      'flex items-start gap-3 rounded-xl border p-3.5',
      tone === 'required'
        ? 'border-[#fedf89] bg-[#fffaeb]'
        : 'border-ba-line bg-white'
    )}
  >
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold',
        tone === 'required'
          ? 'bg-white text-[#b54708]'
          : 'bg-ba-surface text-ba-muted'
      )}
    >
      {index + 1}
    </span>
    <div className='flex min-w-0 flex-col gap-0.5'>
      <p className='text-[14px] leading-5 font-semibold text-ba-ink'>
        {doc.document}
      </p>
      {doc.where_to_secure && (
        <p className='text-[13px] text-ba-muted'>
          Where to get it: {doc.where_to_secure}
        </p>
      )}
      {doc.copies && (
        <p className='text-[13px] font-medium text-ba-body'>{doc.copies}</p>
      )}
      {doc.note && <p className='text-[12px] text-ba-faint'>{doc.note}</p>}
    </div>
  </li>
);

const Disclosure: FC<{
  title: string;
  icon: typeof InfoIcon;
  children: ReactNode;
}> = ({ title, icon: Icon, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className='rounded-xl border border-ba-line'>
      <button
        type='button'
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className='flex w-full items-center gap-2.5 px-4 py-3 text-left text-[14px] font-semibold text-ba-ink hover:bg-ba-surface'
      >
        <Icon className='size-4 shrink-0 text-ba-blue' aria-hidden='true' />
        <span className='flex-1'>{title}</span>
        <ChevronDownIcon
          className={cn(
            'size-4 text-ba-muted transition-transform',
            open && 'rotate-180'
          )}
          aria-hidden='true'
        />
      </button>
      {open && (
        <div className='flex flex-col gap-3 border-t border-ba-line p-4'>
          {children}
        </div>
      )}
    </div>
  );
};

export function SupportingDocumentsDetail({
  detail,
}: SupportingDocumentsDetailProps) {
  return (
    <DetailCard title='Supporting documents' icon={FilesIcon}>
      <div className='flex flex-col gap-5'>
        {detail.mandatory_requirements && (
          <div className='flex flex-col gap-2.5'>
            <GroupTitle>Always required</GroupTitle>
            {detail.mandatory_requirements.instruction && (
              <p className='text-[14px] text-ba-muted'>
                {detail.mandatory_requirements.instruction}
              </p>
            )}
            <ul className='flex flex-col gap-2'>
              {detail.mandatory_requirements.documents.map((doc, idx) => (
                <DocRow key={idx} doc={doc} index={idx} tone='required' />
              ))}
            </ul>
          </div>
        )}

        {detail.primary_documents && detail.primary_documents.length > 0 && (
          <div className='flex flex-col gap-2.5'>
            {detail.instruction && (
              <p className='flex items-start gap-2.5 rounded-xl bg-ba-blue-weak p-3.5 text-[14px] leading-5 text-ba-body'>
                <CheckCircle2Icon
                  className='mt-0.5 size-4 shrink-0 text-ba-blue'
                  aria-hidden='true'
                />
                {detail.instruction}
              </p>
            )}
            <GroupTitle>Choose any two</GroupTitle>
            <ul className='grid grid-cols-1 gap-2 md:grid-cols-2'>
              {detail.primary_documents.map((doc, idx) => (
                <DocRow key={idx} doc={doc} index={idx} />
              ))}
            </ul>
          </div>
        )}

        {detail.additional_documents && (
          <Disclosure
            title='Additional documents (if they apply)'
            icon={InfoIcon}
          >
            {detail.additional_documents.instruction && (
              <p className='text-[14px] text-ba-muted'>
                {detail.additional_documents.instruction}
              </p>
            )}
            <ul className='flex flex-col gap-2'>
              {detail.additional_documents.documents.map((doc, idx) => (
                <DocRow key={idx} doc={doc} index={idx} />
              ))}
            </ul>
          </Disclosure>
        )}

        {detail.conditional_requirements && (
          <Disclosure title='Only in some cases' icon={AlertCircleIcon}>
            {detail.conditional_requirements.instruction && (
              <p className='text-[14px] text-ba-muted'>
                {detail.conditional_requirements.instruction}
              </p>
            )}
            <ul className='flex flex-col gap-2'>
              {detail.conditional_requirements.options.map((option, idx) => (
                <li
                  key={idx}
                  className='flex flex-col gap-1 rounded-xl border border-ba-line p-3.5'
                >
                  <p className='text-[13px] font-semibold text-ba-blue'>
                    {option.condition}
                  </p>
                  <p className='text-[14px] font-semibold text-ba-ink'>
                    {option.document}
                  </p>
                  {option.where_to_secure && (
                    <p className='text-[13px] text-ba-muted'>
                      Where to get it: {option.where_to_secure}
                    </p>
                  )}
                  {option.copies && (
                    <p className='text-[13px] font-medium text-ba-body'>
                      {option.copies}
                    </p>
                  )}
                  {option.note && (
                    <p className='text-[12px] text-ba-faint'>{option.note}</p>
                  )}
                  {option.if_unavailable &&
                    option.if_unavailable.length > 0 && (
                      <div className='mt-1 border-t border-ba-line pt-2'>
                        <p className='text-[12px] font-semibold text-ba-muted'>
                          If you don’t have it:
                        </p>
                        <ul className='mt-1 list-disc pl-4 text-[13px] text-ba-muted'>
                          {option.if_unavailable.map((alt, altIdx) => (
                            <li key={altIdx}>{alt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}

        {detail.note && (
          <p className='flex items-start gap-2.5 rounded-xl bg-ba-surface p-3.5 text-[13px] leading-5 text-ba-body'>
            <InfoIcon
              className='mt-0.5 size-4 shrink-0 text-ba-muted'
              aria-hidden='true'
            />
            <span>
              <span className='font-semibold'>Note:</span> {detail.note}
            </span>
          </p>
        )}
      </div>
    </DetailCard>
  );
}
