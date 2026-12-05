import { FC, useEffect, useState } from 'react';

import * as LucideIcons from 'lucide-react';

import { PageHead, Skeleton } from '@/components/site';

import { fetchWeatherData } from '../../lib/weather';
import { WeatherData } from '../../types';

const WeatherPage: FC = () => {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  // Function to get weather icon component
  const getWeatherIcon = (iconName: string, size = 'h-8 w-8') => {
    const Icon = LucideIcons[iconName as keyof typeof LucideIcons] as
      | LucideIcons.LucideIcon
      | undefined;
    return Icon ? <Icon className={size} /> : null;
  };

  // Fetch weather data
  useEffect(() => {
    const getWeatherData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await fetchWeatherData();
        setWeatherData(data);

        // Set first city as selected by default
        if (data.length > 0 && !selectedCity) {
          setSelectedCity(data[0].location);
        }
      } catch (error) {
        console.error('Error fetching weather data:', error);
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to fetch weather data'
        );
      } finally {
        setIsLoading(false);
      }
    };

    getWeatherData();
  }, [selectedCity]);

  // Get selected city data
  const selectedCityData = weatherData.find(
    city => city.location === selectedCity
  );

  // Get weather condition description
  const getWeatherDescription = (condition: string) => {
    // Capitalize first letter of each word
    return condition
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Get background class based on weather condition
  const getWeatherBackground = (condition: string) => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('clear'))
      return 'bg-linear-to-br from-blue-400 to-blue-600';
    if (lowerCondition.includes('cloud'))
      return 'bg-linear-to-br from-gray-300 to-gray-500 text-black';
    if (lowerCondition.includes('rain') || lowerCondition.includes('drizzle'))
      return 'bg-linear-to-br from-blue-600 to-blue-800';
    if (lowerCondition.includes('thunder'))
      return 'bg-linear-to-br from-gray-700 to-gray-900 text-black';
    if (lowerCondition.includes('snow'))
      return 'bg-linear-to-br from-blue-100 to-blue-300';
    if (lowerCondition.includes('mist') || lowerCondition.includes('fog'))
      return 'bg-linear-to-br from-gray-400 to-gray-600';
    return 'bg-linear-to-br from-blue-500 to-blue-700';
  };

  return (
    <main className='grow bg-white'>
      <PageHead
        breadcrumbs={[{ label: 'Data' }, { label: 'Weather' }]}
        title='Weather'
        description='Current weather and forecast for Kalibo and the towns of Aklan.'
      />
      <div className='ba-container pb-16'>
        {isLoading ? (
          <div
            className='grid grid-cols-1 gap-8 lg:grid-cols-3'
            aria-busy='true'
          >
            <span className='sr-only' role='status'>
              Loading the weather…
            </span>
            <div className='flex flex-col gap-3 rounded-2xl border border-ba-line p-6'>
              <Skeleton className='mb-2 h-6 w-24' />
              {Array.from({ length: 4 }, (_, i) => (
                <span key={i} className='flex items-center gap-3 px-1 py-2'>
                  <Skeleton className='size-6 rounded-full' />
                  <Skeleton className='h-4 flex-1' />
                  <Skeleton className='h-4 w-10' />
                </span>
              ))}
            </div>
            <div className='flex flex-col gap-6 rounded-2xl border border-ba-line p-6 lg:col-span-2'>
              <span className='flex items-center gap-5'>
                <Skeleton className='size-16 rounded-2xl' />
                <span className='flex flex-col gap-3'>
                  <Skeleton className='h-10 w-32 rounded-lg' />
                  <Skeleton className='h-4 w-44' />
                </span>
              </span>
              <span className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className='h-20 rounded-xl' />
                ))}
              </span>
              <Skeleton className='h-40 rounded-xl' />
            </div>
          </div>
        ) : error || weatherData.length === 0 ? (
          <div className='rounded-2xl bg-ba-surface p-8 text-center'>
            <p className='font-extrabold text-ba-ink'>
              Weather data isn&apos;t available right now
            </p>
            <p className='mt-1 text-ba-muted'>
              Please check back in a little while.
            </p>
          </div>
        ) : (
          <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
            {/* City Selection Panel */}
            <div className='rounded-2xl border border-ba-line bg-white p-6'>
              <h2 className='mb-4 text-xl font-extrabold text-ba-ink'>
                Cities
              </h2>
              <div className='space-y-2'>
                {weatherData.map(city => (
                  <button
                    key={city.location}
                    onClick={() => setSelectedCity(city.location)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition-all ${
                      selectedCity === city.location
                        ? 'bg-ba-blue-weak text-ba-blue'
                        : 'hover:bg-ba-surface'
                    }`}
                  >
                    <div className='flex items-center'>
                      <span className='mr-3'>
                        {getWeatherIcon(city.icon, 'h-6 w-6')}
                      </span>
                      <span className='font-medium uppercase'>
                        {city.location}
                      </span>
                    </div>
                    <span className='text-lg font-semibold'>
                      {city.temperature}°C
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Current Weather Display */}
            {selectedCityData && (
              <div className='lg:col-span-2'>
                <div
                  className={`rounded-2xl p-8 ${getWeatherBackground(
                    selectedCityData.condition
                  )}`}
                >
                  <div className='mb-8 flex flex-col items-center justify-between md:flex-row'>
                    <div>
                      <h2 className='mb-1 text-3xl font-bold uppercase'>
                        {selectedCityData.location}
                      </h2>
                      <p className='text-xl opacity-90'>
                        {getWeatherDescription(selectedCityData.condition)}
                      </p>
                    </div>
                    <div className='mt-4 flex items-center md:mt-0'>
                      {getWeatherIcon(selectedCityData.icon, 'h-16 w-16')}
                      <span className='ml-4 text-6xl font-bold'>
                        {selectedCityData.temperature}°C
                      </span>
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4 text-center md:grid-cols-4'>
                    <div className='bg-white/20 rounded-xl p-4 backdrop-blur-xs'>
                      <div className='text-ba-ink/80 mb-1'>Humidity</div>
                      <div className='text-xl font-semibold'>
                        {selectedCityData.humidity}%
                      </div>
                    </div>
                    <div className='bg-white/20 rounded-xl p-4 backdrop-blur-xs'>
                      <div className='text-ba-ink/80 mb-1'>Wind</div>
                      <div className='text-xl font-semibold'>
                        {Math.round(selectedCityData.windSpeed * 3.6)} km/h
                      </div>
                    </div>
                    <div className='bg-white/20 rounded-xl p-4 backdrop-blur-xs'>
                      <div className='text-ba-ink/80 mb-1'>Pressure</div>
                      <div className='text-xl font-semibold'>
                        {selectedCityData.pressure} hPa
                      </div>
                    </div>
                    <div className='bg-white/20 rounded-xl p-4 backdrop-blur-xs'>
                      <div className='text-ba-ink/80 mb-1'>Visibility</div>
                      <div className='text-xl font-semibold'>
                        {selectedCityData.visibility} km
                      </div>
                    </div>
                  </div>
                </div>

                {/* Weather Forecast */}
                <div className='border border-ba-line mt-8 hidden rounded-2xl p-6'>
                  <h3 className='mb-4 text-xl font-extrabold text-ba-ink'>
                    5-Day Forecast
                  </h3>
                  <div className='grid grid-cols-1 gap-4 sm:grid-cols-5'>
                    {[...Array(5)].map((_, index) => {
                      const date = new Date();
                      date.setDate(date.getDate() + index);
                      const dayName = date.toLocaleDateString('en-US', {
                        weekday: 'short',
                      });
                      const dayNum = date.getDate();

                      // Generate some mock forecast data
                      const mockTemp = Math.round(
                        selectedCityData.temperature + (Math.random() * 6 - 3)
                      );
                      const mockIcon =
                        index % 2 === 0 ? selectedCityData.icon : 'Cloud';

                      return (
                        <div
                          key={index}
                          className='bg-ba-surface rounded-lg p-4 text-center'
                        >
                          <p className='text-ba-body font-medium'>{dayName}</p>
                          <p className='text-ba-body mb-2 text-sm'>{dayNum}</p>
                          <div className='my-2 flex justify-center'>
                            {getWeatherIcon(mockIcon, 'h-8 w-8 text-ba-body')}
                          </div>
                          <p className='text-ba-body text-lg font-semibold'>
                            {mockTemp}°C
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Weather Information Section */}
        <div className='border border-ba-line mt-12 rounded-2xl p-6'>
          <h2 className='mb-4 text-2xl font-extrabold text-ba-ink'>
            About Weather Data
          </h2>
          <p className='text-ba-body mb-4'>
            The weather data displayed on this page is sourced from the
            Philippine Atmospheric, Geophysical and Astronomical Services
            Administration (PAGASA) and other reliable weather services. The
            information is updated regularly to provide you with the most
            accurate and current weather conditions across major Philippine
            cities.
          </p>
          <div className='mt-6 grid grid-cols-1 gap-6 md:grid-cols-2'>
            <div className='border-l-4 border-ba-blue-line pl-4'>
              <h3 className='mb-2 text-lg font-extrabold text-ba-ink'>
                Understanding the Data
              </h3>
              <p className='text-ba-body'>
                Temperature is displayed in Celsius (°C). Weather conditions are
                categorized based on current atmospheric observations. The
                forecast provides a 5-day outlook to help you plan ahead.
              </p>
            </div>
            <div className='border-l-4 border-ba-blue-line pl-4'>
              <h3 className='mb-2 text-lg font-extrabold text-ba-ink'>
                Weather Advisories
              </h3>
              <p className='text-ba-body'>
                For official weather advisories, warnings, and detailed
                forecasts, please visit the{' '}
                <a
                  href='https://bagong.pagasa.dost.gov.ph/'
                  className='text-ba-blue hover:underline'
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  PAGASA official website
                </a>{' '}
                or follow their social media channels for real-time updates.
              </p>
            </div>
          </div>
          <p className='text-ba-body mt-4 text-right text-sm'>
            Weather data provided by{' '}
            <a
              href='https://openweathermap.org/'
              className='hover:text-ba-body text-ba-body underline'
              target='_blank'
              rel='noopener noreferrer'
            >
              OpenWeather
            </a>
          </p>
        </div>
      </div>
    </main>
  );
};

export default WeatherPage;
