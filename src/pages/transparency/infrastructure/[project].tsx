import { useEffect, useState } from 'react';

import { Link, useParams } from 'react-router-dom';

import {
  AlertCircleIcon,
  ExternalLinkIcon,
  FileTextIcon,
  MapPinIcon,
  SearchIcon,
  VideoIcon,
} from 'lucide-react';

import {
  NotListed,
  PageHead,
  buttonPrimary,
  buttonSecondary,
} from '@/components/site';
import {
  Panel,
  SourceBox,
  StatTile,
} from '@/components/data-display/DataBlocks';
import { formatPesoWords } from '@/components/data-display/dataFormat';

import {
  ReportIssue,
  StatusPill,
} from '@/pages/transparency/components/TransparencyBlocks';

import { formatPesoAdaptive } from '@/lib/format';
import { config } from '@/lib/lguConfig';

// --- Strict Types (Matched to API Response) ---
interface ProjectComponent {
  componentId: string;
  description: string;
  infraType: string;
  typeOfWork: string;
  region: string;
  province: string;
  coordinates?: {
    latitude: number;
    longitude: number;
    source?: string;
    locationVerified?: boolean;
  };
}

interface ProjectBidder {
  name: string;
  pcabId?: string;
  participation: number;
  isWinner: boolean;
}

interface DPWHProjectDetail {
  contractId: string;
  description: string;
  category: string;
  status: string;
  budget: number;
  amountPaid: number;
  progress: number;
  location: {
    region: string;
    province: string;
    municipality?: string; // Sometimes flattened in API
    infraType: string;
    coordinates: {
      latitude: number;
      longitude: number;
      verified: boolean;
    };
  };
  infraType: string;
  contractor: string;
  startDate: string;
  completionDate?: string | null;
  infraYear: string;
  contractEffectivityDate?: string;
  expiryDate?: string;
  nysReason?: string | null;
  programName: string;
  sourceOfFunds: string;
  isVerifiedByDpwh: boolean;
  isVerifiedByPublic: boolean;
  isLive: boolean;
  livestreamUrl?: string | null;
  latitude: number;
  longitude: number;
  components?: ProjectComponent[];
  winnerNames?: string;
  bidders?: ProjectBidder[];
  procurement?: {
    contractName: string;
    abc: string;
    status: string;
    fundingInstrument: string;
    advertisementDate: string;
    bidSubmissionDeadline: string;
    dateOfAward: string;
    awardAmount: string;
  };
  links?: {
    advertisement?: string;
    contractAgreement?: string;
    noticeOfAward?: string;
    noticeToProceed?: string;
    programOfWork?: string;
    engineeringDesign?: string;
  };
  imageSummary?: {
    totalImages: number;
    latestImageDate: string;
    hasImages: boolean;
  };
}

// --- Helpers ---
const formatDate = (dateString?: string | null) => {
  if (!dateString) return null;
  try {
    return new Date(dateString).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return null;
  }
};

const formatDateTime = (dateString?: string | null) => {
  if (!dateString) return null;
  try {
    return new Date(dateString).toLocaleString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
};

const statusTone = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'green' as const;
    case 'On-Going':
      return 'blue' as const;
    case 'For Procurement':
      return 'amber' as const;
    case 'Terminated':
      return 'red' as const;
    default:
      return 'grey' as const;
  }
};

