import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import type { Feature, FeatureCollection } from 'geojson';
import L from 'leaflet';
import type { Layer, PathOptions } from 'leaflet';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

import { getMunicipalityColor } from '@/lib/municipalityColors';

import municipalitiesBoundaries from '@/data/geo/municipalities-boundaries.json';
import { townBySlug } from '@/data/tourism/towns';

interface BoundaryProps {
  slug: string;
  name: string;
}

const boundaries = municipalitiesBoundaries as FeatureCollection;
const aklanBounds = L.geoJSON(boundaries).getBounds();

const style = (feature?: Feature): PathOptions => {
  const color = getMunicipalityColor(
    (feature?.properties as BoundaryProps | undefined)?.slug ?? ''
  );
  return { weight: 1.5, color, fillColor: color, fillOpacity: 0.35 };
};

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ] as string
  );

/** Fit Aklan once the container has its final size (it mounts lazily). */
function FitAklan() {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    map.fitBounds(aklanBounds, { padding: [16, 16] });
  }, [map]);
  return null;
}

/**
 * "Map" view of Explore by town: the 17 municipalities, each linking to its
 * town page. Loaded only when the Map view is chosen.
 */
export default function TownsMap() {
  const navigate = useNavigate();

  const onEachFeature = (feature: Feature, layer: Layer) => {
    const { slug, name } = feature.properties as BoundaryProps;
    const town = townBySlug(slug);
    layer.bindTooltip(
      `<strong>${escapeHtml(name)}</strong>${
        town
          ? `<br/>${town.spots.length} spots · ${town.festivals.length} festivals`
          : ''
      }`,
      { sticky: true, direction: 'top' }
    );
    layer.on('click', () => navigate(`/tourism/${slug}`));
  };

  return (
    <MapContainer
      bounds={aklanBounds}
      boundsOptions={{ padding: [16, 16] }}
      zoomSnap={0.25}
      scrollWheelZoom={false}
      className='h-full w-full'
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
      />
      <GeoJSON data={boundaries} style={style} onEachFeature={onEachFeature} />
      <FitAklan />
    </MapContainer>
  );
}
