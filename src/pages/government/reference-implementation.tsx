import { useState } from 'react';

import {
  Building2Icon,
  ChevronRightIcon,
  LandmarkIcon,
  PhoneIcon,
  UsersIcon,
} from 'lucide-react';

import {
  ArrowLink,
  NotListed,
  IconTile,
  PageHead,
  SectionHeader,
  buttonPrimary,
  buttonSecondary,
  chipClass,
} from '@/components/site';

import {
  Avatar,
  HelpWanted,
  SearchField,
  SourceLine,
  SuggestLink,
} from './components/DirectoryUI';

const SWATCHES = [
  ['ba-ink', 'bg-ba-ink'],
  ['ba-body', 'bg-ba-body'],
  ['ba-muted', 'bg-ba-muted'],
  ['ba-faint', 'bg-ba-faint'],
  ['ba-line', 'bg-ba-line'],
  ['ba-surface', 'bg-ba-surface'],
  ['ba-blue', 'bg-ba-blue'],
  ['ba-blue-weak', 'bg-ba-blue-weak'],
  ['ba-navy', 'bg-ba-navy'],
  ['ba-gold', 'bg-ba-gold'],
  ['ba-red', 'bg-ba-red'],
  ['ba-rust', 'bg-ba-rust'],
] as const;

const card =
  'rounded-[18px] border border-ba-line bg-white p-5 shadow-[0_4px_7px_rgba(10,23,51,0.04)] md:p-[22px]';

/**
 * Reference implementation of the redesign building blocks used across the
 * Government pages: page head, section header, colour tokens, buttons,
 * chips, list cards and the "missing data asks for help" pattern.
 */
export default function ReferenceImplementation() {
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState('All');

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Government', href: '/government' },
          { label: 'Reference implementation' },
        ]}
        title='Reference implementation'
        description='The building blocks every redesigned page uses, in one place, so new pages look and behave the same.'
      />

      <div className='ba-container flex flex-col gap-12 pt-2 pb-16'>
        <section className='flex flex-col gap-5'>
          <SectionHeader
            eyebrow='Tokens'
            title='Colours'
            description='Use the ba-* tokens from src/index.css, e.g. text-ba-ink or bg-ba-surface.'
          />
          <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
            {SWATCHES.map(([name, cls]) => (
              <li key={name} className='flex flex-col gap-2'>
                <span
                  className={`h-14 rounded-xl border border-ba-line ${cls}`}
                />
                <code className='text-xs text-ba-muted'>{name}</code>
              </li>
            ))}
          </ul>
        </section>

        <section className='flex flex-col gap-5'>
          <SectionHeader
            eyebrow='Actions'
            title='Buttons, links and chips'
            description='One primary action per view; text links end with an arrow.'
          />
          <div className={`${card} flex flex-wrap items-center gap-4`}>
            <button type='button' className={buttonPrimary}>
              Primary action
            </button>
            <button type='button' className={buttonSecondary}>
              <PhoneIcon className='size-4' aria-hidden='true' />
              Call (036) 268-5338
            </button>
            <ArrowLink to='/government/departments'>All departments</ArrowLink>
          </div>
          <div className='flex flex-wrap gap-2'>
            {['All', 'Finance', 'Health', 'Tourism'].map(label => (
              <button
                key={label}
                type='button'
                aria-pressed={chip === label}
                onClick={() => setChip(label)}
                className={chipClass(chip === label)}
              >
                {label}
              </button>
            ))}
          </div>
          <SearchField
            value={query}
            onChange={setQuery}
            label='Search example'
            placeholder='Search an office, a head or a topic'
            className='md:max-w-[560px]'
          />
        </section>

        <section className='flex flex-col gap-5'>
          <SectionHeader
            eyebrow='Cards'
            title='Leader card and list card'
            description='Initials instead of stock photos; a list card holds one row per item.'
          />
          <div className='grid gap-5 md:grid-cols-2'>
            <article className={`${card} flex gap-4`}>
              <Avatar name='Juan Dela Cruz' index={2} size='lg' />
              <div className='flex flex-col items-start gap-1.5'>
                <span className='rounded-full bg-ba-blue-weak px-2.5 py-[3px] text-xs font-bold text-ba-blue uppercase'>
                  Example role
                </span>
                <h3 className='text-xl font-bold text-ba-ink'>
                  Hon. Juan Dela Cruz
                </h3>
                <p className='text-sm text-ba-muted'>Office of the Example</p>
                <NotListed
                  className='text-[13px]'
                  label='No office line listed yet'
                />
              </div>
            </article>
            <div className='overflow-hidden rounded-[18px] border border-ba-line bg-white'>
              <div className='flex items-center gap-3 bg-ba-surface px-5 py-3.5'>
                <IconTile
                  icon={LandmarkIcon}
                  tone='white'
                  size='sm'
                  className='size-8 rounded-[9px]'
                />
                <h3 className='flex-1 text-base font-bold text-ba-ink'>
                  Group head
                </h3>
                <span className='text-[13px] text-ba-muted'>2 offices</span>
              </div>
              {['First office', 'Second office'].map(name => (
                <div
                  key={name}
                  className='flex items-center gap-3 border-t border-ba-line px-5 py-3.5'
                >
                  <span className='flex-1 text-[15px] font-semibold text-ba-ink'>
                    {name}
                  </span>
                  <ChevronRightIcon
                    className='size-[18px] text-ba-faint'
                    aria-hidden='true'
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className='flex flex-col gap-5'>
          <SectionHeader
            eyebrow='Empty states'
            title='Missing data asks for help'
            description='Never show a blank or a 0: say what is missing and link to a pre-filled GitHub issue.'
          />
          <div className='grid gap-5 md:grid-cols-2'>
            <HelpWanted
              icon={UsersIcon}
              title='Something isn’t listed yet'
              text='Know the answer? Help us add it.'
              action='Add it'
              issueTitle='Reference page example'
            />
            <div className='flex items-center gap-4 rounded-[18px] bg-ba-blue-weak p-5 md:p-[22px]'>
              <IconTile icon={Building2Icon} tone='white' />
              <div className='flex flex-1 flex-col gap-1'>
                <p className='text-base font-bold text-ba-ink'>
                  Cross-link card
                </p>
                <p className='text-sm text-ba-muted'>
                  Points to the next likely page.
                </p>
              </div>
            </div>
          </div>
        </section>

        <SourceLine>
          Every page ends with a source line. Spot an error?{' '}
          <SuggestLink title='Reference page feedback'>Tell us</SuggestLink>.
        </SourceLine>
      </div>
    </>
  );
}