export default function InfrastructureDetail() {
  const { contractId } = useParams<{ contractId: string }>();
  const [project, setProject] = useState<DPWHProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProjectDetail = async () => {
      if (!contractId) return;
      setLoading(true);
      setError(null);

      try {
        // USE API DIRECTLY FOR FULL DETAILS
        const response = await fetch(
          `https://api.dpwh.bettergov.ph/projects/${contractId}`
        );

        if (!response.ok) {
          throw new Error(`Failed to load project: ${response.status}`);
        }

        const result = await response.json();
        setProject(result.data);
      } catch (err) {
        console.error('Error loading project detail:', err);
        setError('Project not found or service unavailable.');
      } finally {
        setLoading(false);
      }
    };

    loadProjectDetail();
  }, [contractId]);

  const InfoRow = ({
    label,
    value,
    className,
  }: {
    label: string;
    value?: string | number | null;
    className?: string;
  }) => (
    <div className={className}>
      <dt className='text-[13px] font-medium text-ba-muted'>{label}</dt>
      <dd className='mt-0.5 text-[15px] font-semibold break-words text-ba-ink'>
        {value || <span className='font-normal text-ba-faint'>Not listed</span>}
      </dd>
    </div>
  );

  const DocumentRow = ({ label, url }: { label: string; url?: string }) => {
    if (!url) return null;
    return (
      <li>
        <a
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          className='group flex items-center justify-between gap-3 rounded-xl border border-ba-line px-3.5 py-3 transition-colors hover:border-ba-blue-line hover:bg-ba-blue-weak'
        >
          <span className='flex items-center gap-2.5 text-[14px] font-semibold text-ba-ink'>
            <FileTextIcon className='size-4 text-ba-blue' aria-hidden='true' />
            {label}
          </span>
          <ExternalLinkIcon
            className='size-4 text-ba-faint group-hover:text-ba-blue'
            aria-hidden='true'
          />
        </a>
      </li>
    );
  };

  const crumbs = [
    { label: 'Transparency', href: '/transparency' },
    { label: 'Infrastructure', href: '/transparency/infrastructure' },
  ];

  if (loading)
    return (
      <div className='ba-container flex flex-col gap-4 pt-9'>
        <div className='h-5 w-1/3 animate-pulse rounded bg-ba-surface' />
        <div className='h-12 w-2/3 animate-pulse rounded bg-ba-surface' />
        <div className='h-64 w-full animate-pulse rounded-[18px] bg-ba-surface' />
      </div>
    );

  if (error || !project)
    return (
      <>
        <PageHead
          breadcrumbs={[...crumbs, { label: contractId ?? 'Project' }]}
          title='Project not available'
          description={
            error || 'We could not find this project in the DPWH records.'
          }
        />
        <div className='ba-container'>
          <div className='flex flex-col items-start gap-4 rounded-[18px] border border-ba-line p-6'>
            <AlertCircleIcon
              className='size-6 text-ba-faint'
              aria-hidden='true'
            />
            <p className='text-[15px] text-ba-muted'>
              The project service may be down, or the contract ID may have
              changed.
            </p>
            <Link to='/transparency/infrastructure' className={buttonPrimary}>
              Back to all projects
            </Link>
          </div>
        </div>
      </>
    );

  const hasDocuments =
    project.links && Object.values(project.links).some(link => !!link);
  const paidShare =
    project.budget > 0 ? (project.amountPaid / project.budget) * 100 : null;
  const lat = project.latitude || project.location.coordinates?.latitude;
  const lon = project.longitude || project.location.coordinates?.longitude;

  return (
    <>
      <PageHead
        breadcrumbs={[...crumbs, { label: project.contractId }]}
        title={
          <span className='block text-[26px] leading-[32px] md:text-[34px] md:leading-[42px]'>
            {project.description}
          </span>
        }
        description={`${project.category || 'Infrastructure project'}${
          project.location.municipality
            ? ` in ${project.location.municipality}`
            : ''
        }, ${project.location.province}. Contract ${project.contractId}.`}
      >
        <div className='flex flex-wrap items-center gap-2'>
          <StatusPill tone={statusTone(project.status)}>
            {project.status}
          </StatusPill>
          {project.isVerifiedByDpwh && (
            <StatusPill tone='green'>Verified by DPWH</StatusPill>
          )}
          {project.isLive && <StatusPill tone='red'>Live stream</StatusPill>}
        </div>
      </PageHead>

      <div className='ba-container flex flex-col gap-5 md:gap-6'>
        <section
          aria-label='Headline numbers'
          className='grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4'
        >
          <StatTile
            label='Budget'
            value={project.budget ? formatPesoWords(project.budget) : undefined}
            note='Allocated for the contract'
          />
          <StatTile
            label='Paid so far'
            value={
              project.amountPaid !== undefined && project.amountPaid !== null
                ? formatPesoWords(project.amountPaid)
                : undefined
            }
            note={
              paidShare !== null
                ? `${paidShare.toFixed(1)}% of the budget`
                : undefined
            }
          />
          <StatTile
            label='Progress'
            value={`${project.progress.toFixed(1)}%`}
            note={
              <span className='mt-1 block h-1.5 overflow-hidden rounded-full bg-ba-line'>
                <span
                  className='block h-full rounded-full bg-ba-blue'
                  style={{ width: `${Math.min(project.progress, 100)}%` }}
                />
              </span>
            }
          />
          <StatTile
            label='Fiscal year'
            value={project.infraYear || undefined}
            note={project.programName}
          />
        </section>

        <div className='grid items-start gap-5 lg:grid-cols-3'>
          <div className='flex flex-col gap-5 lg:col-span-2'>
            <Panel title='About the project'>
              <dl className='grid gap-4 sm:grid-cols-2'>
                <InfoRow label='Category' value={project.category} />
                <InfoRow
                  label='Type of work'
                  value={project.location.infraType || project.infraType}
                />
                <InfoRow label='Program' value={project.programName} />
                <InfoRow
                  label='Source of funds'
                  value={project.sourceOfFunds}
                />
              </dl>
            </Panel>

            <Panel title='Timeline'>
              <dl className='grid gap-4 sm:grid-cols-2'>
                <InfoRow label='Start' value={formatDate(project.startDate)} />
                <InfoRow
                  label='Completion'
                  value={formatDate(project.completionDate)}
                />
                <InfoRow
                  label='Contract effective'
                  value={formatDate(project.contractEffectivityDate)}
                />
                <InfoRow
                  label='Contract expiry'
                  value={formatDate(project.expiryDate)}
                />
                {project.nysReason && (
                  <InfoRow
                    label='Why it has not started'
                    value={project.nysReason}
                    className='rounded-xl bg-ba-surface p-3 sm:col-span-2'
                  />
                )}
              </dl>
            </Panel>

            <Panel title='Contractor'>
              <dl className='grid gap-4'>
                <InfoRow label='Main contractor' value={project.contractor} />
                {project.winnerNames && (
                  <InfoRow label='Winning bid' value={project.winnerNames} />
                )}
              </dl>
              {project.bidders && project.bidders.length > 0 && (
                <div>
                  <h3 className='mb-2 text-[13px] font-medium text-ba-muted'>
                    Bidders ({project.bidders.length})
                  </h3>
                  <ul className='flex flex-col gap-2'>
                    {project.bidders.map((bidder, i) => (
                      <li
                        key={`${bidder.name}-${i}`}
                        className='flex items-center justify-between gap-3 rounded-xl border border-ba-line px-3.5 py-3'
                      >
                        <span className='min-w-0'>
                          <span className='block text-[14px] font-semibold text-ba-ink'>
                            {bidder.name}
                          </span>
                          {bidder.pcabId && (
                            <span className='text-[12px] text-ba-muted'>
                              PCAB {bidder.pcabId}
                            </span>
                          )}
                        </span>
                        <span className='flex shrink-0 items-center gap-2'>
                          {bidder.isWinner && (
                            <StatusPill tone='green'>Winner</StatusPill>
                          )}
                          <span className='text-[12px] text-ba-muted tabular-nums'>
                            {bidder.participation}%
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Panel>

            {project.procurement && (
              <Panel title='Bidding'>
                <dl className='grid gap-4 sm:grid-cols-2'>
                  <InfoRow
                    label='Contract name'
                    value={project.procurement.contractName}
                    className='sm:col-span-2'
                  />
                  <InfoRow
                    label='Approved budget (ABC)'
                    value={project.procurement.abc}
                  />
                  <InfoRow
                    label='Award amount'
                    value={project.procurement.awardAmount}
                  />
                  <InfoRow
                    label='Procurement status'
                    value={project.procurement.status}
                  />
                  <InfoRow
                    label='Funding instrument'
                    value={project.procurement.fundingInstrument}
                  />
                  <InfoRow
                    label='Advertised'
                    value={formatDateTime(
                      project.procurement.advertisementDate
                    )}
                  />
                  <InfoRow
                    label='Bids due'
                    value={formatDateTime(
                      project.procurement.bidSubmissionDeadline
                    )}
                  />
                  <InfoRow
                    label='Awarded'
                    value={formatDateTime(project.procurement.dateOfAward)}
                  />
                </dl>
              </Panel>
            )}

            {project.components && project.components.length > 0 && (
              <Panel
                title={`Parts of the project (${project.components.length})`}
              >
                <ul className='flex flex-col gap-3'>
                  {project.components.map((comp, idx) => (
                    <li
                      key={comp.componentId || idx}
                      className='rounded-xl bg-ba-surface p-4'
                    >
                      <p className='text-[14px] leading-[21px] text-ba-body'>
                        {comp.description}
                      </p>
                      <p className='mt-2 text-[12px] text-ba-muted'>
                        {[comp.infraType, comp.typeOfWork]
                          .filter(Boolean)
                          .join(' · ')}
                        {comp.componentId && (
                          <span className='font-mono text-ba-faint'>
                            {' '}
                            · {comp.componentId}
                          </span>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>

          <div className='flex flex-col gap-5'>
            <Panel title='Documents'>
              {hasDocuments ? (
                <ul className='flex flex-col gap-2'>
                  <DocumentRow
                    label='Advertisement'
                    url={project.links?.advertisement}
                  />
                  <DocumentRow
                    label='Notice of award'
                    url={project.links?.noticeOfAward}
                  />
                  <DocumentRow
                    label='Contract agreement'
                    url={project.links?.contractAgreement}
                  />
                  <DocumentRow
                    label='Notice to proceed'
                    url={project.links?.noticeToProceed}
                  />
                  <DocumentRow
                    label='Program of work'
                    url={project.links?.programOfWork}
                  />
                  <DocumentRow
                    label='Engineering design'
                    url={project.links?.engineeringDesign}
                  />
                </ul>
              ) : (
                <p className='text-[14px]'>
                  <NotListed label='No public documents yet' />
                </p>
              )}
            </Panel>

            <Panel title='Location'>
              <dl>
                <InfoRow
                  label='Where'
                  value={[
                    project.location.municipality,
                    project.location.province,
                    project.location.region,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                />
              </dl>
              {lat && lon ? (
                <Link
                  to={`/map?lat=${lat}&lon=${lon}&label=${encodeURIComponent(
                    project.contractId
                  )}`}
                  className={buttonSecondary}
                >
                  <MapPinIcon className='size-4' aria-hidden='true' />
                  Show on the map
                </Link>
              ) : (
                <p className='text-[14px]'>
                  <NotListed label='Exact location not listed yet' />
                </p>
              )}
            </Panel>

            {project.imageSummary && (
              <Panel title='Site photos'>
                <p className='text-[14px] text-ba-muted'>
                  {project.imageSummary.totalImages.toLocaleString()} photos
                  {project.imageSummary.latestImageDate &&
                    `, latest ${formatDate(project.imageSummary.latestImageDate)}`}
                  .
                </p>
              </Panel>
            )}

            {project.isLive && project.livestreamUrl && (
              <a
                href={project.livestreamUrl}
                target='_blank'
                rel='noreferrer'
                className={buttonPrimary}
              >
                <VideoIcon className='size-4' aria-hidden='true' />
                Watch the live feed
              </a>
            )}

            <Panel title='Check it yourself'>
              <p className='-mt-2 text-[14px] leading-[21px] text-ba-muted'>
                See photos and reports from people near the site, or add your
                own.
              </p>
              <a
                href={`https://bisto.ph/project/${encodeURIComponent(project.contractId)}`}
                target='_blank'
                rel='noreferrer'
                className={buttonSecondary}
              >
                <SearchIcon className='size-4' aria-hidden='true' />
                Find it on Bisto.ph
              </a>
            </Panel>
          </div>
        </div>

        <SourceBox>
          Source:{' '}
          <a
            href='https://transparency.bettergov.ph/dpwh/'
            target='_blank'
            rel='noopener noreferrer'
            className='font-medium text-ba-blue hover:underline'
          >
            DPWH Infrastructure Transparency Interface
          </a>{' '}
          via {config.portal.name}. Budget{' '}
          {formatPesoAdaptive(project.budget).fullString} as reported by DPWH.
        </SourceBox>

        <ReportIssue
          title='Is this project different on the ground?'
          text='Tell us what you saw and when, and we will check it against the DPWH record.'
        />
      </div>
    </>
  );
}
