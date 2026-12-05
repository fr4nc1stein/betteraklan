import { describe, expect, it } from 'vitest';

import { searchSite } from './siteSearch';

describe('site-wide TESDA search', () => {
  it('requires the requested NC level even when Roman numerals overlap', () => {
    expect(searchSite('Adolphus Driving NC I').hits.training).toHaveLength(0);
    expect(
      searchSite('Adolphus Driving NC II')
        .hits.training.map(hit => hit.item.title)
        .sort()
    ).toEqual(['Driving NC II', 'MTP-Driving NC II']);
  });
});
