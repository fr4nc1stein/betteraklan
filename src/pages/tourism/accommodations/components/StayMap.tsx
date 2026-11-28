import { FC, useEffect, useRef, useState } from 'react';

import {
  LocateFixedIcon,
  MinusIcon,
  NavigationIcon,
  PlusIcon,
  XIcon,
} from 'lucide-react';
import L from 'leaflet';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';

import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster';

import { cn } from '@/lib/utils';

import {
  AREA_CENTER,
  AREA_ZOOM,
  Area,
  Stay,
  directionsUrl,
  hasPin,
} from './stayData';

type PinnedStay = Stay & { lat: number; lon: number };

interface PlaceMarkerOptions extends L.MarkerOptions {
  placeCount?: number;
}

/* ------------------------------------------------------------------------ */
/* Marker icons (Figma legend: green exact, amber approximate, blue group)  */
/* ------------------------------------------------------------------------ */

const dotIcon = (exact: boolean) =>
  L.divIcon({
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    html: `<span class="block size-4 rounded-full border-2 border-white shadow-[0_1px_3px_rgba(10,23,51,0.35)] ${
      exact ? 'bg-ba-green' : 'bg-[#f79009]'
    }"></span>`,
  });

const groupIcon = (count: number) => {
  const size = count < 10 ? 34 : count < 50 ? 40 : count < 100 ? 46 : 50;
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span class="flex size-full items-center justify-center rounded-full border-[3px] border-white bg-ba-blue text-[13px] font-bold text-white shadow-[0_4px_5px_rgba(10,23,51,0.25)]">${count}</span>`,
  });
};

// lucide "map-pin", filled red with a white centre, for the selected place
const selectedIcon = L.divIcon({
  className: '',
  iconSize: [34, 34],
  iconAnchor: [17, 32],
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="#d92d20" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 3px 4px rgba(10,23,51,.35))"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3" fill="#ffffff"/></svg>`,
});

/** Popup listing places that share one published address point. */
function groupPopup(items: PinnedStay[], onPick: (s: Stay) => void) {
  const root = document.createElement('div');
  root.className = 'max-w-[260px] text-[13px]';
  const title = document.createElement('p');
  title.className = 'font-bold text-ba-ink';
  title.textContent = `${items.length} places at this point`;
  const note = document.createElement('p');
  note.className = 'mt-0.5 text-[12px] leading-[17px] text-ba-muted';
  note.textContent =
    'Their published addresses only name the area, so they share a pin.';
  const list = document.createElement('ul');
  list.className = 'mt-2 max-h-48 overflow-y-auto';
  items.forEach(s => {
    const li = document.createElement('li');
    li.className = 'border-b border-ba-line last:border-0';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'w-full py-1.5 text-left font-semibold text-ba-blue hover:underline';
    btn.textContent = s.name;
    btn.addEventListener('click', () => onPick(s));
    li.appendChild(btn);
    list.appendChild(li);
  });
  root.append(title, note, list);
  return root;
}

/* ------------------------------------------------------------------------ */
/* Leaflet layers                                                           */
/* ------------------------------------------------------------------------ */

function StayLayers({
  pins,
  onSelect,
}: {
  pins: PinnedStay[];
  onSelect: (s: Stay) => void;
}) {
  const map = useMap();
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 48,
      iconCreateFunction: c =>
        groupIcon(
          c
            .getAllChildMarkers()
            .reduce(
              (n, m) => n + ((m.options as PlaceMarkerOptions).placeCount ?? 1),
              0
            )
        ),
    });

    // Places whose addresses geocode to the same point share one marker
    const byPoint = new Map<string, PinnedStay[]>();
    pins.forEach(p => {
      const key = `${p.lat},${p.lon}`;
      const list = byPoint.get(key);
      if (list) list.push(p);
      else byPoint.set(key, [p]);
    });

    byPoint.forEach(items => {
      const [first] = items;
      const options: PlaceMarkerOptions = {
        placeCount: items.length,
        icon:
          items.length > 1
            ? groupIcon(items.length)
            : dotIcon(first.precision === 'exact'),
        title: items.length > 1 ? `${items.length} places` : first.name,
        alt: items.length > 1 ? `${items.length} places` : first.name,
      };
      const marker = L.marker([first.lat, first.lon], options);
      if (items.length > 1) {
        marker.bindPopup(
          groupPopup(items, s => {
            map.closePopup();
            onSelectRef.current(s);
          }),
          { maxWidth: 280 }
        );
      } else {
        marker.on('click', () => onSelectRef.current(first));
      }
      cluster.addLayer(marker);
    });

    map.addLayer(cluster);
    if (pins.length > 0) {
      map.fitBounds(L.latLngBounds(pins.map(p => [p.lat, p.lon])), {
        padding: [36, 36],
        maxZoom: 16,
      });
    }
    return () => {
      map.removeLayer(cluster);
    };
  }, [pins, map]);

  return null;
}

function SelectedLayer({ stay }: { stay: Stay | null }) {
  const map = useMap();
  useEffect(() => {
    if (!stay || !hasPin(stay)) return;
    const marker = L.marker([stay.lat, stay.lon], {
      icon: selectedIcon,
      zIndexOffset: 1000,
      interactive: false,
      keyboard: false,
    }).addTo(map);
    map.flyTo([stay.lat, stay.lon], Math.max(map.getZoom(), 16), {
      duration: 0.8,
    });
    return () => {
      marker.remove();
    };
  }, [stay, map]);
  return null;
}

