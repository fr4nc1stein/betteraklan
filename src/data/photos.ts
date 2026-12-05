/**
 * Photo library: real photos of Aklan from Wikimedia Commons.
 *
 * Every photo is under a free licence (CC BY, CC BY-SA or public domain) and
 * must be credited where it is shown, e.g.
 * "Photo: Elisolidum, CC BY-SA 4.0, via Wikimedia Commons".
 * Swap any of them for the Provincial Tourism Office's own photos when
 * those become available.
 */

export interface Photo {
  /** Default image (800px WebP) under /public */
  src: string;
  /** 480/800/1280px WebP versions; pair with a `sizes` hint on the <img> */
  srcSet: string;
  /** What the photo shows (also used as alt text) */
  title: string;
  /** Photographer / author as credited on Wikimedia Commons */
  author: string;
  /** Licence short name */
  license: string;
}

const photo = (
  id: string,
  title: string,
  author: string,
  license: string
): Photo => ({
  src: `/photos/${id}-800.webp`,
  srcSet: [480, 800, 1280].map(w => `/photos/${id}-${w}.webp ${w}w`).join(', '),
  title,
  author,
  license,
});

export const photos = {
  'hero-2': photo(
    'hero-2',
    'A Golden Dance (Paraw boats, Boracay)',
    'Sam Villaroman',
    'CC BY 2.0'
  ),
  'boracay-1': photo(
    'boracay-1',
    'Boracay White Beach in day',
    'Angelo Juan Ramos',
    'CC BY 2.0'
  ),
  'boracay-3': photo(
    'boracay-3',
    'Boracay White Beach',
    'Tuderna',
    'CC BY 3.0'
  ),
  'atiatihan-0': photo(
    'atiatihan-0',
    'Dancers, Kalibo Ati-Atihan Festival',
    'Elisolidum',
    'CC BY-SA 4.0'
  ),
  'atiatihan-1': photo(
    'atiatihan-1',
    'Kalibo Ati-Atihan Festival',
    'Elisolidum',
    'CC BY-SA 4.0'
  ),
  'jawili-0': photo(
    'jawili-0',
    'Jawili Falls in Tangalan',
    'Rodel L. Bartolome Jr.',
    'CC BY-SA 4.0'
  ),
  'bakhawan-0': photo(
    'bakhawan-0',
    'Bamboo bridge and mangroves, Bakhawan Eco-Park',
    'Paolobon140',
    'CC BY-SA 3.0'
  ),
  'puka-2': photo('puka-2', 'Puka Beach, Boracay', 'Tuderna', 'CC BY 3.0'),
  'buruanga-0': photo(
    'buruanga-0',
    'Hinugtan Beach, Buruanga',
    'Rodel L. Bartolome Jr.',
    'CC BY-SA 4.0'
  ),
  'nabas-0': photo('nabas-0', 'Nabas, Aklan', 'Ree Dexter', 'CC BY 2.0'),
  'nabas-1': photo('nabas-1', 'Nabas Wind Farm', 'Mhlayson', 'CC BY-SA 4.0'),
  'makato-0': photo(
    'makato-0',
    'Church of Makato, Aklan',
    'Joelaldor',
    'CC BY-SA 4.0'
  ),
  'cathedral-0': photo(
    'cathedral-0',
    'Kalibo Cathedral',
    'Benedict Esber',
    'CC BY 3.0'
  ),
  'museo-1': photo(
    'museo-1',
    'Museo It Akean, Kalibo',
    'Paolobon140',
    'CC BY-SA 3.0'
  ),
  'altavas-0': photo(
    'altavas-0',
    'Altavas, aerial view',
    'U.S. Navy',
    'Public domain'
  ),
  'balete-1': photo(
    'balete-1',
    'Church of Balete, Aklan',
    'Elmer B. Domingo',
    'CC BY-SA 4.0'
  ),
  'banga-0': photo('banga-0', 'Banga rotunda', 'reltp', 'Public domain'),
  'batan-3': photo('batan-3', 'Batan, Aklan', 'Heinrich Balbuena', 'CC BY 3.0'),
  'ibajay-2': photo(
    'ibajay-2',
    'Ati-Ati Festival, Ibajay',
    'Mikodelfin',
    'CC BY-SA 4.0'
  ),
  'lezo-2': photo('lezo-2', 'Lezo Church', 'Kevin Suter', 'CC BY-SA 4.0'),
  'libacao-0': photo(
    'libacao-0',
    'Aklan River, Libacao',
    'Strawberrysweet07',
    'CC BY-SA 4.0'
  ),
  'madalag-0': photo(
    'madalag-0',
    'Aklan River seen from Madalag',
    'EnzoBontia',
    'CC BY-SA 4.0'
  ),
  'malinao-1': photo(
    'malinao-1',
    'Church of Malinao, Aklan',
    'Joelaldor',
    'CC BY-SA 4.0'
  ),
  'newwash-0': photo(
    'newwash-0',
    'Sampaguita Gardens, New Washington',
    'Elmer B. Domingo',
    'CC BY-SA 4.0'
  ),
  'numancia-2': photo(
    'numancia-2',
    'Century-old acacia tree, Numancia',
    'Gibough',
    'CC BY-SA 4.0'
  ),
  'tangalan-0': photo(
    'tangalan-0',
    'White sands of Aklan (Tangalan)',
    'Rodel L. Bartolome Jr.',
    'CC BY-SA 4.0'
  ),
  'klo-1': photo(
    'klo-1',
    'Kalibo International Airport',
    'Tuderna',
    'CC BY 3.0'
  ),
  'malay-3': photo(
    'malay-3',
    'Godofredo P. Ramos Airport, Caticlan',
    'LMP 2001',
    'CC BY-SA 4.0'
  ),
  'jetty-0': photo(
    'jetty-0',
    'View from Caticlan jetty port',
    'Tuderna',
    'CC BY 3.0'
  ),
  'pina-1': photo(
    'pina-1',
    'Piña and embroidered textiles, Kalibo',
    'P1898',
    'CC BY 4.0'
  ),
  'kalibotown-1': photo(
    'kalibotown-1',
    'Pastrana Park, Kalibo',
    'Patrickroque01',
    'CC BY-SA 4.0'
  ),
} as const satisfies Record<string, Photo>;

export type PhotoId = keyof typeof photos;

/** One representative photo per municipality slug (see tourism data). */
export const municipalityPhotos: Record<string, PhotoId> = {
  altavas: 'altavas-0',
  balete: 'balete-1',
  banga: 'banga-0',
  batan: 'batan-3',
  buruanga: 'buruanga-0',
  ibajay: 'ibajay-2',
  kalibo: 'cathedral-0',
  lezo: 'lezo-2',
  libacao: 'libacao-0',
  madalag: 'madalag-0',
  makato: 'makato-0',
  malay: 'boracay-1',
  malinao: 'malinao-1',
  nabas: 'nabas-0',
  'new-washington': 'newwash-0',
  numancia: 'numancia-2',
  tangalan: 'tangalan-0',
};

/** "Photo: Elisolidum, CC BY-SA 4.0, via Wikimedia Commons" */
export const photoCredit = (p: Photo): string =>
  `Photo: ${p.author}, ${p.license}, via Wikimedia Commons`;
