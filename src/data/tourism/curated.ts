/**
 * Curated tourism content layered on top of municipalities.json (which is
 * adapted from the official Aklan Provincial Government tourism pages).
 *
 * - Town taglines, "known for" lines and nearest airports
 * - Titles and kinds for entries the provincial pages leave unnamed
 * - "Good to know" facts pulled out of long descriptions
 * - Top places and the festival calendar (dates as written on each town's
 *   tourism page; festivals without a published date are left out)
 *
 * Note: Bakhawan Eco-Park is in Kalibo (New Buswang), not Caticlan / Malay.
 */
import type { PhotoId } from '@/data/photos';

/** What kind of place a spot is (drives chip colour, icon and filters). */
export type SpotKind =
  | 'beach'
  | 'falls'
  | 'cave'
  | 'hills'
  | 'nature'
  | 'river'
  | 'heritage'
  | 'culture';

/** Chip kinds: every spot kind plus festivals and food. */
export type ChipKind = SpotKind | 'festival' | 'food';

export type FactIcon =
  | 'pin'
  | 'ticket'
  | 'route'
  | 'guide'
  | 'swim'
  | 'stay'
  | 'boat'
  | 'walk'
  | 'camp';

/** One "Good to know" fact on a spot. */
export interface Fact {
  icon: FactIcon;
  text: string;
}

export type AirportCode = 'MPH' | 'KLO';

export const airports: Record<AirportCode, { name: string; note: string }> = {
  MPH: {
    name: 'Caticlan (MPH)',
    note: 'Minutes from the jetty port. Kalibo (KLO) is about 1.5–2 hours by road.',
  },
  KLO: {
    name: 'Kalibo (KLO)',
    note: 'Kalibo International has the most flights into Aklan.',
  },
};

export interface TownGuide {
  /** One sentence on what the town offers visitors (hero) */
  tagline: string;
  /** Top spots, for town cards */
  knownFor: string;
  airport: AirportCode;
  /** Hero photo when it should differ from municipalityPhotos */
  heroPhoto?: PhotoId;
  /** Spot titles to list first, in this order */
  featuredSpots?: string[];
}

