/**
 * Helpers shared by the Government pages (elected officials, departments,
 * municipalities): name formatting, tap-to-call links, the "add it" link for
 * missing data, and the grouped provincial-office catalogue.
 */
import {
  BriefcaseIcon,
  Building2Icon,
  HeartPulseIcon,
  LucideIcon,
  SproutIcon,
  WrenchIcon,
} from 'lucide-react';

import { config } from '@/lib/lguConfig';

import departmentsData from '@/data/directory/departments.json';
import legislativeData from '@/data/directory/legislative.json';
import municipalData from '@/data/directory/municipal.json';
import { Photo, municipalityPhotos, photos } from '@/data/photos';
import populationData from '@/data/statistics/population.json';

/* -------------------------------------------------------------------------- */
/* Missing data: ask for help instead of showing a blank                      */
/* -------------------------------------------------------------------------- */

/** GitHub "new issue" link, optionally with a pre-filled title. */
export const suggestUrl = (title?: string): string => {
  const base = `${config.portal.githubUrl.replace(/\/$/, '')}/issues/new`;
  return title ? `${base}?title=${encodeURIComponent(title)}` : base;
};

/* -------------------------------------------------------------------------- */
/* Names                                                                      */
/* -------------------------------------------------------------------------- */

const UPPER_WORDS = new Set(['II', 'III', 'IV', 'CPA', 'MD', 'RN', 'PHD']);
const HONORIFICS = /^(hon|mr|mrs|ms|atty|dr|engr|arch|prof)\.?$/i;
const SUFFIXES = /^(jr|sr|ii|iii|iv|cpa|md|rn|phd)\.?$/i;

