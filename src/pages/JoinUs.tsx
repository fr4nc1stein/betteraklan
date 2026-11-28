import { FC } from 'react';

import {
  BarChart3Icon,
  BuildingIcon,
  CameraIcon,
  ClockIcon,
  ExternalLinkIcon,
  GlobeIcon,
  LayersIcon,
  LucideIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import {
  buttonPrimary,
  buttonSecondary,
  PhotoCard,
  PhotoCredits,
} from '@/components/site';
import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { photos } from '@/data/photos';

const heroPhoto = photos['kalibotown-1'];

const WAYS: {
  title: string;
  text: string;
  time: string;
  icon: LucideIcon;
}[] = [
  {
    title: 'Check facts',
    text: 'Compare a page with the official source and flag what is out of date.',
    time: '10 minutes',
    icon: ShieldIcon,
  },
  {
    title: 'Add photos',
    text: 'Share your own photos of spots, festivals and town halls, with permission to use them.',
    time: '5 minutes',
    icon: CameraIcon,
  },
  {
    title: 'Translate',
    text: 'Help put key pages into Aklanon and Filipino.',
    time: 'An hour or two',
    icon: GlobeIcon,
  },
  {
    title: 'Build features',
    text: 'Design, code or test the site. It is open source on GitHub.',
    time: 'Your pace',
    icon: WrenchIcon,
  },
];

const PERKS: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: 'Infrastructure & tools',
    text: 'Servers, AI credits and development tools',
    icon: LayersIcon,
  },
  {
    title: 'Hackathons',
    text: 'Regular events to build together',
    icon: SparklesIcon,
  },
  {
    title: 'Data & APIs',
    text: 'Access to government data and APIs',
    icon: BarChart3Icon,
  },
  {
    title: 'A team',
    text: 'Meet people with the skills you need',
    icon: UsersIcon,
  },
  {
    title: 'Mentorship',
    text: 'Guidance from tech and startup veterans',
    icon: StarIcon,
  },
  {
    title: 'Office space',
    text: 'A place to meet and work together',
    icon: BuildingIcon,
  },
];

const VALUES = [
  {
    title: 'Open source',
    text: 'All code is public. Anyone can see it, use it and improve it.',
  },
  {
    title: 'Public by default',
    text: 'We work from public records and link the official source.',
  },
  {
    title: 'Community-run',
    text: 'Built by volunteers, at no cost to the people of Aklan.',
  },
];

const IconBox: FC<{ icon: LucideIcon; size?: 'md' | 'lg' }> = ({
  icon: Icon,
  size = 'md',
}) => (
  <span
    className={cn(
      'flex shrink-0 items-center justify-center rounded-xl bg-ba-blue-weak text-ba-blue',
      size === 'lg' ? 'size-12' : 'size-11'
    )}
    aria-hidden='true'
  >
    <Icon className={size === 'lg' ? 'size-6' : 'size-[22px]'} />
  </span>
);

