import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { FeatureCollection, Geometry } from 'geojson';
import L from 'leaflet';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Panel } from '@/components/data-display/DataBlocks';
import geo from '@/data/geo/barangays.json';
import { basePath, byCode, type Barangay } from './barangays';

const all = geo as FeatureCollection<Geometry, { code: string }>;
const bands = [
  { label: 'Under 1,000', color: 'var(--color-ba-blue-line)' },
  { label: '1,000–2,999', color: 'var(--color-ba-blue)' },
  { label: '3,000+', color: 'var(--color-ba-navy)' },
];

/** @param props.codes - PSGCs included in the current map extent. */
function Boundaries({ codes }: { codes: Set<string> }) {
  const map = useMap();
  const navigate = useNavigate();
  const { code } = useParams();
  useEffect(() => {
    const shapes = L.geoJSON(all, {
      filter: f => codes.has(f.properties.code),
      style: f => {
        const residents = byCode.get(f?.properties.code)?.population[2024] ?? 0;
        return {
          color: 'var(--color-ba-blue-hover)',
          weight: 1,
          fillOpacity: code ? 0.35 : 0.7,
          fillColor:
            bands[residents < 1000 ? 0 : residents < 3000 ? 1 : 2].color,
        };
      },
      onEachFeature: (f, layer) => {
        const b = byCode.get(f.properties.code);
        if (!b) return;
        const label = document.createElement('span');
        label.textContent =
          b.name +
          ', ' +
          b.municipality +
          ' · ' +
          b.population[2024].toLocaleString('en-PH');
        layer.bindTooltip(label, { sticky: true });
        if (!code)
          layer.on('click', () =>
            navigate(basePath + '/' + b.code, {
              state: { fromBarangays: true },
            })
          );
      },
    }).addTo(map);
    const fit = () => {
      map.invalidateSize({ pan: false });
      map.fitBounds(shapes.getBounds(), {
        padding: [18, 18],
        maxZoom: 16,
        animate: false,
      });
    };
    const resize = new ResizeObserver(fit);
    resize.observe(map.getContainer());
    return () => {
      resize.disconnect();
      shapes.remove();
    };
  }, [map, codes, navigate, code]);
  return null;
}

/**
 * Show the same records as the list, retaining local shapes without network tiles.
 * @param props.rows - Non-empty filtered results or a single profile.
 */
export default function BoundaryMap({ rows }: { rows: Barangay[] }) {
  const { code } = useParams();
  const codes = new Set(rows.map(b => b.code));
  return (
    <Panel
      title={rows.length === 1 ? rows[0].name + ' boundary' : 'Population map'}
      footnote={
        <>
          Approximate boundaries for reference. NAMRIA and PSA via{' '}
          <a
            className='underline'
            href='https://data.humdata.org/dataset/cod-ab-phl'
          >
            OCHA COD-AB
          </a>{' '}
          (
          <a
            className='underline'
            href='https://creativecommons.org/licenses/by/3.0/igo/'
          >
            CC BY 3.0 IGO
          </a>
          ), simplified by{' '}
          <a
            className='underline'
            href='https://github.com/faeldon/philippines-json-maps/tree/v1.1.1'
          >
            James Faeldon
          </a>{' '}
          (
          <a className='underline' href='/licenses/aklan-barangays.txt'>
            MIT license
          </a>
          ).
        </>
      }
    >
      <div
        className='relative isolate h-72 overflow-hidden rounded-xl bg-ba-surface lg:h-[370px]'
        role='region'
        aria-label='Barangay boundaries'
      >
        <MapContainer
          center={[11.65, 122.3]}
          zoom={9}
          scrollWheelZoom={false}
          className='size-full'
        >
          <TileLayer
            url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <Boundaries codes={codes} />
        </MapContainer>
      </div>
      <ul
        className='flex flex-wrap gap-x-4 gap-y-2 text-xs text-ba-body'
        aria-label='2024 residents per barangay'
      >
        {bands.map(b => (
          <li key={b.label} className='flex items-center gap-1.5'>
            <span
              className='size-3 rounded-sm'
              style={{ background: b.color }}
            />
            {b.label}
          </li>
        ))}
      </ul>
      {!code && (
        <p className='text-sm text-ba-muted'>
          Select a boundary or a name in the list to open its profile.
        </p>
      )}
    </Panel>
  );
}