/* ------------------------------------------------------------------------ */
/* Map panel                                                                */
/* ------------------------------------------------------------------------ */

const controlCls =
  'flex size-10 items-center justify-center bg-white text-ba-ink transition-colors hover:bg-ba-surface focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none';

interface StayMapProps {
  area: Area;
  pins: PinnedStay[];
  selected: Stay | null;
  onSelect: (stay: Stay | null) => void;
  className?: string;
}

export const StayMap: FC<StayMapProps> = ({
  area,
  pins,
  selected,
  onSelect,
  className,
}) => {
  const [map, setMap] = useState<L.Map | null>(null);
  const [copied, setCopied] = useState(false);
  const userMarker = useRef<L.CircleMarker | null>(null);

  useEffect(() => setCopied(false), [selected]);

  const locate = () => {
    if (!map || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const at: [number, number] = [coords.latitude, coords.longitude];
        userMarker.current?.remove();
        userMarker.current = L.circleMarker(at, {
          radius: 7,
          color: '#ffffff',
          weight: 3,
          fillColor: '#0b5cdb',
          fillOpacity: 1,
        })
          .bindTooltip('You are here')
          .addTo(map);
        map.flyTo(at, 15);
      },
      () => {
        // Location refused or unavailable: leave the map where it is.
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const copyAddress = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.fullAddress);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[20px] border border-ba-line bg-[#cfe8f7]',
        className
      )}
    >
      <MapContainer
        ref={setMap}
        center={AREA_CENTER[area]}
        zoom={AREA_ZOOM[area]}
        zoomControl={false}
        scrollWheelZoom
        className='size-full'
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        <StayLayers pins={pins} onSelect={onSelect} />
        <SelectedLayer stay={selected} />
      </MapContainer>

      {/* Legend */}
      <div className='pointer-events-none absolute top-3.5 left-3.5 z-[500] hidden flex-col gap-1.5 rounded-xl bg-white px-3.5 py-3 shadow-[0_2px_4px_rgba(10,23,51,0.12)] sm:flex'>
        <p className='text-[12px] font-bold text-ba-muted'>Pins</p>
        {[
          ['bg-ba-green', 'Exact address'],
          [
            'bg-[#f79009]',
            area === 'boracay'
              ? 'Approximate (barangay centre)'
              : 'Approximate (barangay or town centre)',
          ],
          ['bg-ba-blue', 'Group of places (number)'],
        ].map(([dot, label]) => (
          <p
            key={label}
            className='flex items-center gap-2 text-[12px] font-medium text-ba-body'
          >
            <span
              className={cn('size-[9px] rounded-full', dot)}
              aria-hidden='true'
            />
            {label}
          </p>
        ))}
      </div>

      {/* Zoom + locate */}
      <div className='absolute top-3.5 right-3.5 z-[500] flex flex-col gap-2'>
        <div className='flex flex-col overflow-hidden rounded-[10px] shadow-[0_2px_4px_rgba(10,23,51,0.12)]'>
          <button
            type='button'
            className={controlCls}
            onClick={() => map?.zoomIn()}
            aria-label='Zoom in'
          >
            <PlusIcon className='size-5' aria-hidden='true' />
          </button>
          <button
            type='button'
            className={controlCls}
            onClick={() => map?.zoomOut()}
            aria-label='Zoom out'
          >
            <MinusIcon className='size-5' aria-hidden='true' />
          </button>
        </div>
        <button
          type='button'
          className={cn(
            controlCls,
            'rounded-[10px] shadow-[0_2px_4px_rgba(10,23,51,0.12)]'
          )}
          onClick={locate}
          aria-label='Show my location'
        >
          <LocateFixedIcon className='size-[18px]' aria-hidden='true' />
        </button>
      </div>

      {/* Selected place */}
      {selected && hasPin(selected) && (
        <div
          className='absolute inset-x-3 bottom-7 z-[500] flex flex-col gap-1.5 rounded-[14px] bg-white px-4 py-3.5 shadow-[0_10px_14px_rgba(10,23,51,0.18)] sm:right-auto sm:bottom-8 sm:left-4 sm:w-[300px]'
          role='status'
        >
          <div className='flex items-start justify-between gap-3'>
            <p className='text-[15px] leading-5 font-bold text-ba-ink'>
              {selected.name}
            </p>
            <button
              type='button'
              onClick={() => onSelect(null)}
              className='-mt-0.5 -mr-1 rounded-md p-0.5 text-ba-faint hover:text-ba-ink'
              aria-label='Close'
            >
              <XIcon className='size-4' aria-hidden='true' />
            </button>
          </div>
          <p className='text-[13px] text-ba-muted'>{selected.address}</p>
          <div className='flex items-center gap-3.5 pt-1 text-[13px] font-semibold text-ba-blue'>
            <a
              href={directionsUrl(selected.lat, selected.lon)}
              target='_blank'
              rel='noreferrer'
              className='inline-flex items-center gap-1.5 hover:underline'
            >
              <NavigationIcon className='size-[15px]' aria-hidden='true' />
              Directions
            </a>
            <button
              type='button'
              onClick={copyAddress}
              className='hover:underline'
            >
              {copied ? 'Address copied' : 'Copy address'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
