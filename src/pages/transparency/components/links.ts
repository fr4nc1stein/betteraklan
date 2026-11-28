import { config } from '@/lib/lguConfig';

import type { TopicLink } from '@/components/data-display/DataBlocks';

/** The FY2027 budget portal, a separate deployment scoped to Aklan. */
export const DPWH_PORTAL_URL = 'https://transparency.betteraklan.org';
export const REPORT_ISSUE_URL = `${config.portal.githubUrl}/issues/new`;

export const transparencyTopics: TopicLink[] = [
  { label: 'Overview', href: '/transparency', end: true },
  { label: 'Budget', href: '/transparency/budget' },
  { label: 'Procurement', href: '/transparency/procurement' },
  { label: 'Infrastructure', href: '/transparency/infrastructure' },
  { label: 'DPWH projects', href: DPWH_PORTAL_URL },
];

export const dataSources = [
  {
    label: 'Transparency Dashboard',
    href: 'https://transparency.bettergov.ph',
  },
  { label: 'BetterGov Data Portal', href: 'https://data.bettergov.ph' },
  {
    label: `Province of Aklan (${config.lgu.provinceWebsite.replace(/^https?:\/\//, '')})`,
    href: config.lgu.provinceWebsite,
  },
  { label: 'Freedom of Information', href: 'https://www.foi.gov.ph' },
];
