import { config } from '../lib/lguConfig';
import { lguLabels } from '../lib/lguLabels';
import { NavigationItem } from '../types';
import serviceCategories from './service_categories.json';

interface Category {
  name: string;
  slug: string;
}

export const mainNavigation: NavigationItem[] = [
  {
    label: 'Services',
    href: '/services',
    children: [
      { label: 'All services', href: '/services' },
      ...(serviceCategories.categories as Category[]).map(category => ({
        label: category.name,
        href: `/services?category=${category.slug}`,
      })),
    ],
  },
  {
    label: 'Government',
    href: '/government',
    children: [
      { label: 'Elected officials', href: '/government/elected-officials' },
      { label: 'Departments', href: '/government/departments' },
      { label: 'Municipalities', href: '/government/municipalities' },
    ],
  },
  {
    label: 'Transparency',
    href: '/transparency',
    children: [
      { label: 'Overview', href: '/transparency' },
      { label: 'Budget', href: '/transparency/budget' },
      { label: 'Procurement', href: '/transparency/procurement' },
      {
        // The FY2027 budget transparency portal: a separate deployment of
        // bettergovph/transparency-portal, scoped to Aklan's two districts.
        label: 'DPWH Projects',
        href: 'https://transparency.betteraklan.org',
        target: '_blank',
      },
    ],
    ...(config.features.transparency ? {} : { hidden: true }),
  },
  {
    // Sibling deployments of the Better Aklan project. These live on their own
    // subdomains, so the parent is a dropdown trigger only ('#') with no page
    // of its own.
    label: 'Projects',
    href: '#',
    children: [
      {
        label: 'Dynasties Map',
        href: 'https://dynasties.betteraklan.org/',
        target: '_blank',
      },
      {
        label: 'Transparency Portal',
        href: 'https://transparency.betteraklan.org/',
        target: '_blank',
      },
    ],
  },
  {
    label: 'Statistics',
    href: '/statistics',
    ...(config.features.statistics ? {} : { hidden: true }),
  },
  {
    label: 'Tourism',
    href: '/tourism',
    ...(config.features.tourism ? {} : { hidden: true }),
  },
  {
    label: 'Map',
    href: '/map',
    ...(config.features.map ? {} : { hidden: true }),
  },
  {
    label: 'Chat',
    href: '/chat',
    ...(config.features.citizensCharterChat ? {} : { hidden: true }),
  },
  {
    label: 'OpenLGU',
    href: '/openlgu',
    children: [
      { label: 'Ordinances', href: '/openlgu?type=ordinance' },
      { label: 'Resolutions', href: '/openlgu?type=resolution' },
      { label: 'Executive Orders', href: '/openlgu?type=executive_order' },
    ],
    ...(config.features.openLGU ? {} : { hidden: true }),
  },
].filter(item => !(item as NavigationItem & { hidden?: boolean }).hidden);

/** Utility links in the dark notice bar (desktop). */
export const utilityNavigation: NavigationItem[] = [
  { label: 'Join us', href: '/join-us' },
  { label: 'About', href: '/about' },
  { label: 'Open data', href: 'https://data.bettergov.ph', target: '_blank' },
];

/** Province-wide emergency hotlines (BetterGov hotlines directory). */
export const emergencyHotlinesUrl = `https://hotlines.bettergov.ph/?province=${encodeURIComponent(config.lgu.province)}`;

/**
 * Second-level menu for every Tourism page (Figma: "Tourism sub-nav").
 * Things to do / Festivals / Towns are sections of the overview page.
 */
export const tourismTabs: NavigationItem[] = [
  { label: 'Overview', href: '/tourism' },
  { label: 'Things to do', href: '/tourism#things-to-do' },
  { label: 'Festivals', href: '/tourism#festivals' },
  { label: 'Where to stay', href: '/tourism/accommodations' },
  ...(config.features.airports
    ? [{ label: 'Getting here', href: '/tourism/getting-here' }]
    : []),
  { label: 'Towns', href: '/tourism#towns' },
  { label: 'Explore map', href: '/tourism/explore' },
  ...(config.features.map ? [{ label: 'Map', href: '/map' }] : []),
];

/** Second-level menu for every Government page (Figma: "Section tabs"). */
export const governmentTabs: NavigationItem[] = [
  { label: 'Elected officials', href: '/government/elected-officials' },
  { label: 'Departments', href: '/government/departments' },
  { label: 'Municipalities', href: '/government/municipalities' },
];

export const footerNavigation = {
  brand: {
    title: config.portal.name,
    description: `An open-source initiative giving everyone clear access to municipal services, local legislation and public data for the people of ${config.lgu.name}.`,
  },

  mainSections: [
    {
      title: 'Local services',
      links: [
        { label: 'All services', href: '/services' },
        {
          label: 'Certificates & vital records',
          href: '/services?category=certificates-vital-records',
        },
        {
          label: 'Business, trade & investment',
          href: '/services?category=business-trade-investment',
        },
        {
          label: 'Health & wellness',
          href: '/services?category=health-wellness',
        },
        {
          label: 'Social services',
          href: '/services?category=social-services-assistance',
        },
      ],
    },
    {
      title: `${lguLabels.adjective} government`,
      links: [
        { label: 'Elected officials', href: '/government/elected-officials' },
        { label: 'Departments', href: '/government/departments' },
        ...(config.features.openLGU
          ? [{ label: 'OpenLGU Portal', href: '/openlgu' }]
          : []),
        ...(config.features.transparency
          ? [{ label: 'Transparency', href: '/transparency' }]
          : []),
        ...(config.features.statistics
          ? [{ label: 'Statistics', href: '/statistics' }]
          : []),
      ],
    },
    {
      title: 'BetterGov network',
      links: [
        {
          label: 'BetterGov.ph',
          href: 'https://bettergov.ph',
          target: '_blank',
        },
        {
          label: 'Open Data Portal',
          href: 'https://data.bettergov.ph',
          target: '_blank',
        },
        {
          label: 'SALN Tracker',
          href: 'https://saln.bettergov.ph',
          target: '_blank',
        },
        {
          label: 'Budget Tracker',
          href: 'https://budget.bettergov.ph',
          target: '_blank',
        },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: `About ${config.lgu.name}`, href: '/about-aklan' },
        {
          label: config.lgu.officialWebsite.replace(/^https?:\/\//, ''),
          href: config.lgu.officialWebsite,
          target: '_blank',
        },
        {
          label: 'Freedom of Information',
          href: 'https://www.foi.gov.ph',
          target: '_blank',
        },
        {
          label: 'Emergency hotlines',
          href: emergencyHotlinesUrl,
          target: '_blank',
        },
        {
          label: 'Report an error',
          href: `${config.portal.githubUrl}/issues/new`,
          target: '_blank',
        },
      ],
    },
  ],
  bottomLinks: [
    { label: 'GitHub', href: config.portal.githubUrl, target: '_blank' },
    { label: 'Sitemap', href: '/sitemap' },
  ],
  socialLinks: [
    {
      label: 'Facebook',
      href: config.portal.facebookUrl,
      target: '_blank',
    },
    {
      label: 'Discord',
      href: config.portal.discordUrl,
      target: '_blank',
    },
    {
      label: 'GitHub',
      href: config.portal.githubUrl,
      target: '_blank',
    },
  ],
};