/** "HON. FROLIBAR S. BAUTISTA, CPA" → "Hon. Frolibar S. Bautista, CPA" */
export function formatPersonName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map(word => {
      const bare = word.replace(/[.,]/g, '').toUpperCase();
      if (UPPER_WORDS.has(bare)) return word.toUpperCase();
      return word
        .toLowerCase()
        .replace(/(^|[-'(])(\p{L})/gu, (_, p: string, c: string) =>
          p.concat(c.toUpperCase())
        );
    })
    .join(' ');
}

/** Adds "Hon." unless the name already carries a title. */
export function withHonorific(name: string): string {
  const formatted = formatPersonName(name);
  const first = formatted.split(' ')[0] ?? '';
  return HONORIFICS.test(first) ? formatted : `Hon. ${formatted}`;
}

/** "Hon. Edmundo M. Tolentino, Jr." → "ET" */
export function initials(name: string): string {
  const words = name
    .replace(/,/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(w => !HONORIFICS.test(w) && !SUFFIXES.test(w));
  if (words.length === 0) return '?';
  const first = words[0].charAt(0);
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
}

/** Avatar colours, cycled in order (Figma: green, amber, blue, teal, purple, rust). */
export const AVATAR_COLORS = [
  '#067647',
  '#b54708',
  '#0b5cdb',
  '#0e7490',
  '#7a5af8',
  '#c4320a',
] as const;

export const avatarColor = (index: number) =>
  AVATAR_COLORS[
    ((index % AVATAR_COLORS.length) + AVATAR_COLORS.length) %
      AVATAR_COLORS.length
  ];

/* -------------------------------------------------------------------------- */
/* Phone numbers                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Tap-to-call link for Philippine numbers, e.g.
 * "(036) 272-7000 local 3900" → "tel:+63362727000,3900" (pause, then dial).
 */
export function telHref(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const [main, ext] = raw.split(/\s*(?:local|loc\.|ext\.?|extension)\s*/i);
  let digits = main.replace(/[^\d+]/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) digits = `+63${digits.slice(1)}`;
  const extension = ext?.replace(/\D/g, '');
  return `tel:${digits}${extension ? `,${extension}` : ''}`;
}

/** Splits "(036) 272-7000 local 3900" into trunkline and local number. */
export function splitLocal(raw: string): { trunk: string; local?: string } {
  const match = raw.match(/^(.*?)\s+local\s+(\d+)\s*$/i);
  return match
    ? { trunk: match[1].trim(), local: match[2] }
    : { trunk: raw.trim() };
}

/* -------------------------------------------------------------------------- */
/* Provincial Board                                                           */
/* -------------------------------------------------------------------------- */

export interface BoardMember {
  name: string;
  role: string;
}

export interface Committee {
  committee: string;
  chairperson: string;
  members?: { name: string; role?: string }[];
}

interface LegislativeBody {
  slug: string;
  chamber: string;
  address?: string;
  website?: string | null;
  officials?: BoardMember[];
  permanent_committees?: Committee[];
}

/** The Provincial Board record (Sangguniang Panlalawigan). */
export const provincialBoard: LegislativeBody | undefined = (
  legislativeData as LegislativeBody[]
).find(b => b.slug === 'sangguniang-panlalawigan');

/* -------------------------------------------------------------------------- */
/* Provincial offices                                                         */
/* -------------------------------------------------------------------------- */

export interface DepartmentGroup {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const DEPARTMENT_GROUPS: DepartmentGroup[] = [
  { id: 'finance', label: 'Finance & administration', icon: BriefcaseIcon },
  { id: 'health', label: 'Health & social', icon: HeartPulseIcon },
  {
    id: 'economy',
    label: 'Economy, tourism & environment',
    icon: SproutIcon,
  },
  { id: 'infrastructure', label: 'Infrastructure & safety', icon: WrenchIcon },
  { id: 'other', label: 'Other offices', icon: Building2Icon },
];

/** Plain name, group and search topics per office (order = display order). */
const OFFICE_INFO: Record<
  string,
  { name: string; group: string; topics: string }
> = {
  'provincial-administrators-office': {
    name: 'Provincial Administrator’s Office',
    group: 'finance',
    topics: 'administration management operations governor',
  },
  'office-of-the-provincial-accountant': {
    name: 'Office of the Provincial Accountant',
    group: 'finance',
    topics: 'accounting vouchers payments disbursement',
  },
  'provincial-assessors-office': {
    name: 'Provincial Assessor’s Office',
    group: 'finance',
    topics: 'property land tax declaration real property assessment',
  },
  'provincial-budget-office': {
    name: 'Provincial Budget Office',
    group: 'finance',
    topics: 'budget appropriations spending',
  },
  'provincial-treasurers-office': {
    name: 'Provincial Treasurer’s Office',
    group: 'finance',
    topics: 'tax payments real property tax cashier collections',
  },
  'provincial-general-services-office': {
    name: 'Provincial General Services Office',
    group: 'finance',
    topics: 'supplies property procurement records',
  },
  'provincial-human-resource-management-office': {
    name: 'Provincial Human Resource Management Office',
    group: 'finance',
    topics: 'jobs hiring employees personnel hr',
  },
  'provincial-internal-audit-office': {
    name: 'Provincial Internal Audit Office',
    group: 'finance',
    topics: 'audit compliance',
  },
  'provincial-legal-office': {
    name: 'Provincial Legal Office',
    group: 'finance',
    topics: 'legal lawyer contracts',
  },
  'provincial-ict-office': {
    name: 'Provincial ICT Office (APICTO)',
    group: 'finance',
    topics: 'internet technology computers website wifi',
  },
  'provincial-planning-and-development-office': {
    name: 'Provincial Planning and Development Office',
    group: 'finance',
    topics: 'planning development projects statistics ppdo',
  },
  'sangguniang-panlalawigan-office': {
    name: 'Sangguniang Panlalawigan Office',
    group: 'finance',
    topics: 'provincial board ordinances resolutions legislation',
  },
  'provincial-health-office': {
    name: 'Provincial Health Office',
    group: 'health',
    topics: 'health hospital vaccine clinic medical pho',
  },
  'provincial-social-welfare-and-development-office': {
    name: 'Provincial Social Welfare and Development Office',
    group: 'health',
    topics: 'social welfare assistance aid seniors pwd children pswdo',
  },
  'provincial-population-and-gender-office': {
    name: 'Provincial Population and Gender Office',
    group: 'health',
    topics: 'population gender family planning women',
  },
  'office-of-the-provincial-public-employment-service': {
    name: 'Public Employment Service Office (PESO)',
    group: 'health',
    topics: 'jobs employment work ofw job fair',
  },
  'provincial-tourism-office': {
    name: 'Provincial Tourism Office',
    group: 'economy',
    topics: 'tourism tourist travel boracay festivals',
  },
  'economic-enterprise-development-department': {
    name: 'Economic Enterprise Development Department',
    group: 'economy',
    topics: 'business enterprise investment economic eedd',
  },
  'office-of-the-provincial-agriculturist': {
    name: 'Office of the Provincial Agriculturist',
    group: 'economy',
    topics: 'farming agriculture farmers crops fisheries',
  },
  'office-of-the-provincial-veterinarian': {
    name: 'Office of the Provincial Veterinarian',
    group: 'economy',
    topics: 'animals livestock pets rabies veterinary',
  },
  'aklan-environment-and-natural-resources-office': {
    name: 'Environment and Natural Resources Office (AENRO)',
    group: 'economy',
    topics: 'environment forest mining natural resources',
  },
  'provincial-engineers-office': {
    name: 'Provincial Engineer’s Office',
    group: 'infrastructure',
    topics: 'roads bridges infrastructure construction building engineering',
  },
  'provincial-disaster-risk-reduction-and-management-office': {
    name: 'Disaster Risk Reduction and Management Office (PDRRMO)',
    group: 'infrastructure',
    topics: 'disaster emergency rescue typhoon flood hotline',
  },
};

const OFFICE_ORDER = Object.keys(OFFICE_INFO);

export interface Office {
  slug: string;
  /** Plain-language name, e.g. "Provincial Treasurer’s Office" */
  name: string;
  /** Name as listed in the directory */
  officialName: string;
  group: DepartmentGroup;
  head?: string;
  headEmail?: string | null;
  phones: string[];
  email?: string | null;
  website?: string | null;
  address?: string | null;
  /** Lower-cased text the search box matches against */
  haystack: string;
}

const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/(^|\s|\()(\p{L})/gu, (_, p: string, c: string) =>
      p.concat(c.toUpperCase())
    );

export const offices: Office[] = departmentsData
  .map((d): Office => {
    const info = OFFICE_INFO[d.slug];
    const group =
      DEPARTMENT_GROUPS.find(g => g.id === info?.group) ??
      DEPARTMENT_GROUPS[DEPARTMENT_GROUPS.length - 1];
    const name = info?.name ?? titleCase(d.office_name);
    const phones = (
      Array.isArray(d.trunkline)
        ? d.trunkline
        : d.trunkline
          ? [d.trunkline]
          : []
    ).filter(Boolean) as string[];
    const head = d.department_head?.name
      ? formatPersonName(d.department_head.name)
      : undefined;
    return {
      slug: d.slug,
      name,
      officialName: d.office_name,
      group,
      head,
      headEmail: d.department_head?.email,
      phones,
      email: d.email,
      website: d.website,
      address: d.address,
      haystack: [name, d.office_name, head, group.label, info?.topics]
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
    };
  })
  .sort((a, b) => {
    const ia = OFFICE_ORDER.indexOf(a.slug);
    const ib = OFFICE_ORDER.indexOf(b.slug);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

/** The shared Capitol trunkline most offices dial through, e.g. "(036) 272-7000". */
export const capitolTrunkline: string | undefined = (() => {
  const counts = new Map<string, number>();
  offices.forEach(o =>
    o.phones.forEach(p => {
      const { trunk, local } = splitLocal(p);
      if (local) counts.set(trunk, (counts.get(trunk) ?? 0) + 1);
    })
  );
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
})();

/** "Local 3900" when the number goes through the Capitol trunkline. */
export function phoneLabel(raw: string): string {
  const { trunk, local } = splitLocal(raw);
  return local && trunk === capitolTrunkline ? `Local ${local}` : raw;
}

/* -------------------------------------------------------------------------- */
/* Municipalities                                                             */
/* -------------------------------------------------------------------------- */

export interface Town {
  /** Short slug, e.g. "kalibo" (tourism, photos and map use this) */
  slug: string;
  /** Directory slug, e.g. "municipality-of-kalibo" */
  directorySlug: string;
  name: string;
  /** Note in brackets in the directory, e.g. "Capital", "Home of Boracay" */
  note?: string;
  isCapital: boolean;
  mayor?: string;
  phones: string[];
  email?: string | null;
  website?: string | null;
  address?: string | null;
  population?: number;
  photo?: Photo;
  officials: { name: string; role: string }[];
}

const population2024 = new Map<string, number>(
  populationData.barangays.map(b => [
    b.name.replace(/\s*\(.*\)\s*$/, '').toLowerCase(),
    b.history.find(h => h.year === 2024)?.population ?? 0,
  ])
);

export const POPULATION_SOURCE = 'PSA 2024 Census';

export const towns: Town[] = municipalData
  .map((m): Town => {
    const match = m.barangay_name.match(/^(.*?)\s*\((.*)\)\s*$/);
    const rawName = match ? match[1] : m.barangay_name;
    const note = match?.[2];
    const name = titleCase(rawName);
    const slug = m.slug.replace(/^municipality-of-/, '');
    const officials = (m.officials ?? []) as { name: string; role: string }[];
    const mayor = officials.find(o => /municipal mayor/i.test(o.role));
    const photoId = municipalityPhotos[slug];
    const pop = population2024.get(name.toLowerCase());
    return {
      slug,
      directorySlug: m.slug,
      name,
      note,
      isCapital: /capital/i.test(note ?? ''),
      mayor: mayor ? withHonorific(mayor.name) : undefined,
      phones: (m.trunkline ?? []).filter(Boolean),
      email: m.email,
      website: m.website,
      address: m.address,
      population: pop || undefined,
      photo: photoId ? photos[photoId] : undefined,
      officials,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

/** Accepts "kalibo" or "municipality-of-kalibo". */
export const findTown = (param?: string): Town | undefined =>
  param
    ? towns.find(t => t.slug === param || t.directorySlug === param)
    : undefined;

export const formatNumber = (n: number) => n.toLocaleString('en-US');