const JoinUs: FC = () => {
  const discord = config.portal.discordUrl;
  const githubIssues = `${config.portal.githubUrl}/issues`;

  return (
    <main className='grow bg-white'>
      <SEO
        title='Join us'
        description='BetterAklan is made by volunteers. Check a fact, add a photo, translate a page or write code: every bit helps.'
        keywords={['volunteer', 'civic tech', 'open source', 'Aklan']}
      />

      {/* Hero (Figma 74:6195) */}
      <section className='ba-container grid grid-cols-1 items-center gap-8 py-10 md:py-16 lg:grid-cols-[minmax(0,1fr)_540px] lg:gap-14'>
        <div className='flex flex-col gap-4 md:gap-5'>
          <p className='text-[12px] font-bold tracking-[1.04px] text-ba-blue uppercase md:text-[13px]'>
            Join us
          </p>
          <h1 className='text-[38px] leading-[44px] font-extrabold tracking-[-0.76px] text-ba-ink md:text-[56px] md:leading-[62px] md:tracking-[-1.12px]'>
            Help build a better Aklan
          </h1>
          <p className='text-[17px] leading-[26px] text-ba-muted md:text-[19px] md:leading-[29px]'>
            BetterAklan is made by volunteers from Aklan and beyond, as part of
            the BetterGov community. Check a fact, add a photo, translate a page
            or write code: every bit helps.
          </p>
          <div className='flex flex-col gap-3 pt-1 sm:flex-row'>
            <a
              href={discord}
              target='_blank'
              rel='noreferrer'
              className={buttonPrimary}
            >
              <UsersIcon className='size-[18px]' aria-hidden='true' />
              Join our Discord
            </a>
            <a
              href={githubIssues}
              target='_blank'
              rel='noreferrer'
              className={cn(buttonSecondary, 'px-5 py-3 text-[15px]')}
            >
              <ExternalLinkIcon className='size-[18px]' aria-hidden='true' />
              Open tasks on GitHub
            </a>
          </div>
        </div>
        <div className='flex flex-col gap-2'>
          <PhotoCard
            photo={heroPhoto}
            title='Pastrana Park, Kalibo'
            subtitle='Built by the community, for the community'
            priority
            className='h-[240px] rounded-[20px] sm:h-[320px] lg:h-[400px] lg:rounded-[28px]'
          />
          <PhotoCredits photos={[heroPhoto]} />
        </div>
      </section>

      {/* Ways to help (Figma 74:6226) */}
      <section
        aria-labelledby='ways-heading'
        className='ba-container flex flex-col gap-6 pb-14 md:gap-7 md:pt-6 md:pb-16'
      >
        <h2
          id='ways-heading'
          className='text-[26px] font-extrabold tracking-[-0.26px] text-ba-ink md:text-[32px] md:tracking-[-0.32px]'
        >
          Ways to help
        </h2>
        <ul className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5'>
          {WAYS.map(w => (
            <li
              key={w.title}
              className='flex flex-col gap-3 rounded-[18px] border border-ba-line p-5 md:p-6'
            >
              <IconBox icon={w.icon} size='lg' />
              <h3 className='text-[18px] font-bold text-ba-ink md:text-[19px]'>
                {w.title}
              </h3>
              <p className='text-[15px] leading-[22px] text-ba-muted'>
                {w.text}
              </p>
              <p className='mt-auto flex items-center gap-1.5 text-[13px] font-medium text-ba-muted'>
                <ClockIcon className='size-3.5' aria-hidden='true' />
                {w.time}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* What you get (Figma 74:6276) */}
      <section aria-labelledby='perks-heading' className='bg-ba-surface'>
        <div className='ba-container flex flex-col gap-6 py-12 md:gap-7 md:py-16'>
          <h2
            id='perks-heading'
            className='text-[26px] font-extrabold tracking-[-0.26px] text-ba-ink md:text-[32px] md:tracking-[-0.32px]'
          >
            What the BetterGov community gives you
          </h2>
          <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 lg:grid-cols-3'>
            {PERKS.map(p => (
              <li
                key={p.title}
                className='flex items-center gap-3.5 rounded-2xl border border-ba-line bg-white p-4 md:p-5'
              >
                <IconBox icon={p.icon} />
                <div className='flex min-w-0 flex-col gap-0.5'>
                  <h3 className='text-[16px] font-bold text-ba-ink'>
                    {p.title}
                  </h3>
                  <p className='text-[14px] leading-5 text-ba-muted'>
                    {p.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Values (Figma 74:6332) */}
      <section aria-label='Our values' className='ba-container py-12 md:py-16'>
        <ul className='grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5'>
          {VALUES.map(v => (
            <li
              key={v.title}
              className='flex flex-col gap-2 border-l-[3px] border-ba-gold pl-5'
            >
              <h3 className='text-[20px] font-extrabold text-ba-ink'>
                {v.title}
              </h3>
              <p className='text-[15px] leading-[22px] text-ba-muted'>
                {v.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Call to action (Figma 74:6342) */}
      <section className='ba-container pb-14 md:pb-[72px]'>
        <div className='flex flex-col gap-5 rounded-[24px] bg-ba-navy px-6 py-7 md:flex-row md:items-center md:gap-6 md:px-10 md:py-9'>
          <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
            <h2 className='text-[24px] font-extrabold text-white md:text-[30px]'>
              Ready to help?
            </h2>
            <p className='text-[16px] text-ba-notice-text'>
              Say hello on Discord and tell us what you would like to work on.
            </p>
          </div>
          <a
            href={discord}
            target='_blank'
            rel='noreferrer'
            className='inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-ba-gold px-5 py-3 text-[15px] font-semibold text-ba-navy transition-colors hover:bg-[#ffd25c] focus-visible:ring-2 focus-visible:ring-ba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ba-navy focus-visible:outline-none'
          >
            <UsersIcon className='size-[18px]' aria-hidden='true' />
            Join our Discord
          </a>
        </div>
      </section>
    </main>
  );
};

export default JoinUs;
