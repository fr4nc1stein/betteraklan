# Aklan training programs

The [TESDA registry](https://tesda.gov.ph/Tvi/Result?SearchCourse=&SearchIns=&SearchLoc=Aklan) returned 206 rows across seven pages on 5 December 2026. That first snapshot contained 204 distinct listings under 45 provider names in 13 municipalities. It included 100 exact course titles and 45 listings designated MTP (Mobile Training Program).

- The location search matched Upper Kalaklan in Olongapo, Zambales once. Only addresses containing the whole word Aklan and a recognized municipality qualify.
- Provincial Training Center - Aklan lists Agricultural Crops Production NC I twice with the same address and phone. Display identical public fields once. This counts directory listings and makes no claim about distinct registration numbers.
- Preserve the registry's spelling and phone formatting, including apparent typos. Group by exact provider name, then by municipality, address and phone. Do not merge similarly named schools. Trainer names are omitted.
- A provider's municipality may differ from a mobile training venue. Only an explicit NC label counts as a National Certificate level. The registry does not establish enrollment, fees, scholarship availability or current phone service.

## Daily review workflow

After the workflow reaches the upstream default branch, [Refresh TESDA training listings](../../../.github/workflows/refresh-tesda.yml) is scheduled for 06:00 Asia/Manila (22:00 UTC the previous day). GitHub may delay scheduled jobs. Maintainers can also run it manually on that branch. Forks skip the update job.

The workflow uses the built-in GitHub token with repository contents and pull request write permissions. The upstream repository or organization must [allow GitHub Actions to create pull requests](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#preventing-github-actions-from-creating-or-approving-pull-requests). The workflow never approves, merges or deploys. It runs its own focused tests since token-created PRs may not trigger other CI.

Each run reads every Aklan page twice and checks page numbers, result counts, location, required fields and duplicate rows. A changed provider still present in the directory must match a separate TESDA school search. A failed fetch, inconsistent results, a slug collision or a drop of more than 10% stops the run for investigation. Check the Actions log and rerun after resolving the cause. A genuinely large change needs manual reconciliation.

The [PR action](https://github.com/peter-evans/create-pull-request/tree/v8.1.3) maintains one proposal on the reserved `automation/tesda` branch. It can close an obsolete proposal when the registry reverts. Only the two JSON files belong on this branch. Review the diff for missing courses, provider renames and contact changes before merging. A school that disappears entirely requires manual verification. A missing result does not establish closure.

The finder and CSV show the verification date of the published snapshot. Unchanged runs leave that date alone. Check the Actions summary for the latest poll. A new date and listings reach residents after merge and deployment. To roll back, revert the data PR, including both JSON files.

## Local checks

Run from a clean checkout with Python 3.9+, curl and the portal dependencies installed.

```sh
python3 -B -m unittest discover -s scripts -p test_refresh_tesda.py
python3 -B scripts/refresh_tesda.py
npx prettier --write src/data/tesda/providers.json src/data/tesda/snapshot.json
npm test -- --run src/pages/education/tesda src/components/search/training.test.ts
git diff -- src/data/tesda
```

For an offline comparison, save all numbered results as `1.html`, `2.html` and so on outside Git. Run `python3 -B scripts/import-tesda.py /path/to/pages > /tmp/tesda.json` and inspect the reported totals. Raw HTML can include trainer names and must stay out of the repository.
