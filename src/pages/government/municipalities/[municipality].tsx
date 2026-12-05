import { Link, useParams } from 'react-router-dom';

import {
  CompassIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MailIcon,
  MapIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  UsersIcon,
} from 'lucide-react';

import { MunicipalityBoundaryMap } from '@/components/government/MunicipalityBoundaryMap';
import {
  ArrowLink,
  NotListed,
  PageHead,
  PhotoCredits,
  buttonPrimary,
  buttonSecondary,
  chipClass,
} from '@/components/site';

import { config } from '@/lib/lguConfig';

import {
  Avatar,
  HelpWanted,
  InfoRow,
  SourceLine,
  SuggestLink,
} from '../components/DirectoryUI';
import {
  POPULATION_SOURCE,
  findTown,
  formatPersonName,
  formatNumber,
  telHref,
  towns,
  withHonorific,
} from '../lib/directory';
import TownPhoto from './components/TownPhoto';

const crumbs = [
  { label: 'Government', href: '/government' },
  { label: 'Municipalities', href: '/government/municipalities' },
];

const h2 =
  'text-[22px] font-extrabold tracking-[-0.12px] text-ba-ink md:text-2xl';

export default function MunicipalityDetail() {
  const { municipality: param } = useParams();
  const town = findTown(param);

  if (!town) {
    return (
      <>
        <PageHead
          breadcrumbs={[...crumbs, { label: 'Not found' }]}
          title='Town not found'
          description={`We could not find that town. ${config.lgu.name} has ${towns.length} towns; pick one from the list.`}
        />
        <div className='ba-container pb-16'>
          <Link to='/government/municipalities' className={buttonPrimary}>
            See all {towns.length} towns
          </Link>
        </div>
      </>
    );
  }

  const phone = town.phones[0];
  const tel = telHref(phone);
  const lead = town.isCapital
    ? `Capital of ${config.lgu.name}`
    : (town.note ?? `A town of the ${config.lgu.fullName}`);
  const people = town.population
    ? `, with ${formatNumber(town.population)} people (${POPULATION_SOURCE.replace(' Census', '')})`
    : '';
  const officials = [...town.officials].sort(
    (a, b) =>
      Number(/municipal mayor/i.test(b.role)) -
      Number(/municipal mayor/i.test(a.role))
  );
  const website = town.website
    ? /^https?:\/\//.test(town.website)
      ? town.website
      : `https://${town.website}`
    : undefined;

  return (
    <>
      <PageHead
        breadcrumbs={[...crumbs, { label: town.name }]}
        title={town.name}
        description={`${lead}${people}. Who leads the town, how to reach the town hall and where it is.`}
        actions={
          <div className='flex flex-wrap gap-3'>
            {phone && tel && (
              <a href={tel} className={buttonPrimary}>
                <PhoneIcon className='size-4' aria-hidden='true' />
                Call town hall
              </a>
            )}
            {config.features.tourism && (
              <Link
                to={`/tourism/${town.slug}`}
                className={`${buttonSecondary} py-3`}
              >
                <CompassIcon className='size-4' aria-hidden='true' />
                Things to do
              </Link>
            )}
          </div>
        }
      />

      <div className='ba-container flex flex-col gap-10 pt-2 pb-14 md:gap-12'>
        <div className='grid gap-6 lg:grid-cols-2 lg:gap-8'>
          {/* Photo + contact */}
          <div className='flex min-w-0 flex-col gap-6'>
            <div className='aspect-[16/10] overflow-hidden rounded-[18px] bg-ba-line'>
              <TownPhoto town={town} priority />
            </div>
            <section
              aria-labelledby='contact-heading'
              className='flex flex-col gap-4'
            >
              <h2 id='contact-heading' className={h2}>
                Town hall
              </h2>
              <div className='rounded-[18px] border border-ba-line bg-white px-5 py-1.5 shadow-[0_4px_7px_rgba(10,23,51,0.04)]'>
                <InfoRow icon={UserIcon} label='Mayor'>
                  {town.mayor ?? <NotListed className='text-[13px]' />}
                </InfoRow>
                <InfoRow icon={PhoneIcon} label='Phone'>
                  {town.phones.length > 0 ? (
                    <ul className='flex flex-col gap-1'>
                      {town.phones.map(p => {
                        const href = telHref(p);
                        return (
                          <li key={p}>
                            {href ? (
                              <a
                                href={href}
                                className='font-semibold text-ba-blue hover:underline'
                              >
                                {p}
                              </a>
                            ) : (
                              p
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <NotListed className='text-[13px]' />
                  )}
                </InfoRow>
                <InfoRow icon={MailIcon} label='Email'>
                  {town.email ? (
                    <a
                      href={`mailto:${town.email}`}
                      className='font-semibold text-ba-blue hover:underline'
                    >
                      {town.email}
                    </a>
                  ) : (
                    <NotListed className='text-[13px]' />
                  )}
                </InfoRow>
                <InfoRow icon={GlobeIcon} label='Website or page'>
                  {website ? (
                    <a
                      href={website}
                      target='_blank'
                      rel='noreferrer'
                      className='inline-flex items-center gap-1.5 font-semibold text-ba-blue hover:underline'
                    >
                      {website.replace(/^https?:\/\/(www\.)?/, '')}
                      <ExternalLinkIcon
                        className='size-3.5'
                        aria-hidden='true'
                      />
                    </a>
                  ) : (
                    <NotListed className='text-[13px]' />
                  )}
                </InfoRow>
                {town.address && (
                  <InfoRow icon={MapPinIcon} label='Address'>
                    {town.address}
                  </InfoRow>
                )}
              </div>
            </section>
          </div>

          {/* Map */}
          <section
            aria-labelledby='map-heading'
            className='flex min-w-0 flex-col gap-4'
          >
            <h2 id='map-heading' className={`${h2} lg:sr-only`}>
              Where it is
            </h2>
            <MunicipalityBoundaryMap
              key={town.slug}
              slug={town.slug}
              className='relative z-0 h-72 w-full overflow-hidden rounded-[18px] border border-ba-line md:h-[420px] lg:h-[540px]'
            />
            <div className='flex flex-wrap gap-x-6 gap-y-2'>
              {config.features.map && (
                <ArrowLink to={`/map?town=${town.slug}`} icon={MapIcon}>
                  Open on our map
                </ArrowLink>
              )}
              {config.features.tourism && (
                <ArrowLink to={`/tourism/${town.slug}`}>
                  Things to do in {town.name}
                </ArrowLink>
              )}
              {config.features.statistics && (
                <ArrowLink
                  to={`/statistics/barangays?town=${town.slug}`}
                  icon={UsersIcon}
                >
                  Barangays in {town.name}
                </ArrowLink>
              )}
            </div>
          </section>
        </div>

        {/* Officials */}
        <section
          aria-labelledby='officials-heading'
          className='flex flex-col gap-4'
        >
          <h2 id='officials-heading' className={h2}>
            Town officials
          </h2>
          <div className='grid items-start gap-4 md:grid-cols-2 md:gap-5'>
            {officials.length > 0 && (
              <ul className='flex flex-col rounded-[18px] border border-ba-line bg-white px-5 py-1'>
                {officials.map((o, i) => {
                  const name = /^(mr|mrs|ms)\.?\s/i.test(o.name)
                    ? formatPersonName(o.name)
                    : withHonorific(o.name);
                  return (
                    <li
                      key={`${o.name}-${i}`}
                      className='flex items-center gap-3 border-t border-ba-line py-2.5 first:border-t-0'
                    >
                      <Avatar name={name} index={i + 2} />
                      <div className='flex min-w-0 flex-1 flex-col gap-px'>
                        <p className='text-[15px] font-semibold text-ba-ink'>
                          {name}
                        </p>
                        <p className='text-[13px] text-ba-muted'>{o.role}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {officials.length <= 1 && (
              <HelpWanted
                icon={UsersIcon}
                title='Vice mayor and councilors aren’t listed yet'
                text={`Know who sits on the ${town.name} Sangguniang Bayan? Help us add them.`}
                action='Add officials'
                issueTitle={`Add ${town.name} town officials`}
              />
            )}
          </div>
        </section>

        {/* Other towns */}
        <nav aria-labelledby='other-towns' className='flex flex-col gap-3'>
          <h2 id='other-towns' className='text-base font-bold text-ba-ink'>
            Other towns
          </h2>
          <ul className='flex flex-wrap gap-2'>
            {towns
              .filter(t => t.slug !== town.slug)
              .map(t => (
                <li key={t.slug}>
                  <Link
                    to={`/government/municipalities/${t.slug}`}
                    className={chipClass()}
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        <div className='flex flex-col gap-1'>
          <SourceLine>
            Mayor and numbers: BetterAklan municipal directory. Population:{' '}
            {POPULATION_SOURCE}. Something out of date?{' '}
            <SuggestLink title={`Update for ${town.name}`}>Tell us</SuggestLink>
            .
          </SourceLine>
          {town.photo && <PhotoCredits photos={[town.photo]} />}
        </div>
      </div>
    </>
  );
}
