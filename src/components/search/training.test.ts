import { describe, expect, it, vi } from 'vitest';

import { searchSite } from './siteSearch';

// Exercise overlapping numerals even if the registry changes its offerings.
vi.mock('@/data/tesda/providers.json', () => ({
  default: [
    {
      name: 'Adolphus',
      slug: 'adolphus',
      listings: [
        {
          town: 'Numancia',
          address: 'Numancia, Aklan',
          phone: '1234567',
          courses: ['Driving NC II', 'MTP-Driving NC II', 'Driving NC III'],
        },
      ],
    },
  ],
}));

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
