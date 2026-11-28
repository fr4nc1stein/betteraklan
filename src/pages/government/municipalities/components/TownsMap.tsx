import { useEffect, useMemo } from 'react';

import { useNavigate } from 'react-router-dom';

import type { FeatureCollection } from 'geojson';
import L from 'leaflet';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

import { getMunicipalityColor } from '@/lib/municipalityColors';

import municipalitiesBoundaries from '@/data/geo/municipalities-boundaries.json';

import { towns } from '../../lib/directory';

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ] ?? c
  );

/** Re-measure once mounted (the container appears after a lazy load) and fit all towns. */
function FitBounds({ bounds }: { bounds: L.LatLngBounds }) {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(bounds, { padding: [16, 16] });
    }, 150);
    return () => clearTimeout(timer);
  }, [map, bounds]);
  return null;
}

interface TownsMapProps {
  /** Slugs of towns to emphasise (e.g. search matches); others are dimmed */
  highlight: Set<string>;
  className?: string;
}

/**
 * All towns as coloured outlines; hover for the name and mayor, click to open
 * the town page. Lazy-loaded so Leaflet only downloads in the Map view.
 */
export default function TownsMap({ highlight, className }: TownsMapProps) {
  const navigate = useNavigate();
  const data = municipalitiesBoundaries as FeatureCollection;
  const bounds = useMemo(() => L.geoJSON(data).getBounds(), [data]);
  const key = [...highlight].sort().join(',');

  return (
    <div className={className}>
      <MapContainer
        bounds={bounds}
        boundsOptions={{ padding: [16, 16] }}
        scrollWheelZoom={false}
        zoomSnap={0.25}
        className='h-full w-full'
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        <GeoJSON
          key={key}
          data={data}
          style={feature => {
            const slug = (feature?.properties as { slug: string }).slug;
            const on = highlight.has(slug);
            const color = getMunicipalityColor(slug);
            return {
              color,
              weight: on ? 2 : 1,
              opacity: on ? 1 : 0.4,
              fillColor: color,
              fillOpacity: on ? 0.35 : 0.06,
            };
          }}
          onEachFeature={(feature, layer) => {
            const { slug, name } = feature.properties as {
              slug: string;
              name: string;
            };
            const town = towns.find(t => t.slug === slug);
            layer.bindTooltip(
              `<strong>${escapeHtml(town?.name ?? name)}</strong>${
                town?.mayor ? `<br/>Mayor ${escapeHtml(town.mayor)}` : ''
              }`,
              { sticky: true }
            );
            layer.on('click', () =>
              navigate(`/government/municipalities/${slug}`)
            );
          }}
        />
        <FitBounds bounds={bounds} />
      </MapContainer>
    </div>
  );
}