export const townGuides: Record<string, TownGuide> = {
  altavas: {
    tagline:
      'A bay town on Tinagong Dagat, with the General Diokno marker and the waterfalls and caves of Barangay Talon.',
    knownFor: 'Tinagong Dagat, Gen. Diokno historical marker',
    airport: 'KLO',
  },
  balete: {
    tagline:
      'Agtawagon Hill, the found-object art of Basura Garden and the Kabuhi-an livelihood centre, plus piña cloth and oysters.',
    knownFor: 'Agtawagon Hill, Kabuhi-an Center',
    airport: 'KLO',
  },
  banga: {
    tagline:
      'Home of Aklan State University and Manduyog Hill, where life-size Stations of the Cross wind up the hillside.',
    knownFor: 'Manduyog Hill, Aklan State University',
    airport: 'KLO',
  },
  batan: {
    tagline:
      'Ten kilometres of beaches on Batan Bay, the Kalantiaw Shrine, Camanci Falls and a 170-hectare coral garden.',
    knownFor: 'Kalantiaw Shrine, Camanci Falls, coral garden',
    airport: 'KLO',
  },
  buruanga: {
    tagline:
      'Hinugtan White Beach, cliff diving at Ariel’s Point, caves and falls on the quiet Buruanga peninsula.',
    knownFor: 'Hinugtan White Beach, Sabang Cave, Tigis Falls',
    airport: 'MPH',
  },
  ibajay: {
    tagline:
      'Katunggan It Ibajay and its 27 mangrove species, ten barangays of beach, river boulders and Snibaa Falls.',
    knownFor: 'Katunggan It Ibajay mangroves, Ibajay Falls',
    airport: 'KLO',
  },
  kalibo: {
    tagline:
      'The provincial capital and home of the Ati-Atihan, with the Museo It Akean, Kalibo Cathedral and the Bakhawan Eco-Park mangroves.',
    knownFor: 'Ati-Atihan, Museo It Akean, Bakhawan Eco-Park',
    airport: 'KLO',
    featuredSpots: [
      'Bakhawan Eco-Park',
      'Museo It Akean',
      'Kalibo Cathedral',
      'Piña Village',
      'Ati-Atihan Village',
    ],
  },
  lezo: {
    tagline:
      'A small pottery town: the plaza, an old church with a bell tower to climb and the Lezo Pottery beside it.',
    knownFor: 'Lezo Pottery, Bayangan Festival',
    airport: 'KLO',
  },
  libacao: {
    tagline:
      'Upstream on the Aklan River: the Wild River for rafting and kayaking, the cool uplands of Taroytoy and multi-day treks.',
    knownFor: 'The Wild River, Taroytoy, mountain treks',
    airport: 'KLO',
  },
  madalag: {
    tagline:
      'The Likitinon White Rocks, a hanging bridge over Panipiason and the cold spring at Agtughangin Falls.',
    knownFor: 'Likitinon White Rocks, hanging bridge, falls',
    airport: 'KLO',
  },
  makato: {
    tagline:
      'The Aklan Sports Complex, Salimuno Falls and Baybay Beach, and an Ati-Atihan every third Friday of January.',
    knownFor: 'Aklan Sports Complex, Salimuno Falls',
    airport: 'KLO',
  },
  malay: {
    tagline:
      'Home of Boracay Island, plus waterfalls, bat caves, a 120-foot sea cliff and a living farm museum on the mainland.',
    knownFor: 'Boracay Island, Nagata Falls, Pangihan Cave',
    airport: 'MPH',
    heroPhoto: 'boracay-3',
    featuredSpots: [
      'Boracay Island',
      'Bat Caves',
      'Nagata Falls',
      'Naasug Point',
      'Motag Living Museum',
    ],
  },
  malinao: {
    tagline:
      'Fatima Hill and its marble chapel, Manomong Falls and the Candido Iban monument, with Pascua sa Malinao each December.',
    knownFor: 'Fatima Hill, Manomong Falls',
    airport: 'KLO',
  },
  nabas: {
    tagline:
      'Laserna Cold Springs, Basang Cave and the Tagororoc eco-tourism site, plus bags and mats woven from bariw leaves.',
    knownFor: 'Laserna Cold Springs, Basang Cave',
    airport: 'MPH',
  },
  'new-washington': {
    tagline:
      'The Isla Kapispisan bird sanctuary, cruises on the Lagatik River and the Pacto de Sangre every March.',
    knownFor: 'Isla Kapispisan, Lagatik River Cruise',
    airport: 'KLO',
  },
  numancia: {
    tagline:
      'Aklan’s lechon town, with the Lechon Parade every April 28 and a cluster of century-old acacia trees.',
    knownFor: 'Lechon Parade, century-old acacia trees',
    airport: 'KLO',
  },
  tangalan: {
    tagline:
      'Jawili Falls and its seven pools, Jawili Beach, the Afga wave rock formation and a 375-hectare marine sanctuary.',
    knownFor: 'Jawili Falls, Afga wave rock formation',
    airport: 'KLO',
    featuredSpots: ['Jawili Falls', 'Jawili Beach'],
  },
};

/* -------------------------------------------------------------------------- */
/* Spot overrides                                                             */
/* -------------------------------------------------------------------------- */

export interface SpotOverride {
  title?: string;
  kind?: SpotKind;
  photo?: PhotoId;
  /** Short plain-language summary shown instead of the long description */
  summary?: string;
  facts?: Fact[];
}

/**
 * Keyed by `${townSlug}/${original name}` or, for entries without a name,
 * `${townSlug}/#${index}` (index in that town's attractions list).
 */
