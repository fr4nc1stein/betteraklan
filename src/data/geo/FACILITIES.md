# Aklan facility map

Reviewed remotely on 5 December 2026. The directory covers the 17 municipal halls already in [BetterAklan’s directory](../directory/municipal.json) and the Aklan entries in two [PhilHealth lists](https://www.philhealth.gov.ph/partners/providers/facilities/accredited/). It does not cover every clinic or barangay health station. Listings do not establish current hours, available care or emergency capability.

## Directory sources

- The [municipal LGU directory](https://aklan.gov.ph/list-of-aklan-municipal-lgu-contact-details/) is the reference for town contacts. Hall entries reuse the local directory, including its missing Buruanga number.
- [Hospitals and infirmaries](https://www.philhealth.gov.ph/partners/providers/facilities/accredited/HOSP_093026.pdf#page=44), 30 September 2026, page 44, rows 1123–1136. SHA-256 `9ef34056f893a5aa485619e71d8481f02da149ce61a1ca1d75686a2f4c81c0b4`.
- [YAKAP clinics](https://www.philhealth.gov.ph/partners/providers/facilities/accredited/YAKAP.pdf#page=91), 30 September 2026, pages 91–92, rows 2357–2381. SHA-256 `2b288424cff77a37f2a31a02470165469be9877b021011966eceea52eceabf55`. PhilHealth may replace this PDF at the same URL.
- Match on facility, town and address. Rows 2362, 2363, 2364, 2373 and 2380 also appear in the hospital file. Keep both citations and one listing each. The two Saint Gabriel facilities have different locations. Kalibo and New Washington each have separate clinics sharing a phone number.
- Keep one published phone per site. Local seven-digit landlines use Aklan’s 036 area code. Hospital links to provincial charges are references only. Confirm rates with the facility.

## Location sources

`facility-pins.json` stores optional coordinates separately from contacts. The map counts pins and the directory includes all listings.

- Records with an `osm` field are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), via the 3 December 2026 HOT exports of [points of interest](https://data.humdata.org/dataset/hotosm_phl_points_of_interest) and [health facilities](https://data.humdata.org/dataset/hotosm_phl_health_facilities). The OSM-derived data retains that licence. Look up each node, way or relation by its ID. Use the node or an interior point of the mapped footprint, rounded to six decimal places. These points do not specify entrances. Madalag’s town hall is labelled “Malalag” in the export.
- Records with a `webgis` field preserve the matched feature name in the [UP WebGIS hospital layer via BetterGov](https://huggingface.co/datasets/bettergovph/critical-facilities), retrieved by BetterGov on 12 November 2026. The source snapshot SHA-256 is `070ff3d14057099482a20f0a5266da392f7bccd053ddc691de310aea9613a178`. These include older RHU names. They are approximate and have no directions link. The source lists no explicit licence.
- Leave out coordinates when the facility cannot be matched reliably. Balete, Libacao, Malay and Nabas halls, Ibajay PCF 1, Malay Tabon and both New Washington clinics have no pins. Town centres must never substitute for facilities.

## Refresh

Keep IDs stable for shared links. Recheck PDF editions, rows, source links, phone numbers and facility names, including multiline names. For each coordinate check that the point falls within the corresponding polygon in `municipalities-boundaries.json` using longitude first. Review mismatches manually. Update the snapshot date, counts, page references and tests together.

Run `npm test -- --run src/pages/map/facilities.test.ts` and `npx playwright test e2e/map/facilities.spec.ts`. The site reads local data without a geocoding service. To roll back, revert the feature commit together with its data.
