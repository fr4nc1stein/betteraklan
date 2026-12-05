import { FC, ReactNode } from 'react';

import { Link, useParams } from 'react-router-dom';

import { format, isValid } from 'date-fns';
import {
  ArrowRightIcon,
  BanknoteIcon,
  BookOpenIcon,
  Building2Icon,
  CalendarCheckIcon,
  CalendarIcon,
  CheckIcon,
  ClipboardListIcon,
  ClockIcon,
  ExternalLinkIcon,
  FileTextIcon,
  InfoIcon,
  LinkIcon,
  LucideIcon,
  PencilIcon,
  ShieldCheckIcon,
  TimerIcon,
  UsersIcon,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import {
  ArrowLink,
  buttonPrimary,
  buttonSecondary,
  chipClass,
  IconTile,
  NotListed,
  PageHead,
} from '@/components/site';
import { getRelatedServices, getServiceBySlug } from '@/lib/services';
import { cn } from '@/lib/utils';

import departmentsData from '@/data/directory/departments.json';
import executiveData from '@/data/directory/executive.json';
import legislativeData from '@/data/directory/legislative.json';
import type { QuickInfo, Source } from '@/types/servicesTypes';

import { CannotFindIt } from './components/CannotFindIt';
import { DetailCard } from './components/DetailCard';
import { FeesCard } from './components/FeesCard';
import { ProcessTimeline } from './components/ProcessTimeline';
import { RequirementGrid } from './components/RequirementGrid';
import { ServiceResult, ServiceTags } from './components/ServiceResult';
import { SupportingDocumentsDetail } from './components/SupportingDocumentsDetail';
import {
  cleanText,
  getServiceEntry,
  listingMode,
  ServiceEntry,
  suggestEditUrl,
  timeLimitLabel,
  titleCase,
} from './serviceModel';

const QUICK_INFO_CONFIG: Record<
  keyof QuickInfo,
  { label: string; icon: LucideIcon }
> = {
  processingTime: { label: 'Processing time', icon: ClockIcon },
  fee: { label: 'Fee', icon: FileTextIcon },
  whoCanApply: { label: 'Who can apply', icon: UsersIcon },
  appointmentType: { label: 'Appointment', icon: CalendarIcon },
  validity: { label: 'Valid for', icon: CalendarCheckIcon },
  documents: { label: 'Documents', icon: FileTextIcon },
};

const TRANSACTION_TYPES: Record<string, string> = {
  G2C: 'Citizens (G2C)',
  G2B: 'Businesses (G2B)',
  G2G: 'Government offices (G2G)',
};

interface Fact {
  label: string;
  icon: LucideIcon;
  value?: string | null;
}

/** One key fact; missing values ask for help instead of showing nothing. */
const FactTile: FC<Fact> = ({ label, icon: Icon, value }) => (
  <div className='flex items-start gap-3 rounded-2xl border border-ba-line bg-white p-4'>
    <span
      className='flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ba-blue-weak text-ba-blue'
      aria-hidden='true'
    >
      <Icon className='size-[18px]' />
    </span>
    <div className='flex min-w-0 flex-col gap-0.5'>
      <p className='text-[12px] font-bold tracking-[0.72px] text-ba-faint uppercase'>
        {label}
      </p>
      {value ? (
        <p className='text-[15px] leading-[21px] font-semibold text-ba-ink'>
          {value}
        </p>
      ) : (
        <NotListed className='text-[14px]' />
      )}
    </div>
  </div>
);

const SideCard: FC<{
  title: string;
  children: ReactNode;
  className?: string;
}> = ({ title, children, className }) => (
  <section
    className={cn(
      'flex flex-col gap-3 rounded-2xl border border-ba-line bg-white p-5',
      className
    )}
  >
    <h2 className='text-[16px] font-bold text-ba-ink'>{title}</h2>
    {children}
  </section>
);

export default function ServiceDetail() {
  const { service: serviceSlug } = useParams<{ service: string }>();
  const slug = serviceSlug ? decodeURIComponent(serviceSlug) : '';
  const service = slug ? getServiceBySlug(slug) : undefined;
  const entry = slug ? getServiceEntry(slug) : undefined;

  if (!service || !entry) {
    return (
      <>
        <SEO title='Service not found' noIndex />
        <div className='bg-ba-surface'>
          <PageHead
            breadcrumbs={[
              { label: 'Services', href: '/services' },
              { label: 'Not found' },
            ]}
            title='Service not found'
            description='This service may have moved or been merged with another one.'
            actions={
              <Link to='/services' className={buttonPrimary}>
                All services
              </Link>
            }
          />
        </div>
        <div className='ba-container py-10 md:py-14'>
          <CannotFindIt query={slug.replace(/-/g, ' ')} />
        </div>
      </>
    );
  }

  return <ServiceDetailView service={service} entry={entry} />;
}

function ServiceDetailView({
  service,
  entry,
}: {
  service: NonNullable<ReturnType<typeof getServiceBySlug>>;
  entry: ServiceEntry;
}) {
  const title = cleanText(service.plainLanguageName || service.service);
  const officialName = cleanText(service.service);
  const { charter } = service;
  const isOfficialSource = service.source !== 'community';
  const isTransaction = service.type === 'transaction';
  const needsVerification = service.needsVerification === true;
  const helpUrl = suggestEditUrl(service.service);
  const updatedAt = service.updatedAt ? new Date(service.updatedAt) : null;
  const hasUpdated = updatedAt !== null && isValid(updatedAt);

  const officeSlugs = (
    Array.isArray(service.officeSlug)
      ? service.officeSlug
      : [service.officeSlug]
  ).filter(Boolean);

  const involvedOffices = [
    ...departmentsData
      .filter(d => officeSlugs.includes(d.slug))
      .map(d => ({
        slug: d.slug,
        name: titleCase(d.office_name),
        href: `/government/departments/${d.slug}`,
      })),
    ...executiveData
      .filter(e => officeSlugs.includes(e.slug))
      .map(e => ({
        slug: e.slug,
        name: titleCase(e.role),
        href: `/government/executive/${e.slug}`,
      })),
    ...legislativeData
      .filter(l => officeSlugs.includes(l.slug))
      .map(l => ({
        slug: l.slug,
        name: titleCase(l.chamber),
        href: `/government/legislative/${l.slug}`,
      })),
  ];

  /* Key facts: Citizen's Charter fields, or the community quick info */
  const facts: Fact[] = isOfficialSource
    ? [
        {
          label: charter?.stepTimes
            ? 'Time by step'
            : charter
              ? 'Processing time'
              : 'Time at the counter',
          icon: ClockIcon,
          value:
            service.processingTime ??
            charter?.stepTimes?.join(' · ') ??
            (charter ? 'See the cited Charter pages' : undefined),
        },
        {
          label: charter ? 'Classification' : 'Legal time limit',
          icon: TimerIcon,
          value: charter
            ? (service.classification ?? 'See the cited Charter pages')
            : (timeLimitLabel(service.classification) ??
              service.turnaroundTime),
        },
        {
          label: 'Who can apply',
          icon: UsersIcon,
          value: service.whoMayAvail,
        },
        ...(service.typeOfTransaction
          ? [
              {
                label: 'For',
                icon: Building2Icon,
                value:
                  TRANSACTION_TYPES[service.typeOfTransaction] ??
                  service.typeOfTransaction,
              },
            ]
          : []),
      ]
    : service.quickInfo
      ? (Object.entries(service.quickInfo) as [keyof QuickInfo, string][]).map(
          ([key, value]) => ({
            label: QUICK_INFO_CONFIG[key]?.label ?? key,
            icon: QUICK_INFO_CONFIG[key]?.icon ?? FileTextIcon,
            value,
          })
        )
      : [];

  /* Tags describe this version, not the whole merged entry */
  const listingEntry: ServiceEntry = {
    ...entry,
    mode: listingMode(service),
    classification: service.classification ?? null,
  };

  const onlineUrl = service.website || service.url;
  const description =
    service.description ||
    (charter && entry.office) ||
    (entry.office
      ? `From the ${entry.office}: what you need, the steps, the fees and how long it takes.`
      : 'What you need, the steps, the fees and how long it takes.');
  const related = getRelatedServices(service, 6)
    .map(s => getServiceEntry(s.slug))
    .filter(
      (e, i, all): e is ServiceEntry =>
        !!e &&
        e.slug !== entry.slug &&
        all.findIndex(x => x?.slug === e.slug) === i
    )
    .slice(0, 3);

  return (
    <>
      <SEO
        title={title}
        description={
          service.description ||
          `${title} in Aklan: requirements, steps and fees.`
        }
        keywords={[title, entry.category.label, 'Aklan', 'requirements']}
      />

      <div className='bg-ba-surface [overflow-wrap:anywhere]'>
        <PageHead
          breadcrumbs={[
            { label: 'Services', href: '/services' },
            {
              label: entry.category.label,
              href: `/services?category=${entry.category.slug}`,
            },
            { label: title },
          ]}
          title={title}
          description={description}
          actions={
            onlineUrl ? (
              <a
                href={onlineUrl}
                target='_blank'
                rel='noreferrer'
                className={buttonPrimary}
              >
                {isTransaction ? 'Apply online' : 'Open the official page'}
                <ExternalLinkIcon className='size-4' aria-hidden='true' />
              </a>
            ) : undefined
          }
        >
          <div className='flex flex-col gap-4'>
            <ServiceTags entry={listingEntry} />
            {entry.listings.length > 1 && (
              <div className='flex flex-col gap-2'>
                <p className='text-[14px] font-medium text-ba-muted'>
                  This service has {entry.listings.length} versions in the
                  citizen’s charter:
                </p>
                <div className='flex flex-wrap gap-2'>
                  {entry.listings.map(l => (
                    <Link
                      key={l.slug}
                      to={`/services/${l.slug}`}
                      className={chipClass(l.slug === service.slug)}
                      aria-current={
                        l.slug === service.slug ? 'page' : undefined
                      }
                    >
                      {l.slug === service.slug && (
                        <CheckIcon className='size-3.5' aria-hidden='true' />
                      )}
                      {cleanText(l.service)}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </PageHead>
      </div>

      <div className='ba-container grid grid-cols-1 gap-6 pt-6 pb-16 md:pt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:pb-[72px]'>
        <div className='flex min-w-0 flex-col gap-6 [overflow-wrap:anywhere]'>
          {facts.length > 0 && (
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              {facts.map(f => (
                <FactTile key={f.label} {...f} />
              ))}
            </div>
          )}

          {needsVerification && (
            <div className='flex items-start gap-3 rounded-2xl bg-[#fffaeb] p-4 text-[14px] leading-[21px] text-ba-body'>
              <InfoIcon
                className='mt-0.5 size-5 shrink-0 text-[#b54708]'
                aria-hidden='true'
              />
              <p>
                <span className='font-bold text-ba-ink'>
                  Details are being checked.
                </span>{' '}
                Requirements, steps and fees will be added as we verify them
                against the official citizen’s charter.
              </p>
            </div>
          )}

          {charter && !service.fees && (
            <DetailCard title='Fees' icon={BanknoteIcon}>
              {charter.feeLines?.length ? (
                <ul className='space-y-2 text-[15px] text-ba-body'>
                  {charter.feeLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p>Check the cited Charter pages for applicable fees.</p>
              )}
            </DetailCard>
          )}

          {isOfficialSource && service.fees && <FeesCard fees={service.fees} />}

          {charter && !service.detailedRequirements?.length && (
            <DetailCard title='What you need' icon={ClipboardListIcon}>
              {service.detailedRequirements
                ? 'The Charter checklist lists no documents.'
                : 'Check the cited Charter pages for requirements.'}
            </DetailCard>
          )}
          {isOfficialSource && service.detailedRequirements?.length ? (
            <RequirementGrid
              requirements={service.detailedRequirements}
              showCount={!charter}
            />
          ) : null}

          {isOfficialSource &&
            service.supportingDocumentsDetail &&
            Object.keys(service.supportingDocumentsDetail).length > 0 && (
              <SupportingDocumentsDetail
                detail={service.supportingDocumentsDetail}
              />
            )}

          {isOfficialSource && service.clientSteps?.length ? (
            <ProcessTimeline steps={service.clientSteps} />
          ) : null}

          {!isOfficialSource && service.steps && service.steps.length > 0 && (
            <DetailCard
              title={isTransaction ? 'How to apply' : 'What to know'}
              icon={ClipboardListIcon}
            >
              <ol className='flex flex-col gap-4'>
                {service.steps.map((step, idx) => (
                  <li key={idx} className='flex gap-4'>
                    <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-ba-blue-weak text-[14px] font-bold text-ba-blue'>
                      {idx + 1}
                    </span>
                    <p className='pt-1 text-[15px] leading-[22px] text-ba-body'>
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </DetailCard>
          )}

          {!isOfficialSource && service.requirements?.length ? (
            <DetailCard title='What you need' icon={FileTextIcon}>
              <ul className='flex flex-col gap-2'>
                {service.requirements.map((r, idx) => (
                  <li
                    key={idx}
                    className='flex items-start gap-2.5 text-[15px] leading-[22px] text-ba-body'
                  >
                    <CheckIcon
                      className='mt-1 size-4 shrink-0 text-ba-blue'
                      aria-hidden='true'
                    />
                    {r}
                  </li>
                ))}
              </ul>
            </DetailCard>
          ) : null}

          {service.sources && service.sources.length > 0 && (
            <DetailCard title='Sources' icon={BookOpenIcon}>
              {charter?.notes?.map(note => (
                <p key={note} className='mb-3 text-[15px] text-ba-body'>
                  {note}
                </p>
              ))}
              <ul className='flex flex-col gap-2.5'>
                {service.sources.map((source: Source, idx: number) => (
                  <li
                    key={idx}
                    className='flex items-start gap-2.5 text-[15px]'
                  >
                    <LinkIcon
                      className='mt-1 size-4 shrink-0 text-ba-muted'
                      aria-hidden='true'
                    />
                    {source.url ? (
                      <a
                        href={source.url}
                        target='_blank'
                        rel='noreferrer'
                        className='font-semibold text-ba-blue hover:underline'
                      >
                        {source.name}
                      </a>
                    ) : (
                      <span className='text-ba-body'>{source.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </DetailCard>
          )}

          {related.length > 0 && (
            <section
              aria-labelledby='related-heading'
              className='flex flex-col gap-3.5 pt-2'
            >
              <div className='flex items-center justify-between gap-4'>
                <h2
                  id='related-heading'
                  className='text-[18px] font-bold text-ba-ink'
                >
                  Related services
                </h2>
                <ArrowLink to={`/services?category=${entry.category.slug}`}>
                  All in {entry.category.label.toLowerCase()}
                </ArrowLink>
              </div>
              <ul className='flex flex-col gap-3'>
                {related.map(r => (
                  <li key={r.slug}>
                    <ServiceResult entry={r} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className='flex min-w-0 flex-col gap-5 [overflow-wrap:anywhere]'>
          <SideCard title='Where this comes from'>
            <div className='flex items-start gap-3'>
              <IconTile
                icon={isOfficialSource ? ShieldCheckIcon : UsersIcon}
                size='sm'
                className={
                  isOfficialSource ? undefined : 'bg-[#fffaeb] text-[#b54708]'
                }
              />
              <div className='flex flex-col gap-1'>
                <p className='text-[15px] font-semibold text-ba-ink'>
                  {isOfficialSource
                    ? 'Official citizen’s charter'
                    : 'Community-added · not verified yet'}
                </p>
                <p className='text-[14px] leading-5 text-ba-muted'>
                  {charter
                    ? 'From the 2026 Aklan Citizen’s Charter. See Sources for the full procedure and page numbers.'
                    : isOfficialSource
                      ? `Copied from the office’s citizen’s charter${service.serviceNumber ? ` (service ${service.serviceNumber})` : ''}. Check with the office before you go.`
                      : 'Added by volunteers from public information. Please check with the office before you go.'}
                </p>
                {hasUpdated && (
                  <p className='text-[13px] text-ba-faint'>
                    Last checked {format(updatedAt!, 'MMMM yyyy')}
                  </p>
                )}
                {entry.listings.length > 1 && (
                  <p className='text-[13px] text-ba-faint'>
                    Official name: {officialName}
                  </p>
                )}
              </div>
            </div>
          </SideCard>

          {(involvedOffices.length > 0 || entry.office) && (
            <SideCard title='Where to go'>
              {charter &&
                entry.office &&
                involvedOffices.length > 0 &&
                !involvedOffices.some(o => o.name === entry.office) && (
                  <p className='font-semibold text-ba-ink'>{entry.office}</p>
                )}
              {charter?.division && charter.division !== entry.office && (
                <p className='text-sm text-ba-body'>{charter.division}</p>
              )}
              {involvedOffices.length > 0 ? (
                <ul className='flex flex-col divide-y divide-ba-line'>
                  {involvedOffices.map(off => (
                    <li key={off.slug} className='py-2.5 first:pt-0 last:pb-0'>
                      <Link
                        to={off.href}
                        className='group flex items-center justify-between gap-3'
                      >
                        <span className='text-[15px] font-semibold text-ba-ink group-hover:text-ba-blue'>
                          {off.name}
                        </span>
                        <ArrowRightIcon
                          className='size-4 shrink-0 text-ba-faint group-hover:text-ba-blue'
                          aria-hidden='true'
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className='text-[15px] font-semibold text-ba-ink'>
                  {entry.office}
                </p>
              )}
              <ArrowLink to='/government/departments' className='text-[14px]'>
                Office directory
              </ArrowLink>
            </SideCard>
          )}

          <SideCard title='Help keep this right' className='bg-ba-surface'>
            <p className='text-[14px] leading-5 text-ba-muted'>
              Found a mistake or something out of date? BetterAklan is run by
              volunteers and fixes are welcome.
            </p>
            <a
              href={helpUrl}
              target='_blank'
              rel='noreferrer'
              className={cn(buttonSecondary, 'w-full')}
            >
              <PencilIcon className='size-4' aria-hidden='true' />
              Suggest an edit
            </a>
          </SideCard>
        </aside>
      </div>
    </>
  );
}
