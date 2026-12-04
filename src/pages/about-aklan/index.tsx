import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  BookOpenIcon,
  BuildingIcon,
  ExternalLinkIcon,
  LandmarkIcon,
  MapIcon,
  MountainIcon,
  PlaneIcon,
  SparklesIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import {
  ArrowLink,
  IconTile,
  PageHead,
  PhotoCard,
  PhotoCredits,
} from '@/components/site';

import { config } from '@/lib/lguConfig';

import {
  LAND_AREA_KM2,
  TOTAL_BARANGAYS,
  barangaysByTown,
  faqs,
  historyTimeline,
  profileReviewed,
  profileSources,
} from '@/data/about/aklanProfile';
import executive from '@/data/directory/executive.json';
import { photos } from '@/data/photos';
import populationData from '@/data/statistics/population.json';
import { towns } from '@/pages/government/lib/directory';

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

const popHistory = populationData.municipality.history;
const pop2024 = popHistory.find(h => h.year === 2024)?.population ?? 0;
const pop2020 = popHistory.find(h => h.year === 2020)?.population ?? 0;

const pop2020ByTown = new Map(
  populationData.barangays.map(b => [
    b.id,
    b.history.find(h => h.year === 2020)?.population ?? 0,
  ])
);

const fmt = (n: number) => n.toLocaleString('en-PH');

const leaders = (executive as { role?: string; name?: string }[])
  .filter(o => o.role && o.name)
  .slice(0, 2);
const governor = leaders.find(l => /^governor/i.test(l.role ?? ''));

const reviewedLabel = new Date(profileReviewed).toLocaleDateString('en-PH', {
  year: 'numeric',
  month: 'long',
});

const quickFacts = [
  { label: 'Capital', value: 'Kalibo' },
  { label: 'Region', value: 'Western Visayas (Region VI)' },
  { label: 'Island', value: 'Panay (northwest)' },
  {
    label: 'Population',
    value: fmt(pop2024),
    note: 'PSA 2024 Census',
  },
  {
    label: 'Land area',
    value: `${LAND_AREA_KM2.toLocaleString('en-PH')} km²`,
  },
  {
    label: 'Towns',
    value: `${towns.length} municipalities`,
    note: `${TOTAL_BARANGAYS} barangays`,
  },
  { label: 'Became a province', value: 'April 25, 1956', note: 'RA 1414' },
  {
    label: 'Languages',
    value: 'Akeanon (Aklanon)',
    note: 'plus Malaynon, Buruanganon',
  },
];

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
  { id: 'geography', label: 'Geography' },
  { id: 'people', label: 'People & language' },
  { id: 'towns', label: '17 towns' },
  { id: 'government', label: 'Government' },
  { id: 'economy', label: 'Economy' },
  { id: 'culture', label: 'Culture & festivals' },
  { id: 'getting-here', label: 'Getting here' },
  { id: 'faq', label: 'Questions' },
  { id: 'sources', label: 'Sources' },
];

const shownPhotos = [
  photos['boracay-1'],
  photos['atiatihan-1'],
  photos['pina-1'],
  photos['libacao-0'],
  photos['cathedral-0'],
  photos['nabas-1'],
];

/* -------------------------------------------------------------------------- */
/* Structured data (schema.org)                                               */
/* -------------------------------------------------------------------------- */

