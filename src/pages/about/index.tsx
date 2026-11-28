import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  BuildingIcon,
  GlobeIcon,
  HeartIcon,
  LightbulbIcon,
  MessageCircleIcon,
  RocketIcon,
  ServerIcon,
  StarIcon,
  TargetIcon,
  UsersIcon,
  ZapIcon,
} from 'lucide-react';
import { SEO } from '@/components/layout/SEO';
import { useTranslation } from 'react-i18next';

import { PageHead, buttonPrimary, buttonSecondary } from '@/components/site';

import history from '@/data/about/history.json';

const AboutPage: FC = () => {
  const { t } = useTranslation('about');
  return (
    <main className='grow bg-white'>
      <SEO
        title='About'
        description='A volunteer-led tech initiative committed to creating #civictech projects aimed at making government more transparent, efficient, and accessible to citizens.'
        keywords={[
          'government projects',
          'civic tech',
          'transparency',
          'accountability',
          'innovation',
        ]}
      />
      <PageHead
        breadcrumbs={[{ label: 'About' }]}
        title={t('title')}
        description='A volunteer-led civic tech initiative building open, transparent tools for citizens.'
      />
      <div className='ba-container pb-16'>
        <div className='max-w-3xl'>
          <div>
            <div className='prose prose-lg max-w-none'>
              <section className='mb-10'>
                <h2 className='mb-4 flex items-center text-2xl font-extrabold text-ba-ink'>
                  <TargetIcon className='mr-2 h-6 w-6 text-ba-blue' />
                  {t('mission.title')}
                </h2>
                <div className='mb-6 rounded-2xl bg-ba-blue-weak p-6 md:p-8'>
                  <p className='text-ba-body mb-4 text-lg leading-relaxed'>
                    BetterGov is a{' '}
                    <strong>volunteer-led tech initiative</strong> committed to
                    creating
                    <span className='bg-ba-blue text-white mx-2 inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold'>
                      <ZapIcon className='mr-1 h-4 w-4' />
                      #civictech
                    </span>
                    projects aimed at making government more transparent,
                    efficient, and accessible to citizens.
                  </p>
                  <p className='text-ba-body mb-4 text-lg leading-relaxed'>
                    Our goal is to{' '}
                    <strong>support, promote, consolidate, and empower</strong>{' '}
                    citizen builders!
                  </p>
                </div>
              </section>

              <section className='mb-10'>
                <h2 className='mb-4 flex items-center text-2xl font-extrabold text-ba-ink'>
                  <RocketIcon className='mr-2 h-6 w-6 text-ba-blue' />
                  {t('mission.goalsIntro')}
                </h2>

                <ul className='text-ba-body mb-6 list-disc pl-6'>
                  {(
                    t('mission.goalsList', { returnObjects: true }) as string[]
                  ).map((goal: string, index: number) => (
                    <li key={index} className='mb-2'>
                      {goal}
                    </li>
                  ))}
                </ul>
              </section>

              {/* What We Provide Section */}
              <section className='mb-10'>
                <h2 className='mb-4 flex items-center text-2xl font-extrabold text-ba-ink'>
                  <RocketIcon className='mr-2 h-6 w-6 text-ba-blue' />
                  What We Provide
                </h2>
                <p className='text-ba-body mb-6'>
                  To support citizen builders in building impactful civic tech
                  projects:
                </p>
                <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                  {[
                    {
                      icon: ServerIcon,
                      title: 'Infrastructure & Tools',
                      desc: 'Servers, AI credits, development tools, and more!',
                    },
                    {
                      icon: UsersIcon,
                      title: 'Tech Hackathons',
                      desc: 'Regular events to collaborate and build together',
                    },
                    {
                      icon: GlobeIcon,
                      title: 'Data & APIs',
                      desc: 'Access to government data and API endpoints',
                    },
                    {
                      icon: HeartIcon,
                      title: 'Find Your Team',
                      desc: 'Connect with the right people and resource persons',
                    },
                    {
                      icon: StarIcon,
                      title: 'Industry Mentorship',
                      desc: 'Guidance from seasoned tech and startup veterans',
                    },
                    {
                      icon: BuildingIcon,
                      title: 'Office Space',
                      desc: 'Physical workspace for collaboration and meetings',
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className='rounded-2xl border border-ba-line bg-white p-5'
                    >
                      <div>
                        <div className='mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-ba-blue-weak'>
                          <item.icon className='h-6 w-6 text-ba-blue' />
                        </div>
                        <h3 className='mb-2 text-base font-extrabold text-ba-ink'>
                          {item.title}
                        </h3>
                        <p className='text-sm text-ba-muted'>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className='mb-10'>
                <h2 className='mb-4 text-2xl font-extrabold text-ba-ink'>
                  {t('whyBuilding.title')}
                </h2>
                <p className='text-ba-body mb-4'>
                  {t('whyBuilding.intro')}
                  <a
                    href='https://www.gov.ph'
                    className='text-ba-blue mx-1 underline hover:opacity-80'
                  >
                    {t('whyBuilding.govPhLink')}
                  </a>
                  {t('whyBuilding.challenges')}
                </p>
                <ul className='text-ba-body mb-6 list-disc pl-6 leading-relaxed'>
                  {(
                    t('whyBuilding.challengesList', {
                      returnObjects: true,
                    }) as string[]
                  ).map((challenge: string, index: number) => (
                    <li key={index} className='mb-2'>
                      {challenge}
                    </li>
                  ))}
                </ul>
                <p className='text-ba-body'>{t('whyBuilding.conclusion')}</p>
              </section>

              {/* Our Commitment Section */}
              <section className='mb-10'>
                <h2 className='mb-4 flex items-center text-2xl font-extrabold text-ba-ink'>
                  <ZapIcon className='mr-2 h-6 w-6 text-ba-gold' />
                  Our Commitment
                </h2>
                <div className='rounded-2xl border-l-4 border-ba-gold bg-ba-surface p-6 md:p-8'>
                  <div className='text-ba-body space-y-4'>
                    <p className='text-lg font-bold text-ba-blue'>
                      WE&apos;RE DONE WAITING.
                    </p>
                    <p className='text-base leading-relaxed'>
                      We&apos;re angry. You&apos;re angry. But we can contribute
                      in our own ways —{' '}
                      <strong>no matter how little it is</strong>.
                    </p>
                    <p className='text-base leading-relaxed'>
                      We can do <strong>amazing things</strong> together.{' '}
                      <span className='font-semibold text-ba-blue'>
                        Grassroots style. Open source. No permission needed.
                      </span>
                    </p>
                    <p className='text-base leading-relaxed'>
                      We are committed to putting{' '}
                      <strong>time, resources, and money</strong> into this
                      initiative. We will keep building{' '}
                      <strong>relentlessly</strong> without anyone&apos;s
                      permission. Open source, public,{' '}
                      <strong>high quality</strong> sites.
                    </p>
                    <div className='mt-6 border-t-2 border-ba-line pt-4'>
                      <p className='text-lg font-bold text-ba-blue'>
                        WE&apos;RE LOOKING FOR PEOPLE SMARTER THAN US!
                      </p>
                    </div>
                  </div>
                </div>
              </section>
              <section>
                <h2 className='mb-4 text-2xl font-extrabold text-ba-ink'>
                  {t('license.title')}
                </h2>
                <p className='text-ba-body mb-4'>
                  {t('license.description')}
                  <a
                    href='https://creativecommons.org/publicdomain/zero/1.0/'
                    className='text-ba-blue mx-1 underline hover:opacity-80'
                  >
                    {t('license.ccLink')}
                  </a>
                  {t('license.explanation')}
                </p>
              </section>
            </div>

            {/* History of Aklan (linked from the home page) */}
            <section
              id='history'
              aria-labelledby='about-history'
              className='mt-12 scroll-mt-24 rounded-2xl bg-ba-warm p-6 md:p-8'
            >
              <p className='text-[13px] font-bold tracking-[1.04px] text-ba-rust uppercase'>
                History &amp; culture
              </p>
              <h2
                id='about-history'
                className='mt-2 text-2xl font-extrabold text-ba-ink md:text-[28px]'
              >
                Where Aklan comes from
              </h2>
              <ol className='mt-6 flex flex-col gap-5'>
                {history.map(event => (
                  <li
                    key={event.year + event.title}
                    className='flex flex-col gap-2 sm:flex-row sm:gap-5'
                  >
                    <span className='w-fit shrink-0 rounded-full border border-ba-red-line bg-white px-3 py-1 text-center text-[13px] font-bold text-ba-rust sm:w-[116px]'>
                      {event.year}
                    </span>
                    <div>
                      <h3 className='text-[17px] font-bold text-ba-ink'>
                        {event.title}
                      </h3>
                      <p className='mt-1 text-[15px] leading-6 text-ba-muted'>
                        {event.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Call to Action */}
            <div className='mt-8 rounded-2xl bg-ba-surface p-8 text-center'>
              <h3 className='mb-3 text-2xl font-extrabold text-ba-ink'>
                Ready to Make a Difference?
              </h3>
              <p className='mx-auto mb-6 max-w-2xl text-ba-muted'>
                Join our community of builders, dreamers, and changemakers.
              </p>
              <div className='flex flex-col items-center justify-center gap-4 sm:flex-row'>
                <Link to='/contact' className={buttonPrimary}>
                  <MessageCircleIcon className='h-5 w-5' />
                  Contacts
                </Link>
                <span className='text-ba-muted'>or</span>
                <Link to='/join-us' className={buttonSecondary}>
                  <LightbulbIcon className='h-5 w-5' />
                  Join Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AboutPage;
