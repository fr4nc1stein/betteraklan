import { describe, expect, it } from 'vitest';

import snapshot from '@/data/tesda/snapshot.json';
import municipalities from '@/data/tourism/municipalities.json';

import { filterPrograms, ncLevel, programs, providers } from './training';

describe('TESDA training directory', () => {
  it('accounts for the raw registry rows and rejects unsafe CSV cells', () => {
    expect(snapshot.pages).toBe(Math.ceil(snapshot.raw / 30));
    expect(programs).toHaveLength(
      snapshot.raw - snapshot.excluded - snapshot.duplicates
    );
    expect(new Set(programs.map(p => JSON.stringify(p))).size).toBe(
      programs.length
    );
    expect(new Date(snapshot.checked).toISOString().slice(0, 10)).toBe(
      snapshot.checked
    );
    for (const p of programs) {
      expect(p.phone).toMatch(/^(?:\+63|[0-9(])/);
      for (const field of [p.name, p.course, p.address])
        expect(field).not.toMatch(/^[=+@-]/);
    }
  });

  it('separates NC levels and never infers an NC from a different level', () => {
    expect(ncLevel('Coconut Production Level II')).toBeUndefined();
    expect(ncLevel('MTP-Driving NC II')).toBe('NC II');
    expect(filterPrograms(new URLSearchParams('level=NC+II'))).toEqual(
      programs.filter(p => /\bNC II\b/i.test(p.course))
    );
    expect(
      filterPrograms(new URLSearchParams('q=nc+iii')).every(
        p => p.level === 'NC III'
      )
    ).toBe(true);
  });

  it('keeps each phone and address tied to its listed courses', () => {
    for (const provider of providers) {
      for (const { courses, address, phone } of provider.listings) {
        const matches = programs.filter(
          p =>
            p.slug === provider.slug &&
            p.address === address &&
            p.phone === phone
        );
        expect(matches.map(p => p.course).sort()).toEqual([...courses].sort());
      }
    }
  });

  it('combines provider, municipality, qualification and mobile designation', () => {
    const sample = programs.find(p => p.mobile && p.level === 'NC II')!;
    const filters = new URLSearchParams({
      q: sample.name,
      town: sample.town,
      level: sample.level,
      mobile: '1',
    });
    const result = filterPrograms(filters);
    expect(result).toContain(sample);
    expect(
      result.every(
        p => p.mobile && p.town === sample.town && p.level === sample.level
      )
    ).toBe(true);
    filters.set('q', 'nomatchxyz');
    expect(filterPrograms(filters)).toHaveLength(0);
  });

  it('uses unique provider links and includes only recognized Aklan addresses', () => {
    expect(new Set(providers.map(p => p.slug)).size).toBe(providers.length);
    for (const p of programs) {
      expect(p.address).toMatch(/\baklan\b/i);
      expect(municipalities.some(m => m.name === p.town)).toBe(true);
      expect(p.course.trim()).toBeTruthy();
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });
});
