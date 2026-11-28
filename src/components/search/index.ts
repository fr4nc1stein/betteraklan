/**
 * Search Components
 *
 * Site search runs fully in the browser (see ./siteSearch.ts): services,
 * things to do, places to stay, towns, getting here and offices.
 *
 * @module components/search
 */

export * from './SearchField';

// NOTE: MeilisearchInstantSearch.tsx is not used by any page. The Meilisearch
// instance only indexes procurement/DPWH data, so site search uses the local
// index in ./siteSearch.ts instead.
