# Aklan training programs

The [TESDA registry](https://tesda.gov.ph/Tvi/Result?SearchCourse=&SearchIns=&SearchLoc=Aklan) returned 206 rows across seven pages on 5 December 2026. The directory shows 204 distinct listings under 45 provider names in 13 municipalities. It includes 100 exact course titles and 45 listings designated MTP (Mobile Training Program).

- The location search matched Upper Kalaklan in Olongapo, Zambales once. Only addresses containing the whole word Aklan and a recognized municipality qualify.
- Provincial Training Center - Aklan lists Agricultural Crops Production NC I twice with the same address and phone. Display identical public fields once. This counts directory listings and makes no claim about distinct registration numbers.
- Preserve the registry's spelling and phone formatting, including apparent typos. Group by exact provider name, then by municipality, address and phone. Do not merge similarly named schools. Trainer names are omitted.
- A provider's municipality may differ from a mobile training venue. Only an explicit NC label counts as a National Certificate level. The registry does not establish enrollment, fees, scholarship availability or current phone service.

## Refresh

1. Save the HTML of the [Aklan search](https://tesda.gov.ph/Tvi/Result?SearchCourse=&SearchIns=&SearchLoc=Aklan) and each numbered results page in a temporary folder, starting with `1.html`, `2.html` and continuing through the last page. Keep raw files outside Git.
2. From the repository root, run `python3 scripts/import-tesda.py /path/to/pages > /tmp/tesda.json`. Check the exit status before copying output. Inspect every rejected or repeated row printed to stderr. An unrecognized address or incomplete page requires investigation. Compare a second retrieval to guard against pagination drift.
3. Check each provider with its exact name and Aklan as location in TESDA. Compare title, address and phone for every included course. The profile links use these searches because the results provide no stable school identifier.
4. Replace `providers.json`, run Prettier and review the diff. Update the date in the training model, these totals and the test expectations only after reconciling changes. Run `npm test -- --run src/pages/education/tesda` and `npx playwright test e2e/education/tesda.spec.ts` with the app running.