export const spotOverrides: Record<string, SpotOverride> = {
  // Altavas
  'altavas/TINAGONG DAGAT': { kind: 'nature' },
  'altavas/#2': { title: 'Talon falls and caves', kind: 'falls' },
  // Balete
  'balete/BASURA GARDEN': { kind: 'culture' },
  'balete/AGTAWAGON HILL': { kind: 'hills' },
  // Banga
  'banga/AKLAN STATE UNIVERSITY(ASU)': {
    title: 'Aklan State University (ASU)',
    kind: 'culture',
  },
  // Batan
  'batan/PRISTINE BEACHES OF BARANGAY SONGCOLAN, MANDONG, NAPTI AND MAMBUQUIAO':
    { title: 'Beaches of Songcolan, Mandong, Napti and Mambuquiao' },
  'batan/BATAN SEA PORT': { kind: 'heritage' },
  // Buruanga
  'buruanga/#3': { title: 'Ariel’s Point', kind: 'beach' },
  'buruanga/HINUGTAN WHITE BEACH': { photo: 'buruanga-0' },
  'buruanga/ASHRAM BALAY PAGDUAW': { kind: 'culture' },
  'buruanga/HACIENDA MARIA': { kind: 'nature' },
  // Ibajay
  'ibajay/CAMPO VERDE': { kind: 'hills' },
  'ibajay/#2': { kind: 'heritage' },
  // Kalibo
  'kalibo/BAKHAWAN ECO-PARK': {
    photo: 'bakhawan-0',
    summary:
      'Over 200 hectares of replanted mangroves in New Buswang, with a bamboo boardwalk out towards the sea. A Golden Eagle Award winner for mangrove reforestation.',
    facts: [{ icon: 'pin', text: 'Brgy. New Buswang, Kalibo' }],
  },
  'kalibo/MUSEO IT AKEAN': { photo: 'museo-1' },
  'kalibo/KALIBO CATHEDRAL': { photo: 'cathedral-0' },
  'kalibo/PIÑA VILLAGE': { photo: 'pina-1', kind: 'culture' },
  'kalibo/ATI-ATIHAN VILLAGE': { photo: 'atiatihan-1', kind: 'culture' },
  'kalibo/TIGAYON HILL & CAVES': { kind: 'cave' },
  // Lezo
  'lezo/#0': {
    title: 'Lezo Plaza, church and pottery',
    kind: 'culture',
    photo: 'lezo-2',
  },
  // Libacao
  'libacao/WATER FALLS': { title: 'Libacao waterfalls' },
  'libacao/THE WILD RIVER': { photo: 'libacao-0' },
  'libacao/#5': { title: 'Forests and wildlife', kind: 'nature' },
  // Madalag
  'madalag/LIKITINON WHITE ROCKS': { kind: 'nature' },
  'madalag/HANGING BRIDGE': { kind: 'nature' },
  // Makato
  'makato/#1': { title: 'Salimuno Falls and Baybay Beach', kind: 'falls' },
  'makato/#2': { title: 'ASU Makato campus', kind: 'culture' },
  // Malay (curated to match the town page design)
  'malay/BORACAY ISLAND': {
    photo: 'boracay-1',
    summary:
      'Palm-fringed white sand, clear blue water and coral reefs across 1,083 hectares, often voted among the best beaches in the world.',
    facts: [
      { icon: 'pin', text: 'Balabag, Manoc-Manoc, Yapak' },
      { icon: 'boat', text: 'Boat from Caticlan Jetty Port' },
    ],
  },
  'malay/BAT CAVES': {
    summary:
      'Caves where fruit bats roost, on the northern end of the province. Local volunteers guide visitors to the cave.',
    facts: [
      { icon: 'ticket', text: 'Entrance ₱50' },
      { icon: 'route', text: 'Hike, bike or motorbike' },
      { icon: 'guide', text: 'Local guides' },
    ],
  },
  'malay/NAGATA FALLS': {
    summary:
      'The highest waterfall in Malay. The trail crosses five rivers through untouched forest before you reach the falls.',
    facts: [{ icon: 'route', text: 'Cross 5 rivers on foot' }],
  },
  'malay/NAASUG POINT': {
    kind: 'beach',
    summary:
      'A 120-foot cliff over the sea in Barangay Naasug, with a white beach, rich reefs for diving, and a cave in the forest above.',
    facts: [
      { icon: 'pin', text: 'Brgy. Naasug' },
      { icon: 'swim', text: 'Swimming and diving' },
    ],
  },
  'malay/MOTAG LIVING MUSEUM': {
    kind: 'culture',
    summary:
      'Traditional farming, weaving and crafts shown in action, for a glimpse of how farming towns lived long ago.',
    facts: [{ icon: 'pin', text: 'Brgy. Motag' }],
  },
  // Nabas
  'nabas/TAGOROROC ECOTOURISM DESTINATION': { kind: 'nature' },
  // New Washington
  'new-washington/ISLA KAPISPISAN': { kind: 'nature' },
  'new-washington/TAMBAK SEA WALL': { kind: 'beach' },
  // Numancia
  'numancia/CLUSTERED CENTURY-OLD ACACIA TREES': {
    photo: 'numancia-2',
    kind: 'nature',
  },
  'numancia/VERMI-COMPOSTING FARMS': { kind: 'nature' },
  'numancia/NAHAUNANG ATIS (FIRST AETAS)': { kind: 'culture' },
  'numancia/#3': { title: 'Camanci and Navitas beaches', kind: 'beach' },
  // Tangalan
  'tangalan/JAWILI FALLS': { photo: 'jawili-0' },
  'tangalan/JAWILI BEACH': { photo: 'tangalan-0' },
  'tangalan/CAMPO VERDE': { kind: 'hills' },
  'tangalan/AFGA WAVE ROCK FORMATION': { kind: 'beach' },
};

