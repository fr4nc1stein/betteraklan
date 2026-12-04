import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  AccessibilityIcon,
  ArrowRightIcon,
  BuildingIcon,
  CheckIcon,
  ClipboardListIcon,
  CodeIcon,
  DatabaseIcon,
  ExternalLinkIcon,
  GiftIcon,
  GlobeIcon,
  HeartIcon,
  LandmarkIcon,
  LucideIcon,
  MessageCircleIcon,
  SearchIcon,
  ServerIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
  ZapIcon,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import {
  IconTile,
  PageHead,
  PhotoCard,
  SectionHeader,
  buttonSecondary,
} from '@/components/site';

import { config } from '@/lib/lguConfig';

import { photos } from '@/data/photos';

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

const lgu = config.lgu.name;
const officialHost = config.lgu.officialWebsite.replace(/^https?:\/\//, '');

const atAGlance: { icon: LucideIcon; value: string; label: string }[] = [
  { icon: GiftIcon, value: '₱0', label: `Cost to the people of ${lgu}` },
  {
    icon: CodeIcon,
    value: 'Open source',
    label: 'Every line of code is public',
  },
  {
    icon: UsersIcon,
    value: 'Volunteer-run',
    label: 'Built by Aklanons and the BetterGov community',
  },
  {
    icon: ShieldCheckIcon,
    value: 'Unofficial',
    label: `The official site is ${officialHost}`,
  },
];

const goals: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ClipboardListIcon,
    title: 'Plain-language guides',
    body: 'Every service explained step by step: the office, the requirements and how long it takes.',
  },
  {
    icon: DatabaseIcon,
    title: 'Open source, open data',
    body: 'Anyone can check, reuse and improve our code and data, so the work outlasts any one volunteer.',
  },
  {
    icon: SearchIcon,
    title: 'Easy to find things',
    body: 'Search and navigation that get you to the answer in a few taps, on any phone.',
  },
  {
    icon: AccessibilityIcon,
    title: 'Accessible to everyone',
    body: 'Usable with screen readers, keyboards and slow connections, not just new phones.',
  },
  {
    icon: CheckIcon,
    title: 'Accurate and sourced',
    body: 'Up-to-date information about the Province and its 17 towns, with a link to where it came from.',
  },
  {
    icon: LandmarkIcon,
    title: 'A model for LGUs',
    body: 'A working example of how local government websites in the Philippines can serve citizens.',
  },
];

const challenges = [
  'Information is often out of date, so people make wasted trips to the wrong office.',
  'Links break and pages are hard to navigate, especially on a phone.',
  'Every office presents information differently, so nothing feels familiar.',
  'Accessibility is often an afterthought, which shuts people out.',
];

const perks: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ServerIcon,
    title: 'Infrastructure and tools',
    body: 'Servers, AI credits and development tools',
  },
  {
    icon: UsersIcon,
    title: 'Hackathons',
    body: 'Regular events to collaborate and build together',
  },
  {
    icon: GlobeIcon,
    title: 'Data and APIs',
    body: 'Access to government data and API endpoints',
  },
  {
    icon: HeartIcon,
    title: 'A team',
    body: 'People with the skills and contacts you need',
  },
  {
    icon: StarIcon,
    title: 'Mentorship',
    body: 'Guidance from seasoned tech and startup people',
  },
  {
    icon: BuildingIcon,
    title: 'Office space',
    body: 'A physical workspace to meet and build',
  },
];

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

