import { Link, useParams } from 'react-router-dom';

import {
  ChevronRightIcon,
  ClipboardListIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
} from 'lucide-react';

import {
  NotListed,
  PageHead,
  buttonPrimary,
  buttonSecondary,
} from '@/components/site';

import mergedServicesData from '@/data/citizens-charter/merged-services.json';

import {
  HelpWanted,
  InfoRow,
  SourceLine,
  SuggestLink,
} from '../components/DirectoryUI';
import {
  capitolTrunkline,
  offices,
  phoneLabel,
  splitLocal,
  telHref,
} from '../lib/directory';

interface ServiceRecord {
  slug: string;
  service: string;
  plainLanguageName?: string;
  officeSlug?: string | string[];
  category?: { name: string; slug: string };
}

const services = mergedServicesData as ServiceRecord[];

const crumbs = [
  { label: 'Government', href: '/government' },
  { label: 'Departments', href: '/government/departments' },
];

export default function DepartmentDetail() {
  const { department: slug } = useParams();
  const office = offices.find(o => o.slug === slug);

  if (!office) {
    return (
      <>
        <PageHead
          breadcrumbs={[...crumbs, { label: 'Not found' }]}
          title='Office not found'
          description='We could not find that provincial office. It may have been renamed or merged.'
        />
        <div className='ba-container pb-16'>
          <Link to='/government/departments' className={buttonPrimary}>
            See all provincial offices
          </Link>
        </div>
      </>
    );
  }

  const officeServices = services.filter(s => {
    const slugs = Array.isArray(s.officeSlug)
      ? s.officeSlug
      : s.officeSlug
        ? [s.officeSlug]
        : [];
    return slugs.includes(office.slug);
  });

  const related = offices.filter(
    o => o.group.id === office.group.id && o.slug !== office.slug
  );

  const primaryPhone = office.phones[0];
  const primaryTel = telHref(primaryPhone);

  return (
    <>
      <PageHead
        breadcrumbs={[...crumbs, { label: office.name }]}
        title={office.name}
        description={`${office.group.label} office at the ${office.address ?? 'Provincial Capitol'}. Who heads it, how to reach it and what it can help you with.`}
        actions={
          primaryPhone && primaryTel ? (
            <a href={primaryTel} className={buttonPrimary}>
              <PhoneIcon className='size-4' aria-hidden='true' />
              Call {phoneLabel(primaryPhone).replace(/^Local/, 'local')}
            </a>
          ) : undefined
        }
      />

      <div className='ba-container grid gap-6 pt-2 pb-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8'>
        <div className='flex min-w-0 flex-col gap-8'>
          {/* Contact */}
          <section
            aria-labelledby='contact-heading'
            className='flex flex-col gap-4'
          >
            <h2
              id='contact-heading'
              className='text-[22px] font-extrabold tracking-[-0.12px] text-ba-ink md:text-2xl'
            >
              How to reach the office
            </h2>
            <div className='rounded-[18px] border border-ba-line bg-white px-5 py-1.5 shadow-[0_4px_7px_rgba(10,23,51,0.04)]'>
              <InfoRow icon={UserIcon} label='Head of office'>
                {office.head ?? <NotListed className='text-[13px]' />}
                {office.headEmail && (
                  <a
                    href={`mailto:${office.headEmail}`}
                    className='mt-0.5 block text-sm text-ba-blue hover:underline'
                  >
                    {office.headEmail}
                  </a>
                )}
              </InfoRow>
              <InfoRow
                icon={PhoneIcon}
                label={office.phones.length > 1 ? 'Phone numbers' : 'Phone'}
              >
                {office.phones.length > 0 ? (
                  <ul className='flex flex-col gap-1'>
                    {office.phones.map(p => {
                      const tel = telHref(p);
                      const { trunk, local } = splitLocal(p);
                      const viaCapitol = local && trunk === capitolTrunkline;
                      return (
                        <li key={p}>
                          {tel ? (
                            <a
                              href={tel}
                              className='font-semibold text-ba-blue hover:underline'
                            >
                              {viaCapitol ? `Local ${local}` : p}
                            </a>
                          ) : (
                            <span className='font-semibold'>{p}</span>
                          )}
                          {viaCapitol && (
                            <span className='text-sm text-ba-muted'>
                              {' '}
                              · call {trunk}, then dial {local}
                            </span>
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
                {office.email ? (
                  <a
                    href={`mailto:${office.email}`}
                    className='font-semibold text-ba-blue hover:underline'
                  >
                    {office.email}
                  </a>
                ) : (
                  <NotListed className='text-[13px]' />
                )}
              </InfoRow>
              {office.website && (
                <InfoRow icon={GlobeIcon} label='Website'>
                  <a
                    href={office.website}
                    target='_blank'
                    rel='noreferrer'
                    className='inline-flex items-center gap-1.5 font-semibold text-ba-blue hover:underline'
                  >
                    {office.website.replace(/^https?:\/\//, '')}
                    <ExternalLinkIcon className='size-3.5' aria-hidden='true' />
                  </a>
                </InfoRow>
              )}
              {office.address && (
                <InfoRow icon={MapPinIcon} label='Address'>
                  {office.address}
                </InfoRow>
              )}
            </div>
          </section>

          {/* Services */}
          <section
            aria-labelledby='services-heading'
            className='flex flex-col gap-4'
          >
            <div className='flex items-end justify-between gap-4'>
              <h2
                id='services-heading'
                className='text-[22px] font-extrabold tracking-[-0.12px] text-ba-ink md:text-2xl'
              >
                Services from this office
              </h2>
              {officeServices.length > 0 && (
                <span className='text-[13px] whitespace-nowrap text-ba-muted'>
                  {officeServices.length}{' '}
                  {officeServices.length === 1 ? 'service' : 'services'}
                </span>
              )}
            </div>
            {officeServices.length > 0 ? (
              <ul className='overflow-hidden rounded-[18px] border border-ba-line bg-white'>
                {officeServices.map(s => (
                  <li
                    key={s.slug}
                    className='border-t border-ba-line first:border-t-0'
                  >
                    <Link
                      to={`/services/${s.slug}`}
                      className='group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-ba-surface/70'
                    >
                      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                        <span className='text-[15px] font-semibold text-ba-ink group-hover:text-ba-blue'>
                          {s.plainLanguageName || s.service}
                        </span>
                        {s.category && (
                          <span className='text-[13px] text-ba-muted'>
                            {s.category.name}
                          </span>
                        )}
                      </span>
                      <ChevronRightIcon
                        className='size-[18px] shrink-0 text-ba-faint'
                        aria-hidden='true'
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <HelpWanted
                icon={ClipboardListIcon}
                title='No services listed for this office yet'
                text='Know what this office can help with? Tell us so others can find it.'
                action='Suggest a service'
                issueTitle={`Add services for ${office.name}`}
              />
            )}
          </section>
        </div>

        {/* Side column */}
        <aside className='flex flex-col gap-4'>
          {related.length > 0 && (
            <section
              aria-labelledby='related-heading'
              className='overflow-hidden rounded-[18px] border border-ba-line bg-white'
            >
              <div className='flex items-center gap-3 bg-ba-surface px-5 py-3.5'>
                <span
                  className='flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-white text-ba-blue'
                  aria-hidden='true'
                >
                  <office.group.icon className='size-4' />
                </span>
                <h2
                  id='related-heading'
                  className='min-w-0 flex-1 text-base font-bold text-ba-ink'
                >
                  More in {office.group.label.toLowerCase()}
                </h2>
              </div>
              <ul>
                {related.map(o => (
                  <li key={o.slug} className='border-t border-ba-line'>
                    <Link
                      to={`/government/departments/${o.slug}`}
                      className='group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-ba-surface/70'
                    >
                      <span className='min-w-0 flex-1 text-sm font-semibold text-ba-ink group-hover:text-ba-blue'>
                        {o.name}
                      </span>
                      <ChevronRightIcon
                        className='size-4 shrink-0 text-ba-faint'
                        aria-hidden='true'
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Link to='/government/departments' className={buttonSecondary}>
            All {offices.length} provincial offices
          </Link>
        </aside>

        <div className='lg:col-span-2'>
          <SourceLine>
            Source: BetterAklan provincial directory and the Citizen’s Charter.
            Numbers change, so{' '}
            <SuggestLink title={`Update for ${office.name}`}>
              tell us
            </SuggestLink>{' '}
            if something is wrong.
          </SourceLine>
        </div>
      </div>
    </>
  );
}