/* -------------------------------------------------------------------------- */
/* Food & products without a name on the provincial pages                     */
/* -------------------------------------------------------------------------- */

export interface ProductOverride {
  title: string;
  /** Replaces the description (used when one entry is split in two) */
  description?: string;
}

/** Keyed by `${townSlug}/#${index}`; an array splits one entry into several. */
export const productOverrides: Record<string, ProductOverride[]> = {
  'altavas/#0': [{ title: 'Puto seko' }],
  'balete/#0': [{ title: 'Piña cloth, nito craft and seafood' }],
  'batan/#0': [{ title: 'Batan puto' }],
  'ibajay/#0': [{ title: 'Nito handicraft and pottery' }],
  'kalibo/#0': [{ title: 'Piña cloth' }],
  'kalibo/#1': [{ title: 'Sweet longganisa' }],
  'kalibo/#2': [{ title: 'Street barbecue' }],
  'lezo/#0': [{ title: 'Clay pots and jars' }],
  'libacao/#0': [{ title: 'Farm and forest produce' }],
  'madalag/#0': [{ title: 'Farm produce' }],
  'makato/#0': [{ title: 'Copra' }],
  'malay/#0': [
    {
      title: 'Calamansi muffins',
      description:
        'An original from a coffee shop on the island, and the snack most visitors say you have to try.',
    },
    {
      title: 'Chori burger',
      description:
        'Grilled chorizo with a thick sweet-spicy sauce, served in a bun.',
    },
  ],
  'malinao/#0': [{ title: 'Nigo winnowing baskets' }],
  'nabas/#0': [{ title: 'Bariw bags, hats and mats' }],
  'new-washington/#0': [{ title: 'Seafood and hale-hale' }],
  'new-washington/#1': [{ title: 'Ibos rice cakes' }],
  'new-washington/#2': [{ title: 'Tuba coconut wine' }],
  'numancia/#0': [{ title: 'Numancia lechon' }],
  'tangalan/#0': [{ title: 'Fresh seafood' }],
};

