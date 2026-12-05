# Aklan barangay data

The explorer at `/statistics/barangays` uses a static snapshot. The ten-digit Philippine Standard Geographic Code (PSGC) identifies each profile and map feature. Import the CSV's PSGC column as text to preserve its leading zero.

## Census sources and refresh

1. Start with the [PSA PSGC publication](https://psa.gov.ph/classification/psgc) for Q3 2026. This snapshot uses the [pinned CSV transcription](https://github.com/faeldon/philippines-psgc-shapefiles/blob/be65ee15b10bba45e310f6edeec1bd45afcb33b6/data/psgc/2026-3q/psgc.csv). Select Bgy rows starting with 06004. Join Mun rows by the first seven digits. Use the current name, 2024 count and U/R classification. Check every code, name and 2024 count against the 17 tables linked from [PSA Aklan](https://psa.gov.ph/classification/psgc/citimuni/0600400000). Eight earlier town-table classifications differ from the updated quarter. The explorer uses the quarter consistently across all profiles.
2. Join the 2015 and 2020 columns of the [Q4 2023 PSGC transcription](https://github.com/faeldon/philippines-psgc-shapefiles/blob/be65ee15b10bba45e310f6edeec1bd45afcb33b6/data/psgc/2023-4q/psgc.csv) by full code. Check the name as well.
3. Use Aklan on pages 1–11 of the [2010 Western Visayas census](https://psa.gov.ph/system/files/phcd/2022-12/Western%2520Visayas.pdf). Match within each municipality, ignoring case, spacing and punctuation. Expand Sta. to Santa and reconcile Laguinbanua with Laguinbanwa in Ibajay. Stop on missing, repeated or unconsumed records.
4. Save rows in code order in [barangays.json](barangays.json). Check every town and year against [population.json](population.json). Its legacy barangays array contains municipalities. Province totals are 535,725 in 2010, 574,823 in 2015, 615,475 in 2020 and 634,422 in 2024. There are 24 urban and 303 rural barangays in 17 municipalities.

Rank is one plus the number of barangays in the same municipality with a higher 2024 population. Ties share a rank. Filters do not change ranks. Growth is the percentage change since 2020. Each chart interval compares consecutive censuses without annualizing.

## Boundaries

Download [James Faeldon's v1.1.1 high-resolution GeoJSON archive](https://github.com/faeldon/philippines-json-maps/releases/download/v1.1.1/geojson-hires.zip) and check its [release checksums](https://github.com/faeldon/philippines-json-maps/releases/tag/v1.1.1). Combine the 17 files matching `geojson/municities/hires/bgysubmuns-municity-6004*.json`. Zero-pad adm4_psgc to ten digits and verify adm4_en against the census name. Keep only code in properties. Round WGS84 coordinates to six decimal places, check each geometry is valid with positive area and save the collection in [geo/barangays.json](../geo/barangays.json).

The [simplified maps](https://github.com/faeldon/philippines-json-maps/tree/v1.1.1#sources-and-license) retain their [MIT notice](../../../public/licenses/aklan-barangays.txt). Underlying boundaries are from NAMRIA and PSA via [OCHA COD-AB](https://data.humdata.org/dataset/cod-ab-phl) under [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Edges simplified separately can overlap or leave gaps. Use them for visual reference only. Membership comes from the PSGC. The browser loads the shapes locally and fetches background tiles from OpenStreetMap.

## Verify a refresh

Run `npm test -- --run src/pages/statistics/barangays/barangays.test.ts` and `npx playwright test e2e/statistics/barangays.spec.ts`. Review changes in codes, classifications, source dates and totals before updating the expectations. Revert the census and geometry together if a join fails.
