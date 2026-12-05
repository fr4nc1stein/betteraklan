/**
 * Content for the "About Aklan" province profile (/about-aklan).
 *
 * Every figure here has a source in `profileSources`. Keep it that way:
 * accuracy is the point of this page. When a census or official record
 * changes, update the figure and `profileReviewed`.
 */

/** When the facts on this page were last checked (ISO date). */
export const profileReviewed = '2026-12-05';

export interface ProfileFact {
  label: string;
  value: string;
  /** Short note under the value, e.g. the source year */
  note?: string;
}

export interface TimelineEvent {
  when: string;
  title: string;
  body: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Source {
  label: string;
  url: string;
}

/** Barangays per municipality (PSA Philippine Standard Geographic Code). */
export const barangaysByTown: Record<string, number> = {
  altavas: 14,
  balete: 10,
  banga: 30,
  batan: 20,
  buruanga: 15,
  ibajay: 35,
  kalibo: 16,
  lezo: 12,
  libacao: 24,
  madalag: 25,
  makato: 18,
  malay: 17,
  malinao: 23,
  nabas: 20,
  'new-washington': 16,
  numancia: 17,
  tangalan: 15,
};

export const TOTAL_BARANGAYS = Object.values(barangaysByTown).reduce(
  (sum, n) => sum + n,
  0
);

export const LAND_AREA_KM2 = 1821.42;

export const historyTimeline: TimelineEvent[] = [
  {
    when: 'Before the 1500s',
    title: 'The Ati and the first Aklanon communities',
    body: 'The Ati, among the first people of Panay, lived in the forests and river valleys long before Spanish contact. Aklanon communities grew along the Aklan River valley around present-day Kalibo. Oral tradition (the Maragtas) tells of Bornean datus who settled Panay after an exchange with the Ati chief Marikudo, with the Aklan valley led by Datu Bangkaya.',
  },
  {
    when: 'Late 1500s',
    title: 'Spanish missions',
    body: 'Spanish missionaries set up parishes in the Aklan valley and reorganised scattered settlements into pueblos (towns). For more than three centuries Aklan was governed as part of Capiz.',
  },
  {
    when: '1700s onward',
    title: 'Ati-Atihan becomes a festival',
    body: 'A celebration rooted in Ati tradition grew into the feast of the Santo Niño in Kalibo. Today the Kalibo Sto. Niño Ati-Atihan is one of the oldest and best-known festivals in the Philippines.',
  },
  {
    when: 'March 23, 1897',
    title: 'The Nineteen Martyrs',
    body: 'Nineteen revolutionaries from Kalibo, Malinao and Lagatik (now New Washington) were executed by Spanish forces in Kalibo. Aklan remembers them every March 23, and the Aklan Freedom Shrine in Kalibo stands in their honour.',
  },
  {
    when: '1901 to 1950s',
    title: 'Half a century of asking for a province',
    body: 'Aklanon leaders first petitioned for separation from Capiz in 1901, and bills to create the province were filed in Congress several times in the decades that followed.',
  },
  {
    when: '1942 to 1945',
    title: 'War and liberation',
    body: 'Japanese forces occupied Aklan during the Second World War. Filipino and American troops, helped by Aklanon guerrillas, liberated the province in 1945.',
  },
  {
    when: 'April 25, 1956',
    title: 'Aklan becomes a province',
    body: 'President Ramon Magsaysay signed Republic Act No. 1414, separating Aklan from Capiz with Kalibo as its capital. April 25 is celebrated every year as Aklan Day.',
  },
  {
    when: '1970s and 1980s',
    title: 'Boracay reaches the world',
    body: 'Boracay Island, part of the town of Malay, became known internationally for its white sand beaches and turned Aklan into one of the country’s top tourist destinations.',
  },
  {
    when: '2018',
    title: 'Boracay closes for rehabilitation',
    body: 'The national government closed Boracay to tourists for six months, from April to October 2018, to clean up the island and enforce environmental rules.',
  },
  {
    when: 'December 2023',
    title: 'Piña weaving recognised by UNESCO',
    body: 'Aklan piña handloom weaving was added to UNESCO’s Representative List of the Intangible Cultural Heritage of Humanity, the first element from the Visayas on the list.',
  },
];

export const faqs: FaqItem[] = [
  {
    q: 'What is the capital of Aklan?',
    a: 'Kalibo is the capital of Aklan. It is also the province’s most populous town and the home of the Provincial Capitol, Kalibo International Airport and the Ati-Atihan festival.',
  },
  {
    q: 'How many municipalities and barangays does Aklan have?',
    a: 'Aklan has 17 municipalities and 327 barangays: Altavas, Balete, Banga, Batan, Buruanga, Ibajay, Kalibo, Lezo, Libacao, Madalag, Makato, Malay, Malinao, Nabas, New Washington, Numancia and Tangalan. It has no component or independent cities.',
  },
  {
    q: 'When did Aklan become a province?',
    a: 'Aklan became a province on April 25, 1956, when President Ramon Magsaysay signed Republic Act No. 1414 separating it from Capiz. The date is celebrated every year as Aklan Day.',
  },
  {
    q: 'What is the population of Aklan?',
    a: 'Aklan had 634,422 people in the 2024 Census of Population of the Philippine Statistics Authority, up from 615,475 in 2020.',
  },
  {
    q: 'Is Boracay part of Aklan?',
    a: 'Yes. Boracay Island belongs to the municipality of Malay, Aklan. It lies about one kilometre off the northwestern tip of Panay and is reached by boat from the Caticlan Jetty Port.',
  },
  {
    q: 'What language do people speak in Aklan?',
    a: 'Most people speak Akeanon (Aklanon). Malaynon is spoken in Malay and Buruanganon in Buruanga. Hiligaynon, Filipino and English are widely understood.',
  },
  {
    q: 'What is Aklan known for?',
    a: 'Aklan is known for Boracay Island, the Kalibo Sto. Niño Ati-Atihan festival every January, and piña cloth woven from pineapple leaf fibre, which UNESCO recognised in 2023.',
  },
  {
    q: 'How do I get to Aklan?',
    a: 'Fly into Kalibo International Airport (KLO) or Godofredo P. Ramos Airport in Caticlan (MPH), or take a roll-on/roll-off ferry to Caticlan. Boracay is a short boat ride from the Caticlan Jetty Port.',
  },
];

export const profileSources: Source[] = [
  {
    label:
      'Philippine Statistics Authority: 2024 Census of Population (Proclamation No. 973, s. 2025)',
    url: 'https://psa.gov.ph/statistics/population-and-housing',
  },
  {
    label:
      'Philippine Statistics Authority: Philippine Standard Geographic Code, Aklan',
    url: 'https://psa.gov.ph/classification/psgc/citimuni/0600400000',
  },
  {
    label: 'Republic Act No. 1414 (1956), creating the Province of Aklan',
    url: 'https://lawphil.net/statutes/repacts/ra1956/ra_1414_1956.html',
  },
  {
    label: 'UNESCO: Aklan piña handloom weaving (2023)',
    url: 'https://ich.unesco.org/en/RL/aklan-pina-handloom-weaving-01564',
  },
  {
    label: 'Provincial Government of Aklan: About Aklan',
    url: 'https://aklan.gov.ph/profile/',
  },
  {
    label: 'Wikipedia: Aklan and the Nineteen Martyrs of Aklan',
    url: 'https://en.wikipedia.org/wiki/Nineteen_Martyrs_of_Aklan',
  },
];
