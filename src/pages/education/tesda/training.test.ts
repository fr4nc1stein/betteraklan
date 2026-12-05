import { describe, expect, it } from 'vitest';

import municipalities from '@/data/tourism/municipalities.json';

import { filterPrograms, programs, providers } from './training';

describe('TESDA training directory', () => {
  it('reconciles all seven pages without counting identical listings twice', () => {
    expect(providers).toHaveLength(45);
    expect(programs).toHaveLength(204);
    expect(new Set(programs.map(p => p.course)).size).toBe(100);
    expect(new Set(programs.map(p => p.town)).size).toBe(13);
    expect(new Set(programs.map(p => JSON.stringify(p))).size).toBe(
      programs.length
    );
    expect(programs.filter(p => p.mobile)).toHaveLength(45);
    for (const p of programs) {
      for (const field of [p.name, p.course, p.address, p.phone])
        expect(field).not.toMatch(/^[=+@-]/);
    }
  });

  it('separates NC levels and never infers an NC from a different level', () => {
    expect(filterPrograms(new URLSearchParams('level=NC+II'))).toHaveLength(
      116
    );
    expect(
      filterPrograms(new URLSearchParams('q=nc+iii')).every(
        p => p.level === 'NC III'
      )
    ).toBe(true);
    expect(
      filterPrograms(
        new URLSearchParams('q=coconut+production+balete&level=Other')
      )
    ).toHaveLength(1);
  });

  it('keeps address and phone variants with their published courses', () => {
    const college = programs.filter(
      p => p.name === 'Aklan Catholic College, Inc.'
    );
    expect(college.find(p => p.course === 'Cookery NC II')?.phone).toBe(
      '(036)268-4152/268-4010'
    );
    expect(college.find(p => p.course === 'Bookkeeping NC III')?.phone).toBe(
      '268-4152/268-9171'
    );
  });

  it('combines keywords, municipality, qualification and mobile designation', () => {
    const result = filterPrograms(
      new URLSearchParams(
        'q=adolphus+driving&town=Numancia&level=NC+II&mobile=1'
      )
    );
    expect(result.map(row => row.course)).toEqual(['MTP-Driving NC II']);
    expect(
      filterPrograms(new URLSearchParams('q=adolphus&town=Kalibo'))
    ).toHaveLength(0);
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