/** Festival titles that read better than the provincial page's. */
export const festivalTitles: Record<string, string> = {
  'new-washington/PACTO DE SANGRE': 'Pacto de Sangre (Blood Compact)',
  'malinao/EL LEVANTAMIENTO': 'El Levantamiento de los Ochenta y Dos de Liloan',
  'tangalan/HEROES OF VIVO': 'Heroes of Vivo',
  'kalibo/IWAG IT KALIBONHON': 'Iwag it Kalibonhon',
};

/* -------------------------------------------------------------------------- */
/* Top places (overview)                                                      */
/* -------------------------------------------------------------------------- */

export type TopPlaceGroup = 'beaches' | 'nature' | 'festivals-heritage';

export interface TopPlace {
  id: string;
  name: string;
  kind: 'beach' | 'nature' | 'festival' | 'heritage';
  group: TopPlaceGroup;
  /** Town slug */
  town: string;
  /** Location line when more precise than the town */
  where?: string;
  description: string;
  photo: PhotoId;
  /** Town page section or spot the Details link opens */
  hash: string;
}

export const topPlaces: TopPlace[] = [
  {
    id: 'boracay-island',
    name: 'Boracay Island',
    kind: 'beach',
    group: 'beaches',
    town: 'malay',
    description:
      'Four kilometres of powdery White Beach, often ranked among the best beaches in the world.',
    photo: 'boracay-1',
    hash: 'spot-boracay-island',
  },
  {
    id: 'ati-atihan',
    name: 'Ati-Atihan Festival',
    kind: 'festival',
    group: 'festivals-heritage',
    town: 'kalibo',
    description:
      'One of the country’s oldest festivals. Street dancing peaks on the third Sunday of January.',
    photo: 'atiatihan-0',
    hash: 'festivals',
  },
  {
    id: 'jawili-falls',
    name: 'Jawili Falls',
    kind: 'nature',
    group: 'nature',
    town: 'tangalan',
    description:
      'Seven cascading pools with natural rock formations, a favourite eco-tourism stop.',
    photo: 'jawili-0',
    hash: 'spot-jawili-falls',
  },
  {
    id: 'bakhawan-eco-park',
    name: 'Bakhawan Eco-Park',
    kind: 'nature',
    group: 'nature',
    town: 'kalibo',
    description:
      'Over 200 hectares of replanted mangroves with a bamboo boardwalk out towards the sea.',
    photo: 'bakhawan-0',
    hash: 'spot-bakhawan-eco-park',
  },
  {
    id: 'puka-shell-beach',
    name: 'Puka Shell Beach',
    kind: 'beach',
    group: 'beaches',
    town: 'malay',
    where: 'Yapak, Boracay',
    description:
      'A quieter beach on Boracay’s northern tip, away from the crowds of White Beach.',
    photo: 'puka-2',
    hash: 'spot-boracay-island',
  },
  {
    id: 'buruanga-peninsula',
    name: 'Buruanga Peninsula',
    kind: 'beach',
    group: 'beaches',
    town: 'buruanga',
    description:
      'Coastal views, fishing villages and white beaches like Hinugtan, away from the crowds.',
    photo: 'buruanga-0',
    hash: 'spots',
  },
  {
    id: 'nabas-eco-tourism',
    name: 'Nabas eco-tourism sites',
    kind: 'nature',
    group: 'nature',
    town: 'nabas',
    description:
      'Rocky coves, Laserna Cold Springs and Basang Cave, one of the longest caves in the country.',
    photo: 'nabas-0',
    hash: 'spots',
  },
  {
    id: 'museo-it-akean',
    name: 'Museo It Akean',
    kind: 'heritage',
    group: 'festivals-heritage',
    town: 'kalibo',
    description:
      'Aklan’s provincial museum in the centre of Kalibo, on the province’s history and culture.',
    photo: 'museo-1',
    hash: 'spot-museo-it-akean',
  },
  {
    id: 'makato-church',
    name: 'Makato Heritage Church',
    kind: 'heritage',
    group: 'festivals-heritage',
    town: 'makato',
    description:
      'A Spanish-era church and one of the heritage sites along the road to Boracay.',
    photo: 'makato-0',
    hash: 'spots',
  },
  {
    id: 'the-wild-river',
    name: 'The Wild River',
    kind: 'nature',
    group: 'nature',
    town: 'libacao',
    description:
      'The upstream Aklan River, known for clean, clear water, bamboo rafting and kayaking.',
    photo: 'libacao-0',
    hash: 'spot-the-wild-river',
  },
];

