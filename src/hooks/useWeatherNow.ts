import { useEffect, useState } from 'react';

import { config } from '@/lib/lguConfig';
import { fetchWeatherForCity } from '@/lib/weather';
import type { WeatherData } from '@/types';

/**
 * Current weather for one city (defaults to the LGU's configured city,
 * Kalibo). Returns `undefined` while loading (show a skeleton) and `null`
 * if the weather API is unavailable (show a quiet fallback, never a 0).
 */
export function useWeatherNow(
  city: string = config.location.weather.defaultCity
): WeatherData | null | undefined {
  const [weather, setWeather] = useState<WeatherData | null | undefined>(
    undefined
  );

  useEffect(() => {
    let cancelled = false;
    fetchWeatherForCity(city)
      .then(data => {
        if (!cancelled) setWeather(data);
      })
      .catch(() => {
        if (!cancelled) setWeather(null);
      });
    return () => {
      cancelled = true;
    };
  }, [city]);

  return weather;
}

/** "light rain" -> "Light rain" */
export const sentenceCase = (s: string) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
