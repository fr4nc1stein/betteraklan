import { expect, it } from 'vitest';
import { estimate, meterUsage, appliance } from './estimate';

it('prices 150 kWh at the October 2026 table rate and rounds only the total', () => {
  expect(estimate('150', 'custom', '15.0685')).toEqual({
    kwh: 150,
    rate: 15.0685,
    cost: 2260.28,
  });
});

it('keeps household estimates below the table threshold on the customer’s own rate', () => {
  expect(estimate('20.999', 'June 2026')).toHaveProperty('error');
  expect(estimate('21', 'June 2026')).toHaveProperty('cost');
  expect(estimate('10', 'custom', '8.1255')).toMatchObject({ cost: 81.26 });
});

it('does not coerce an empty, negative, excessive or incomplete value to a valid estimate', () => {
  for (const value of [
    '',
    '0',
    '-1',
    '1e3',
    '1,000',
    '1000000',
    '12x',
    '1.00001',
    'Infinity',
  ]) {
    expect(estimate(value, 'custom', '15')).toHaveProperty('error');
    expect(estimate('70', 'custom', value)).toHaveProperty('error');
  }
});

it('subtracts meter readings without floating-point residue and rejects reversed readings', () => {
  expect(meterUsage('1200.123', '1221.124')).toBe('21.001');
  expect(meterUsage('0', '21')).toBe('21');
  for (const previous of ['', '100', '101', '1e1', '-3'])
    expect(meterUsage(previous, '100')).toBeNull();
});

it('estimates a 60 W fan separately and shows the effect of using it two hours less each day', () => {
  expect(appliance('60', '8', '30', '2', 15)).toMatchObject({
    kwh: 14.4,
    cost: 216,
    savings: 54,
  });
  expect(appliance('60', '8', '30', '2', null)).toMatchObject({
    kwh: 14.4,
    cost: null,
    savings: null,
  });
  expect(appliance('1000', '0.5', '1', '0.25', 14)).toMatchObject({
    kwh: 0.5,
    cost: 7,
    savings: 3.5,
  });
  for (const [power, hours, days, less] of [
    ['0', '8', '30', '2'],
    ['60', '25', '30', '1'],
    ['60', '8', '1.5', '1'],
    ['60', '2', '32', '1'],
  ] as const)
    expect(appliance(power, hours, days, less, 15)).toBeNull();
});

it('keeps an appliance cost available when the savings example exceeds daily use', () => {
  expect(appliance('1000', '1', '30', '2', 15)).toMatchObject({
    kwh: 30,
    cost: 450,
    savings: null,
  });
});