const AboutPage: FC = () => (
  <main className='grow bg-white'>
    <SEO
      title={`About ${config.portal.name}`}
      description={`${config.portal.name} is a free, volunteer-run community portal for the Province of ${lgu}, built in the open as part of the BetterGov.ph civic tech movement.`}
      keywords={[
        config.portal.name,
        'BetterGov',
        'civic tech',
        'open source',
        'transparency',
        lgu,
      ]}
    />

    <PageHead
      breadcrumbs={[{ label: 'About' }]}
      title={`About ${config.portal.name}`}
      description={`A free, volunteer-run community portal for the Province of ${lgu}, built in the open as part of the BetterGov.ph civic tech movement.`}
    />

    {/* Mission + at a glance */}
    <section
      aria-labelledby='mission-h'
      className='ba-container pb-14 md:pb-20'
    >
      <div className='grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8'>
        <div className='flex flex-col gap-5 rounded-[20px] bg-ba-blue-weak p-6 md:p-8'>
          <p className='text-[13px] font-bold tracking-[1.04px] text-ba-blue uppercase'>
            Our mission
          </p>
          <h2
            id='mission-h'
            className='text-[26px] leading-8 font-extrabold tracking-[-0.4px] text-ba-ink md:text-[32px] md:leading-[38px]'
          >
            Make {lgu}’s public information easy to find and easy to understand.
          </h2>
          <p className='text-[17px] leading-7 text-ba-body'>
            How to get a permit or a certificate, who to call at the Capitol or
            your town hall, where the provincial budget goes and what to see in
            each of the 17 towns: all in one place, in plain language, free.
          </p>
          <p className='text-[17px] leading-7 text-ba-body'>
            {config.portal.name} is part of{' '}
            <a
              href='https://bettergov.ph'
              target='_blank'
              rel='noreferrer'
              className='font-semibold text-ba-blue hover:underline'
            >
              BetterGov
            </a>
            , a volunteer-led{' '}
            <span className='inline-flex translate-y-[-1px] items-center gap-1 rounded-full bg-ba-blue px-2.5 py-0.5 text-[14px] font-semibold text-white'>
              <ZapIcon className='size-3.5' aria-hidden='true' />
              #civictech
            </span>{' '}
            initiative making government more transparent, efficient and
            accessible. Our goal is to{' '}
            <strong className='text-ba-ink'>
              support, promote, consolidate and empower citizen builders.
            </strong>
          </p>
        </div>

        <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1'>
          {atAGlance.map(f => (
            <li
              key={f.value}
              className='flex items-center gap-4 rounded-2xl border border-ba-line bg-white p-4 md:p-5'
            >
              <IconTile icon={f.icon} />
              <span className='flex min-w-0 flex-col'>
                <span className='text-[20px] leading-7 font-extrabold text-ba-ink'>
                  {f.value}
                </span>
                <span className='text-[14px] text-ba-muted'>{f.label}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* Goals */}
    <section
      aria-labelledby='goals-h'
      className='border-y border-ba-line bg-ba-surface'
    >
      <div className='ba-container flex flex-col gap-8 py-14 md:py-20'>
        <SectionHeader
          id='goals-h'
          eyebrow='What we’re working toward'
          title='Our goals'
          description='Six things guide what we build and how we build it.'
        />
        <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {goals.map(g => (
            <li
              key={g.title}
              className='flex flex-col gap-3 rounded-2xl border border-ba-line bg-white p-5 md:p-6'
            >
              <IconTile icon={g.icon} size='sm' />
              <h3 className='text-[17px] font-bold text-ba-ink'>{g.title}</h3>
              <p className='text-[15px] leading-6 text-ba-muted'>{g.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* Why */}
    <section aria-labelledby='why-h' className='ba-container py-14 md:py-20'>
      <div className='grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16'>
        <div className='flex flex-col gap-4'>
          <SectionHeader
            id='why-h'
            eyebrow='Why we’re building this'
            title='Public information should work for the public'
          />
          <p className='text-[17px] leading-7 text-ba-body'>
            Government information in the Philippines is often spread across
            PDFs, Facebook posts and websites that are hard to use on a phone.
            That creates real barriers for people trying to get a service done.
          </p>
          <p className='text-[17px] leading-7 text-ba-body'>
            We want to show what a citizen-first local government website can
            look like, and keep it open for anyone to use and improve.
          </p>
        </div>
        <ol className='flex flex-col gap-3'>
          {challenges.map((c, i) => (
            <li
              key={c}
              className='flex gap-4 rounded-2xl border border-ba-line bg-white p-4 md:p-5'
            >
              <span
                className='flex size-8 shrink-0 items-center justify-center rounded-full bg-ba-blue-weak text-[14px] font-bold text-ba-blue'
                aria-hidden='true'
              >
                {i + 1}
              </span>
              <p className='text-[16px] leading-6 text-ba-body'>{c}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Commitment */}
    <section aria-labelledby='commitment-h' className='bg-ba-navy'>
      <div className='ba-container grid gap-8 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end'>
        <div className='flex max-w-[760px] flex-col gap-4'>
          <p className='text-[13px] font-bold tracking-[1.04px] text-ba-gold uppercase'>
            Our commitment
          </p>
          <h2
            id='commitment-h'
            className='text-[30px] leading-9 font-extrabold tracking-[-0.5px] text-white md:text-[40px] md:leading-[46px]'
          >
            We’re done waiting.
          </h2>
          <p className='text-[17px] leading-7 text-ba-notice-text'>
            Everyone can contribute in their own way, no matter how small.{' '}
            <strong className='text-white'>
              Grassroots style. Open source. No permission needed.
            </strong>
          </p>
          <p className='text-[17px] leading-7 text-ba-notice-text'>
            We put our time, skills and resources into this, and we keep
            building in the open: public, high-quality sites that anyone can use
            for free.
          </p>
        </div>
        <Link
          to='/join-us'
          className='inline-flex items-center gap-2 self-start rounded-[10px] bg-ba-gold px-5 py-3 text-[15px] font-semibold text-ba-navy transition-colors hover:bg-[#ffd25c] lg:self-end'
        >
          We’re looking for people smarter than us
          <ArrowRightIcon className='size-4' aria-hidden='true' />
        </Link>
      </div>
    </section>

    {/* What volunteers get */}
    <section aria-labelledby='perks-h' className='ba-container py-14 md:py-20'>
      <SectionHeader
        id='perks-h'
        eyebrow='For volunteers'
        title='What the BetterGov community gives you'
        description='To support citizen builders working on civic tech projects.'
        action={
          <Link to='/join-us' className={buttonSecondary}>
            Ways to help
            <ArrowRightIcon className='size-4' aria-hidden='true' />
          </Link>
        }
      />
      <ul className='mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {perks.map(p => (
          <li
            key={p.title}
            className='flex items-center gap-4 rounded-2xl border border-ba-line bg-white p-4'
          >
            <IconTile icon={p.icon} size='sm' />
            <span className='flex min-w-0 flex-col'>
              <span className='text-[16px] font-bold text-ba-ink'>
                {p.title}
              </span>
              <span className='text-[14px] text-ba-muted'>{p.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>

    {/* License + learn about Aklan */}
    <section
      aria-label={`Licence and about ${lgu}`}
      className='ba-container grid gap-5 pb-14 md:grid-cols-2 md:pb-20'
    >
      <div className='flex flex-col gap-4 rounded-[20px] border border-ba-line p-6 md:p-8'>
        <IconTile icon={CodeIcon} />
        <h2 className='text-[22px] font-extrabold text-ba-ink md:text-[26px]'>
          Open by default
        </h2>
        <p className='text-[16px] leading-[26px] text-ba-body'>
          This project is released under the{' '}
          <a
            href='https://creativecommons.org/publicdomain/zero/1.0/'
            target='_blank'
            rel='noreferrer'
            className='font-semibold text-ba-blue hover:underline'
          >
            Creative Commons CC0
          </a>{' '}
          dedication: the work is in the public domain and anyone can use it for
          any purpose, without asking.
        </p>
        <a
          href={config.portal.githubUrl}
          target='_blank'
          rel='noreferrer'
          className='mt-auto inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-ba-blue hover:underline'
        >
          See the code on GitHub
          <ExternalLinkIcon className='size-4' aria-hidden='true' />
        </a>
      </div>
      <PhotoCard
        photo={photos['museo-1']}
        title={`About ${lgu}`}
        subtitle='History, geography, the 17 towns and more'
        size='lg'
        className='min-h-[260px]'
        to='/about-aklan'
      />
    </section>

    {/* Call to action */}
    <section className='ba-container pb-16 md:pb-24'>
      <div className='flex flex-col items-start gap-6 rounded-[24px] bg-gradient-to-br from-ba-blue to-[#0a47b0] p-7 md:flex-row md:items-center md:justify-between md:p-10'>
        <div className='flex flex-col gap-2'>
          <h2 className='text-[26px] leading-8 font-extrabold text-white md:text-[32px] md:leading-[38px]'>
            Ready to make a difference?
          </h2>
          <p className='text-[17px] text-white/85'>
            Join our community of builders, dreamers and changemakers.
          </p>
        </div>
        <div className='flex flex-wrap gap-3'>
          <Link
            to='/join-us'
            className='inline-flex items-center gap-2 rounded-[10px] bg-ba-gold px-5 py-3 text-[15px] font-semibold text-ba-navy transition-colors hover:bg-[#ffd25c]'
          >
            <UsersIcon className='size-4' aria-hidden='true' />
            Join us
          </Link>
          <Link
            to='/contact'
            className='inline-flex items-center gap-2 rounded-[10px] border border-white/35 px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white/10'
          >
            <MessageCircleIcon className='size-4' aria-hidden='true' />
            Contact us
          </Link>
        </div>
      </div>
    </section>
  </main>
);

export default AboutPage;