const pageUrl = `${config.portal.baseUrl}/about-aklan`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: 'About Aklan Province: History, Geography & People',
      inLanguage: 'en',
      dateModified: profileReviewed,
      about: { '@id': `${pageUrl}#aklan` },
      isPartOf: { '@id': `${config.portal.baseUrl}/#website` },
    },
    {
      '@type': 'AdministrativeArea',
      '@id': `${pageUrl}#aklan`,
      name: 'Aklan',
      alternateName: ['Province of Aklan', 'Akean'],
      description:
        'Province in Western Visayas, Philippines, on the northwest of Panay Island. Capital: Kalibo.',
      url: pageUrl,
      sameAs: ['https://aklan.gov.ph/', 'https://en.wikipedia.org/wiki/Aklan'],
      geo: {
        '@type': 'GeoCoordinates',
        latitude: config.location.coordinates.lat,
        longitude: config.location.coordinates.lon,
      },
      hasMap: `${config.portal.baseUrl}/map`,
      containedInPlace: {
        '@type': 'AdministrativeArea',
        name: 'Western Visayas',
        containedInPlace: { '@type': 'Country', name: 'Philippines' },
      },
      containsPlace: towns.map(t => ({
        '@type': 'AdministrativeArea',
        name: t.name,
        url: `${config.portal.baseUrl}/government/municipalities/${t.slug}`,
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

const h2 =
  'scroll-mt-28 text-[26px] leading-8 font-extrabold tracking-[-0.4px] text-ba-ink md:text-[30px] md:leading-9';
const prose = 'text-[17px] leading-[28px] text-ba-body';

const Section: FC<{
  id: string;
  title: string;
  icon: typeof MapIcon;
  children: React.ReactNode;
}> = ({ id, title, icon, children }) => (
  <section id={id} aria-labelledby={`${id}-h`} className='scroll-mt-28'>
    <div className='mb-4 flex items-center gap-3'>
      <IconTile icon={icon} size='sm' />
      <h2 id={`${id}-h`} className={h2}>
        {title}
      </h2>
    </div>
    <div className='flex flex-col gap-4'>{children}</div>
  </section>
);

const AboutAklanPage: FC = () => {
  return (
    <main className='grow bg-white'>
      <SEO
        title='About Aklan Province: History, Geography & People'
        description={`Aklan profile: capital Kalibo, ${towns.length} towns and ${TOTAL_BARANGAYS} barangays, ${fmt(pop2024)} people (PSA 2024), history since 1956, geography, languages, economy and festivals.`}
        keywords={[
          'Aklan',
          'about Aklan',
          'Aklan profile',
          'Aklan province',
          'Aklan history',
          'Aklan municipalities',
          'Aklan population',
          'Kalibo',
        ]}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'About Aklan', url: '/about-aklan' },
        ]}
        jsonLd={jsonLd}
      />

      <PageHead
        breadcrumbs={[{ label: 'About Aklan' }]}
        title='About Aklan'
        description={`A plain-language profile of the Province of Aklan: where it is, how it became a province, its ${towns.length} towns and ${TOTAL_BARANGAYS} barangays, its people, and what it is known for.`}
      >
        <dl className='grid grid-cols-2 gap-3 md:grid-cols-4'>
          {quickFacts.map(f => (
            <div
              key={f.label}
              className='rounded-2xl border border-ba-line bg-white px-4 py-3'
            >
              <dt className='text-xs font-semibold text-ba-muted'>{f.label}</dt>
              <dd className='mt-0.5 text-[16px] leading-snug font-bold text-ba-ink md:text-[17px]'>
                {f.value}
              </dd>
              {f.note && <dd className='text-xs text-ba-faint'>{f.note}</dd>}
            </div>
          ))}
        </dl>
      </PageHead>

      <div className='ba-container grid gap-10 pb-16 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16'>
        <article className='flex min-w-0 flex-col gap-12'>
          {/* Overview */}
          <Section id='overview' title='Aklan at a glance' icon={BookOpenIcon}>
            <p className={prose}>
              <strong>Aklan</strong> is a province of the Philippines in the
              Western Visayas region, covering the northwestern part of Panay
              Island. Its capital is{' '}
              <Link
                to='/government/municipalities/kalibo'
                className='font-semibold text-ba-blue hover:underline'
              >
                Kalibo
              </Link>
              . The province is made up of {towns.length} municipalities and{' '}
              {TOTAL_BARANGAYS} barangays, and had {fmt(pop2024)} residents in
              the 2024 census.
            </p>
            <p className={prose}>
              Aklan is best known for{' '}
              <Link
                to='/tourism/malay'
                className='font-semibold text-ba-blue hover:underline'
              >
                Boracay Island
              </Link>
              , the Kalibo Sto. Niño <strong>Ati-Atihan</strong> festival every
              January, and <strong>piña</strong>, a fine cloth woven from
              pineapple leaf fibre that UNESCO recognised as world heritage in
              2023. It became a province on April 25, 1956, after more than half
              a century of Aklanons asking to be separated from Capiz.
            </p>
            <div className='grid gap-3 sm:grid-cols-3'>
              <PhotoCard
                photo={photos['boracay-1']}
                sizes='(min-width: 640px) 33vw, 100vw'
                title='Boracay'
                subtitle='Malay'
                className='h-44'
                to='/tourism/malay'
                priority
              />
              <PhotoCard
                photo={photos['atiatihan-1']}
                sizes='(min-width: 640px) 33vw, 100vw'
                title='Ati-Atihan'
                subtitle='Kalibo, every January'
                className='h-44'
                to='/tourism#festivals'
                priority
              />
              <PhotoCard
                photo={photos['pina-1']}
                sizes='(min-width: 640px) 33vw, 100vw'
                title='Piña weaving'
                subtitle='UNESCO heritage, 2023'
                className='h-44'
                priority
              />
            </div>
          </Section>

          {/* History */}
          <Section id='history' title='History' icon={LandmarkIcon}>
            <p className={prose}>
              Aklan’s story runs from the Ati and the communities of the Aklan
              River valley, through more than three centuries as part of Capiz,
              to the province created in 1956.
            </p>
            <ol className='flex flex-col gap-5 border-l-2 border-ba-line pl-5'>
              {historyTimeline.map(e => (
                <li key={e.when} className='relative'>
                  <span
                    className='absolute top-1.5 -left-[27px] size-3 rounded-full border-2 border-white bg-ba-blue'
                    aria-hidden='true'
                  />
                  <p className='text-[13px] font-bold tracking-[0.5px] text-ba-rust uppercase'>
                    {e.when}
                  </p>
                  <h3 className='mt-0.5 text-[18px] font-bold text-ba-ink'>
                    {e.title}
                  </h3>
                  <p className='mt-1 text-[16px] leading-[26px] text-ba-body'>
                    {e.body}
                  </p>
                </li>
              ))}
            </ol>
            <aside className='rounded-2xl bg-ba-warm p-5 text-[15px] leading-6 text-ba-body'>
              <strong className='text-ba-ink'>
                A note on the “Code of Kalantiaw.”
              </strong>{' '}
              This legal code, once taught as an ancient Aklan law from 1433,
              was shown by historian William Henry Scott in 1968 to be a
              20th-century forgery, and the National Historical Institute later
              withdrew its recognition. We leave it out of the timeline for that
              reason.
            </aside>
          </Section>

          {/* Geography */}
          <Section
            id='geography'
            title='Geography and climate'
            icon={MountainIcon}
          >
            <p className={prose}>
              Aklan covers {LAND_AREA_KM2.toLocaleString('en-PH')} square
              kilometres of northwestern Panay. It borders{' '}
              <strong>Antique</strong> to the west and southwest and{' '}
              <strong>Capiz</strong> to the east, and faces the{' '}
              <strong>Sibuyan Sea</strong> to the north. Boracay Island sits
              about a kilometre off the province’s northwestern tip.
            </p>
            <p className={prose}>
              The land is mostly hilly and mountainous, rising toward the ranges
              on the border with Antique, which include Mount Madja-as. The{' '}
              <strong>Aklan River</strong>, the province’s longest at about 60
              kilometres, flows north past Kalibo into the Sibuyan Sea, and a
              narrow coastal plain runs between Kalibo, Numancia, Makato and New
              Washington. The coastline stretches for about 155 kilometres and
              includes Batan Bay in the southeast.
            </p>
            <p className={prose}>
              The climate is tropical. Most rain falls from about June to
              November, when typhoons can also pass, and the months from
              December to May are drier. Check the{' '}
              <Link
                to='/data/weather'
                className='font-semibold text-ba-blue hover:underline'
              >
                current weather and 5-day forecast
              </Link>{' '}
              before you travel.
            </p>
            <PhotoCard
              photo={photos['libacao-0']}
              title='Aklan River'
              subtitle='Libacao'
              className='h-56 md:h-72'
            />
          </Section>

          {/* People */}
          <Section id='people' title='People and language' icon={UsersIcon}>
            <p className={prose}>
              Aklan had <strong>{fmt(pop2024)}</strong> people in the 2024
              Census of Population, up from {fmt(pop2020)} in 2020. Kalibo is
              the most populous town, followed by Malay and Ibajay. The people
              are called Aklanons (Akeanon).
            </p>
            <p className={prose}>
              Most people speak <strong>Akeanon</strong> (Aklanon). Malaynon is
              spoken in Malay and Buruanganon in Buruanga, while Hiligaynon,
              Filipino and English are widely understood. Ati communities live
              in several towns. Most Aklanons are Roman Catholic, under the
              Diocese of Kalibo.
            </p>
            <ArrowLink to='/statistics'>Population charts and trends</ArrowLink>
          </Section>

          {/* Towns */}
          <Section
            id='towns'
            title={`The ${towns.length} towns of Aklan`}
            icon={MapIcon}
          >
            <p className={prose}>
              Aklan has {towns.length} municipalities and no cities. Each town
              has its own mayor, municipal hall and barangays; together they
              have {TOTAL_BARANGAYS} barangays.
            </p>
            <div className='overflow-x-auto rounded-2xl border border-ba-line'>
              <table className='w-full min-w-[560px] text-left text-[15px]'>
                <caption className='sr-only'>
                  Aklan municipalities with barangays and population
                </caption>
                <thead className='bg-ba-surface text-xs font-semibold tracking-[0.4px] text-ba-muted uppercase'>
                  <tr>
                    <th scope='col' className='px-4 py-3'>
                      Town
                    </th>
                    <th scope='col' className='px-4 py-3 text-right'>
                      Barangays
                    </th>
                    <th scope='col' className='px-4 py-3 text-right'>
                      Population (2024)
                    </th>
                    <th scope='col' className='px-4 py-3 text-right'>
                      Since 2020
                    </th>
                    <th scope='col' className='px-4 py-3'>
                      <span className='sr-only'>Links</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {towns.map(t => {
                    const before = pop2020ByTown.get(t.slug) ?? 0;
                    const change =
                      t.population && before
                        ? ((t.population - before) / before) * 100
                        : null;
                    return (
                      <tr key={t.slug} className='border-t border-ba-line'>
                        <th
                          scope='row'
                          className='px-4 py-3 font-semibold text-ba-ink'
                        >
                          <Link
                            to={`/government/municipalities/${t.slug}`}
                            className='hover:text-ba-blue hover:underline'
                          >
                            {t.name}
                          </Link>
                          {t.isCapital && (
                            <span className='ml-2 rounded-full bg-ba-blue-weak px-2 py-0.5 text-[11px] font-semibold text-ba-blue'>
                              Capital
                            </span>
                          )}
                        </th>
                        <td className='px-4 py-3 text-right text-ba-body tabular-nums'>
                          {barangaysByTown[t.slug] ?? '–'}
                        </td>
                        <td className='px-4 py-3 text-right text-ba-body tabular-nums'>
                          {t.population ? fmt(t.population) : '–'}
                        </td>
                        <td className='px-4 py-3 text-right text-ba-muted tabular-nums'>
                          {change === null
                            ? '–'
                            : `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`}
                        </td>
                        <td className='px-4 py-3 text-right'>
                          <Link
                            to={`/tourism/${t.slug}`}
                            className='text-[14px] font-semibold whitespace-nowrap text-ba-blue hover:underline'
                          >
                            Things to do
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className='border-t-2 border-ba-line bg-ba-surface font-semibold text-ba-ink'>
                  <tr>
                    <th scope='row' className='px-4 py-3'>
                      Aklan
                    </th>
                    <td className='px-4 py-3 text-right tabular-nums'>
                      {TOTAL_BARANGAYS}
                    </td>
                    <td className='px-4 py-3 text-right tabular-nums'>
                      {fmt(pop2024)}
                    </td>
                    <td className='px-4 py-3 text-right tabular-nums'>
                      +{(((pop2024 - pop2020) / pop2020) * 100).toFixed(1)}%
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className='text-xs text-ba-faint'>
              Population: PSA 2020 and 2024 Census of Population. Barangays: PSA
              Philippine Standard Geographic Code.
            </p>
            <ArrowLink to='/map'>See all 17 towns on the map</ArrowLink>
          </Section>

          {/* Government */}
          <Section id='government' title='Government' icon={BuildingIcon}>
            <p className={prose}>
              The Provincial Government of Aklan is led by the{' '}
              <strong>Governor</strong>
              {governor?.name ? ` (currently ${governor.name})` : ''} and the{' '}
              <strong>Vice Governor</strong>, who presides over the Sangguniang
              Panlalawigan (Provincial Board). Its seat is the Provincial
              Capitol in Kalibo. Aklan elects two representatives to the House
              of Representatives, one for each of its two legislative districts.
            </p>
            <p className={prose}>
              Each of the 17 towns elects its own mayor, vice mayor and
              Sangguniang Bayan, and each barangay has its own captain and
              council.
            </p>
            <div className='flex flex-wrap gap-x-6 gap-y-2'>
              <ArrowLink to='/government/elected-officials'>
                Elected officials
              </ArrowLink>
              <ArrowLink to='/government/departments'>
                Provincial offices
              </ArrowLink>
              <ArrowLink to='/transparency/budget'>Provincial budget</ArrowLink>
            </div>
          </Section>

          {/* Economy */}
          <Section id='economy' title='Economy' icon={WalletIcon}>
            <p className={prose}>
              <strong>Tourism</strong> is Aklan’s largest industry, driven by
              Boracay and served by two airports, in Kalibo and in Caticlan.
              Beyond the beaches, the province farms rice, coconut, bananas and
              mangoes, grows abaca and pineapple for fibre, and has thousands of
              hectares of fishponds along its coast.
            </p>
            <p className={prose}>
              Weaving is a living industry: Kalibo and nearby towns produce piña
              and abaca cloth used in the barong Tagalog and by designers in the
              Philippines and abroad. The province also hosts a wind farm in
              Nabas.
            </p>
            <div className='grid gap-3 sm:grid-cols-2'>
              <PhotoCard
                photo={photos['nabas-1']}
                title='Wind farm'
                subtitle='Nabas'
                className='h-44'
              />
              <PhotoCard
                photo={photos['cathedral-0']}
                title='Kalibo'
                subtitle='Capital and business centre'
                className='h-44'
                to='/government/municipalities/kalibo'
              />
            </div>
          </Section>

          {/* Culture */}
          <Section
            id='culture'
            title='Culture and festivals'
            icon={SparklesIcon}
          >
            <p className={prose}>
              The <strong>Kalibo Sto. Niño Ati-Atihan</strong> fills Kalibo with
              drums, dancing and soot-blackened faces every January, peaking on
              the third Sunday. Many towns hold their own Ati-Ati festivals and
              fiestas through the year.
            </p>
            <p className={prose}>
              Aklan Day on <strong>April 25</strong> marks the founding of the
              province, and <strong>March 23</strong> honours the Nineteen
              Martyrs. Museo It Akean in Kalibo, the provincial museum, keeps
              Aklan’s history, crafts and textiles.
            </p>
            <ArrowLink to='/tourism#festivals'>Festival calendar</ArrowLink>
          </Section>

          {/* Getting here */}
          <Section id='getting-here' title='Getting here' icon={PlaneIcon}>
            <p className={prose}>
              Fly into <strong>Kalibo International Airport (KLO)</strong>,
              which has domestic and international flights, or{' '}
              <strong>Godofredo P. Ramos Airport (MPH)</strong> in Caticlan,
              closest to Boracay. Roll-on/roll-off ferries also reach Caticlan.
              From the Caticlan Jetty Port, Boracay is a short boat ride away.
            </p>
            <div className='flex flex-wrap gap-x-6 gap-y-2'>
              <ArrowLink to='/tourism/getting-here'>
                Flights and transfers
              </ArrowLink>
              <ArrowLink to='/tourism/accommodations'>Where to stay</ArrowLink>
              <ArrowLink to='/tourism'>Things to do</ArrowLink>
            </div>
          </Section>

          {/* FAQ */}
          <section id='faq' aria-labelledby='faq-h' className='scroll-mt-28'>
            <h2 id='faq-h' className={h2}>
              Common questions about Aklan
            </h2>
            <div className='mt-4 divide-y divide-ba-line rounded-2xl border border-ba-line'>
              {faqs.map(f => (
                <details key={f.q} className='group px-5 py-4' open>
                  <summary className='flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-bold text-ba-ink [&::-webkit-details-marker]:hidden'>
                    <h3>{f.q}</h3>
                  </summary>
                  <p className='mt-2 text-[16px] leading-[26px] text-ba-body'>
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* Sources */}
          <section
            id='sources'
            aria-labelledby='sources-h'
            className='scroll-mt-28'
          >
            <h2 id='sources-h' className={h2}>
              Sources
            </h2>
            <ul className='mt-4 flex flex-col gap-2'>
              {profileSources.map(s => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target='_blank'
                    rel='noreferrer'
                    className='inline-flex items-start gap-1.5 text-[15px] text-ba-blue hover:underline'
                  >
                    {s.label}
                    <ExternalLinkIcon
                      className='mt-1 size-3.5 shrink-0'
                      aria-hidden='true'
                    />
                  </a>
                </li>
              ))}
            </ul>
            <p className='mt-4 text-sm text-ba-muted'>
              Facts last checked {reviewedLabel}. Spotted something out of date?{' '}
              <a
                href={`${config.portal.githubUrl}/issues/new?title=${encodeURIComponent('About Aklan: correction')}`}
                target='_blank'
                rel='noreferrer'
                className='font-semibold text-ba-blue hover:underline'
              >
                Tell us
              </a>
              .
            </p>
            <PhotoCredits photos={shownPhotos} className='mt-3' />
          </section>
        </article>

        {/* On this page */}
        <nav aria-label='On this page' className='hidden lg:block'>
          <div className='sticky top-28 rounded-2xl border border-ba-line p-4'>
            <p className='text-xs font-bold tracking-[0.8px] text-ba-muted uppercase'>
              On this page
            </p>
            <ul className='mt-2 flex flex-col'>
              {sections.map(s => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className='block rounded-lg px-2 py-1.5 text-[14px] text-ba-body hover:bg-ba-surface hover:text-ba-ink'
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </main>
  );
};

export default AboutAklanPage;
