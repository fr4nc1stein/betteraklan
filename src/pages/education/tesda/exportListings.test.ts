import { expect, it, vi } from 'vitest';

import { downloadCsv } from '@/components/data-display/dataFormat';

import { exportListings } from './exportListings';
import { programs } from './training';

vi.mock('@/components/data-display/dataFormat', () => ({
  downloadCsv: vi.fn(),
}));

it('exports an international phone as spreadsheet text without changing the directory', () => {
  const row = { ...programs[0], phone: '+63 917 123 4567' };
  exportListings([row]);
  expect(vi.mocked(downloadCsv).mock.calls[0][1][1][4]).toBe(
    "'+63 917 123 4567"
  );
  expect(row.phone).toBe('+63 917 123 4567');
});
