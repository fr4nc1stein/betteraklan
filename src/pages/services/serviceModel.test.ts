import { expect, test } from 'vitest';

import { classificationRank, getServiceEntry } from './serviceModel';

test('groups published variants of Simple without inferring a duration', () => {
  const certificate = getServiceEntry(
    'aklan-2026-p769-issuance-of-certificate-of-appearance-ca'
  );
  const program = getServiceEntry(
    'aklan-2026-p416-support-to-tinagong-dagat-rehabilitation-program'
  );
  expect(certificate?.classification).toBe('SIMPLE');
  expect(program?.classification).toBe('Simple');
  expect(classificationRank(certificate!.classification)).toBe(
    classificationRank(program!.classification)
  );
  expect(classificationRank('Simple')).toBeLessThan(
    classificationRank('Complex')
  );
  expect(classificationRank('Highly Technical')).toBeLessThan(
    classificationRank(null)
  );
});