/* -------------------------------------------------------------------------- */
/* Festival calendar                                                          */
/* -------------------------------------------------------------------------- */

export type CalendarRule =
  | { day: number; endDay?: number }
  | { nth: number; weekday: 'SU' | 'FR' };

export interface CalendarEntry {
  id: string;
  /** Short title for month cards */
  title: string;
  /** Full title for the featured card and phone list */
  longTitle?: string;
  /** Town slugs */
  towns: string[];
  /** 1–12 */
  month: number;
  /** Short date, e.g. "Jan 22", "3rd Sun" */
  when?: string;
  /** Longer date, e.g. "January 22", "ends on the 3rd Sunday" */
  whenLong?: string;
  /** For "Add to my calendar"; omitted when no day is published */
  rule?: CalendarRule;
  /**
   * Upper-case text that identifies the festival in municipalities.json
   * (matched against the festival's name, or its leading title for entries
   * without one).
   */
  match: string;
  featured?: boolean;
  photo?: PhotoId;
}

export const festivalCalendar: CalendarEntry[] = [
  {
    id: 'kalibo-ati-atihan',
    title: 'Ati-Atihan',
    longTitle: 'Kalibo Sto. Niño Ati-Atihan Festival',
    towns: ['kalibo'],
    month: 1,
    when: '3rd Sun',
    whenLong: 'ends on the 3rd Sunday',
    rule: { nth: 3, weekday: 'SU' },
    match: 'STO. NIÑO ATI-ATIHAN',
    featured: true,
    photo: 'atiatihan-1',
  },
  {
    id: 'altavas-sto-nino',
    title: 'Sto. Niño Festival',
    longTitle: 'Altavas Sto. Niño Festival',
    towns: ['altavas'],
    month: 1,
    when: 'Jan 22',
    whenLong: 'January 22',
    rule: { day: 22 },
    match: 'ALTAVAS STO. NIÑO',
  },
  {
    id: 'makato-malinao-ati-atihan',
    title: 'Sto. Niño fiestas',
    longTitle: 'Sto. Niño Ati-Atihan fiestas',
    towns: ['makato', 'malinao'],
    month: 1,
    when: '3rd Fri',
    whenLong: '3rd Friday',
    rule: { nth: 3, weekday: 'FR' },
    match: 'ATI-ATIHAN',
    photo: 'makato-0',
  },
  {
    id: 'kultura-balete-feb',
    title: 'Kultura Balete',
    towns: ['balete'],
    month: 2,
    whenLong: 'February',
    match: 'KULTURA BALETE',
  },
  {
    id: 'xix-martyrs',
    title: 'XIX Martyrs of Aklan',
    towns: ['kalibo'],
    month: 3,
    when: 'Mar 23',
    whenLong: 'March 23',
    rule: { day: 23 },
    match: 'XIX MARTYRS',
  },
  {
    id: 'pacto-de-sangre',
    title: 'Pacto de Sangre',
    longTitle: 'Pacto de Sangre (Blood Compact)',
    towns: ['new-washington'],
    month: 3,
    when: 'Mar 1–3',
    whenLong: 'March 1–3',
    rule: { day: 1, endDay: 3 },
    match: 'PACTO DE SANGRE',
  },
  {
    id: 'aklan-day',
    title: 'Aklan Day',
    towns: ['kalibo'],
    month: 4,
    when: 'Apr 25',
    whenLong: 'April 25',
    rule: { day: 25 },
    match: 'AKLAN DAY',
  },
  {
    id: 'pina-fiber',
    title: 'Piña & Fiber Festival',
    towns: ['kalibo'],
    month: 4,
    when: 'week of Apr 25',
    whenLong: 'the week of April 25',
    rule: { day: 25 },
    match: 'PIÑA AND FIBER',
  },
  {
    id: 'lechon-parade',
    title: 'Lechon Parade',
    towns: ['numancia'],
    month: 4,
    when: 'Apr 28',
    whenLong: 'April 28',
    rule: { day: 28 },
    match: 'LECHON PARADE',
  },
  {
    id: 'levantamiento-liloan',
    title: 'Levantamiento de Liloan',
    longTitle: 'El Levantamiento de los Ochenta y Dos de Liloan',
    towns: ['malinao'],
    month: 4,
    when: 'Apr 30',
    whenLong: 'April 30',
    rule: { day: 30 },
    match: 'EL LEVANTAMIENTO',
  },
  {
    id: 'kalibo-food-festival',
    title: 'Kalibo Food Festival',
    towns: ['kalibo'],
    month: 6,
    when: 'Jun 12–23',
    whenLong: 'June 12–23',
    rule: { day: 12, endDay: 23 },
    match: 'KALIBO FOOD FESTIVAL',
  },
  {
    id: 'malay-day',
    title: 'Malay Day',
    towns: ['malay'],
    month: 6,
    when: 'Jun 15',
    whenLong: 'June 15',
    rule: { day: 15 },
    match: 'MALAY DAY',
  },
  {
    id: 'st-john-the-baptist',
    title: 'St. John the Baptist',
    longTitle: 'Feast of St. John the Baptist',
    towns: ['kalibo'],
    month: 6,
    when: 'Jun 24',
    whenLong: 'June 24',
    rule: { day: 24 },
    match: 'ST. JOHN THE BAPTIST',
  },
  {
    id: 'bayangan',
    title: 'Bayangan Festival',
    towns: ['lezo'],
    month: 7,
    when: 'Jul 6',
    whenLong: 'July 6',
    rule: { day: 6 },
    match: 'BAYANGAN',
  },
  {
    id: 'heroes-of-vivo',
    title: 'Heroes of Vivo',
    towns: ['tangalan'],
    month: 7,
    when: 'Jul 31',
    whenLong: 'July 31',
    rule: { day: 31 },
    match: 'HEROES OF VIVO',
  },
  {
    id: 'juez-de-cuchillo',
    title: 'Juez de Cuchillo',
    towns: ['batan'],
    month: 10,
    when: 'Oct 19',
    whenLong: 'October 19',
    rule: { day: 19 },
    match: 'JUEZ DE CUCHILLO',
  },
  {
    id: 'kultura-balete-oct',
    title: 'Kultura Balete',
    towns: ['balete'],
    month: 10,
    whenLong: 'October',
    match: 'KULTURA BALETE',
  },
  {
    id: 'kalibo-day',
    title: 'Kalibo Day',
    towns: ['kalibo'],
    month: 11,
    when: 'Nov 3',
    whenLong: 'November 3',
    rule: { day: 3 },
    match: 'KALIBO DAY',
  },
  {
    id: 'baesa-parada',
    title: 'Baesa Parada (bamboo rafts)',
    longTitle: 'Baesa Parada',
    towns: ['libacao'],
    month: 11,
    when: 'Nov 24',
    whenLong: 'November 24',
    rule: { day: 24 },
    match: 'BAESA PARADA',
  },
  {
    id: 'iwag-it-kalibonhon',
    title: 'Iwag it Kalibonhon',
    towns: ['kalibo'],
    month: 12,
    when: 'from Dec 15',
    whenLong: 'from December 15',
    rule: { day: 15 },
    match: 'IWAG IT KALIBONHON',
  },
  {
    id: 'pascua-sa-malinao',
    title: 'Pascua sa Malinao',
    towns: ['malinao'],
    month: 12,
    when: 'Dec 16–30',
    whenLong: 'December 16–30',
    rule: { day: 16, endDay: 30 },
    match: 'PASCUA SA MALINAO',
  },
];
