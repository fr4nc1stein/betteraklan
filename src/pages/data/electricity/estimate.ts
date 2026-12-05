// AKELCO Power Rates, residential “21 KWH UP” column, checked 6 Dec 2026.
// Use the monthly rows, not the conflicting September headline.
export const rates = {
  January: 14.8495,
  February: 12.6455,
  March: 12.9426,
  April: 12.0974,
  May: 11.5099,
  June: 12.1061,
  July: 13.3448,
  August: 15.1481,
  September: 15.1081,
  October: 15.0685,
};

export type RateChoice = keyof typeof rates | 'custom';

function decimal(text: string, places = 3) {
  const value = text.trim();
  if (
    !/^\d+(\.\d+)?$/.test(value) ||
    (value.split('.')[1]?.length ?? 0) > places
  )
    return NaN;
  return Number(value);
}

export function selectedRate(choice: RateChoice, custom: string) {
  const rate = choice === 'custom' ? decimal(custom, 4) : rates[choice];
  return rate > 0 && rate < 100 ? rate : null;
}

export function estimate(usage: string, choice: RateChoice, custom = '') {
  const kwh = decimal(usage);
  if (!(kwh > 0 && kwh < 1000000))
    return {
      error:
        'Enter positive kWh below 1,000,000 with up to three decimal places.',
    };
  if (kwh < 21 && choice !== 'custom')
    return {
      error:
        'Below 21 kWh, choose “My bill rate” and enter the rate on your bill.',
    };
  const rate = selectedRate(choice, custom);
  if (!rate)
    return {
      error: 'Enter a positive rate below ₱100 with up to four decimal places.',
    };
  // Multiply thousandths of a kWh by ten-thousandths of a peso before rounding to centavos.
  const cost =
    Math.round((Math.round(kwh * 1000) * Math.round(rate * 10000)) / 100000) /
    100;
  return { kwh, rate, cost };
}

export function meterUsage(previous: string, current: string) {
  const start = decimal(previous);
  const end = decimal(current);
  if (!(end > start && end < 1e9)) return null;
  return String((Math.round(end * 1000) - Math.round(start * 1000)) / 1000);
}

export function appliance(
  watts: string,
  hours: string,
  days: string,
  reduction: string,
  rate: number | null
) {
  const power = decimal(watts);
  const daily = decimal(hours);
  const count = decimal(days);
  const less = decimal(reduction);
  if (
    !(
      power > 0 &&
      power <= 100000 &&
      daily > 0 &&
      daily <= 24 &&
      Number.isInteger(count) &&
      count >= 1 &&
      count <= 31 &&
      less >= 0 &&
      less <= daily
    )
  )
    return null;
  const kwh = (power * daily * count) / 1000;
  return {
    kwh,
    cost: rate === null ? null : kwh * rate,
    savings: rate === null ? null : (power * less * count * rate) / 1000,
  };
}
