import { useEffect, useRef, useState } from 'react';

import { telHref, towns } from '@/pages/government/lib/directory';

import { facilities, type Facility, facilityType } from './facilities';

const philHealth =
  'https://www.philhealth.gov.ph/partners/providers/facilities/accredited/';
const sourceStyle = 'text-ba-blue underline underline-offset-2';

/** Show a dated source for each listing and distinguish estimated points.
 * @param props.place - Selected listing and its location evidence.
 */
export function FacilityDetails({ place }: { place: Facility }) {
  const { phone, record, pin } = place;
  const call = telHref(phone);
  const osm = pin && 'osm' in pin;
  return (
    <div className='flex flex-col gap-2 text-sm text-ba-body'>
      {call && (
        <a className='w-fit font-semibold text-ba-blue' href={call}>
          {phone}
        </a>
      )}
      {pin ? (
        <p>
          {osm ? (
            <a
              className={sourceStyle}
              href={'https://www.openstreetmap.org/' + pin.osm}
            >
              OpenStreetMap location
            </a>
          ) : (
            <>
              Approximate location from{' '}
              <a
                className={sourceStyle}
                href='https://huggingface.co/datasets/bettergovph/critical-facilities'
              >
                UP WebGIS via BetterGov
              </a>
            </>
          )}
        </p>
      ) : (
        <p>
          Exact location unavailable. Confirm the address before travelling.
        </p>
      )}
      {record ? (
        <>
          <p className='text-xs text-ba-muted'>
            PhilHealth · 30 September 2026 ·{' '}
            {record.private ? 'Private' : 'Government'}
          </p>
          <div className='flex flex-wrap gap-x-3 gap-y-1'>
            {record.hospital && (
              <a
                className={sourceStyle}
                href={philHealth + 'HOSP_093026.pdf#page=44'}
              >
                Hospital list #{record.hospital}
              </a>
            )}
            {record.yakap && (
              <a
                className={sourceStyle}
                href={
                  philHealth +
                  'YAKAP.pdf#page=' +
                  (record.yakap >= 2380 ? 92 : 91)
                }
              >
                YAKAP list #{record.yakap}
              </a>
            )}
            {record.charges && (
              <a
                className={sourceStyle}
                href={
                  'https://aklan.gov.ph/' +
                  record.charges +
                  '/services-and-charges/'
                }
              >
                Published services and charges
              </a>
            )}
          </div>
          <p className='text-xs text-ba-muted'>
            Call ahead to confirm services, fees and hours.
          </p>
        </>
      ) : (
        <a
          className={sourceStyle}
          href='https://aklan.gov.ph/list-of-aklan-municipal-lgu-contact-details/'
        >
          Provincial LGU directory
        </a>
      )}
      {pin && osm && (
        <a
          className='font-semibold text-ba-blue'
          href={`https://www.google.com/maps/dir/?api=1&destination=${pin.lat},${pin.lon}`}
          target='_blank'
          rel='noreferrer'
        >
          Directions
        </a>
      )}
    </div>
  );
}

/** Keep unpinned listings reachable, including when map tiles are unavailable.
 * @param props.browseHealth - Start with the health list open from site search.
 * @param props.onPick - Show the chosen listing on the map.
 */
export function FacilityDirectory({
  onPick,
  browseHealth,
}: {
  browseHealth: boolean;
  onPick: (place: Facility) => void;
}) {
  const [town, setTown] = useState('');
  const [type, setType] = useState(browseHealth ? 'health' : '');
  const directory = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!browseHealth) return;
    const frame = requestAnimationFrame(() => {
      directory.current?.scrollIntoView({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, [browseHealth]);
  const matches = facilities.filter(
    f =>
      (!town || f.town.slug === town) &&
      (!type ||
        (type === 'health' ? f.layer === 'health' : facilityType(f) === type))
  );
  const style =
    'min-w-0 w-full rounded-lg border border-ba-line bg-ba-surface px-2 py-2 text-sm';
  return (
    <details
      ref={directory}
      open={browseHealth}
      className='mt-3 border-t border-ba-line pt-3 text-ba-ink'
    >
      <summary className='cursor-pointer text-sm font-semibold text-ba-blue'>
        Browse all town halls and health facilities
      </summary>
      <div className='mt-3 grid grid-cols-2 gap-2'>
        <select
          className={style}
          aria-label='Municipality'
          value={town}
          onChange={e => setTown(e.target.value)}
        >
          <option value=''>All towns</option>
          {towns.map(t => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          className={style}
          aria-label='Facility type'
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option value=''>All types</option>
          <option value='health'>All health facilities</option>
          {Array.from(new Set(facilities.map(facilityType))).map(label => (
            <option key={label}>{label}</option>
          ))}
        </select>
      </div>
      <p role='status' className='my-2 text-xs text-ba-muted'>
        {matches.length} {matches.length === 1 ? 'listing' : 'listings'} ·{' '}
        {matches.filter(f => f.pin).length} mapped
      </p>
      <ul
        aria-label='Facility directory'
        className='max-h-60 divide-y divide-ba-line overflow-y-auto'
      >
        {matches.map(f => (
          <li key={f.id}>
            <button
              type='button'
              className='w-full rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-ba-surface'
              onClick={() => onPick(f)}
            >
              {f.name}
              <span className='block text-xs font-normal text-ba-muted'>
                {f.town.name} · {facilityType(f)}
                {!f.pin && ' · No pin'}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!matches.length && (
        <p className='text-sm text-ba-muted'>
          No matching listings. Try another town or facility type.
        </p>
      )}
    </details>
  );
}
