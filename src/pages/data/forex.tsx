import { ComponentType, FC, useEffect, useState } from 'react';

import * as LucideIcons from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { PageHead, Skeleton } from '@/components/site';

import { fetchForexData, getCurrencyIconName } from '../../lib/forex';
import { ForexRate } from '../../types';
import { getCurrencyFlag } from '../../data/currencyFlags';

const ForexPage: FC = () => {
  const [forexRates, setForexRates] = useState<ForexRate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'1W' | '1M' | '3M' | '6M' | '1Y'>(
    '1M'
  );
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [phpAmount, setPhpAmount] = useState<string>('1000');

  // Function to get currency icon
  const getCurrencyIcon = (code: string, size = 'h-6 w-6') => {
    const iconName = getCurrencyIconName(code);
    if (!iconName) return null;

    const Icon = (
      LucideIcons as unknown as Record<
        string,
        ComponentType<{ className?: string }>
      >
    )[iconName];
    return Icon ? <Icon className={size} /> : null;
  };

  // Fetch forex data
  useEffect(() => {
    const getForexData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Get all available forex data
        const data = await fetchForexData();
        setForexRates(data);

        // Set USD as selected by default
        if (data.length > 0 && !selectedCurrency) {
          setSelectedCurrency('USD');
        }
      } catch (error) {
        console.error('Error fetching forex data:', error);
        setError(
          error instanceof Error ? error.message : 'Failed to fetch forex data'
        );
      } finally {
        setIsLoading(false);
      }
    };

    getForexData();
  }, [selectedCurrency]);

  // Get selected currency data
  const selectedCurrencyData = forexRates.find(
    rate => rate.code === selectedCurrency
  );

  // Generate historical data based on current rate (mock data)
  const generateHistoricalData = (currentRate: number, timeframe: string) => {
    const data = [];
    let days = 30; // default to 1 month

    switch (timeframe) {
      case '1W':
        days = 7;
        break;
      case '1M':
        days = 30;
        break;
      case '3M':
        days = 90;
        break;
      case '6M':
        days = 180;
        break;
      case '1Y':
        days = 365;
        break;
      default:
        days = 30;
    }

    const today = new Date();
    const volatility = 0.02; // 2% volatility

    for (let i = days; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      // Generate a random walk around the current rate
      const randomFactor = 1 + (Math.random() * volatility * 2 - volatility);
      const historicalRate = currentRate * randomFactor;

      data.push({
        date: date.toISOString().split('T')[0],
        rate: parseFloat(historicalRate.toFixed(4)),
      });
    }

    return data;
  };

  // Format currency name
  const formatCurrencyName = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Filter currencies based on search term
  const filteredForexRates = forexRates.filter(
    rate =>
      rate.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rate.currency.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Generate historical data for the selected currency
  const historicalData = selectedCurrencyData
    ? generateHistoricalData(selectedCurrencyData.rate, timeframe)
    : [];

  return (
    <main className='grow bg-white'>
      <PageHead
        breadcrumbs={[{ label: 'Data' }, { label: 'Exchange rates' }]}
        title='Exchange rates'
        description='Official Bangko Sentral ng Pilipinas reference rates for the Philippine Peso.'
      />
      <div className='ba-container pb-16'>
        {isLoading ? (
          <div
            className='grid grid-cols-1 gap-8 lg:grid-cols-4'
            aria-busy='true'
          >
            <span className='sr-only' role='status'>
              Loading exchange rates…
            </span>
            <div className='flex flex-col gap-3 rounded-2xl border border-ba-line p-6'>
              <Skeleton className='mb-2 h-6 w-28' />
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className='flex items-center gap-3 py-1.5'>
                  <Skeleton className='size-7 rounded-full' />
                  <Skeleton className='h-4 flex-1' />
                  <Skeleton className='h-4 w-14' />
                </span>
              ))}
            </div>
            <div className='flex flex-col gap-6 rounded-2xl border border-ba-line p-6 lg:col-span-3'>
              <span className='flex flex-col gap-3'>
                <Skeleton className='h-5 w-40' />
                <Skeleton className='h-11 w-56 rounded-lg' />
              </span>
              <span className='flex gap-2'>
                {[56, 56, 64, 56].map((w, i) => (
                  <Skeleton
                    key={i}
                    className='h-8 rounded-full'
                    style={{ width: w }}
                  />
                ))}
              </span>
              <Skeleton className='h-72 rounded-xl' />
            </div>
          </div>
        ) : error || forexRates.length === 0 ? (
          <div className='rounded-2xl bg-ba-surface p-8 text-center'>
            <p className='font-extrabold text-ba-ink'>
              Exchange rates aren&apos;t available right now
            </p>
            <p className='mt-1 text-ba-muted'>
              Please check back in a little while.
            </p>
          </div>
        ) : (
          <div className='grid grid-cols-1 gap-8 lg:grid-cols-4'>
            {/* Currency Selection Panel */}
            <div className='overflow-hidden rounded-2xl border border-ba-line bg-white'>
              <div className='border-ba-line bg-white sticky top-0 z-10 border-b p-6 pb-4'>
                {!isSearchOpen ? (
                  <div className='flex items-center justify-between'>
                    <h2 className='text-xl font-extrabold text-ba-ink'>
                      Currencies
                    </h2>
                    <button
                      onClick={() => setIsSearchOpen(true)}
                      className='text-ba-faint hover:bg-ba-surface hover:text-ba-ink rounded-xl p-2 transition-colors'
                    >
                      <LucideIcons.Search className='h-5 w-5' />
                    </button>
                  </div>
                ) : (
                  <div className='relative'>
                    <div className='pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3'>
                      <LucideIcons.Search className='text-ba-faint h-5 w-5' />
                    </div>
                    <input
                      type='text'
                      placeholder='Search currencies...'
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      onBlur={() => {
                        if (!searchTerm) {
                          setIsSearchOpen(false);
                        }
                      }}
                      autoFocus
                      className='focus:ring-ba-blue focus:border-ba-blue border-ba-line bg-white block w-full rounded-xl border py-2 pr-10 pl-10 leading-5 placeholder-gray-500 focus:placeholder-gray-400 focus:ring-1 focus:outline-none sm:text-sm'
                    />
                    <div className='absolute inset-y-0 right-0 flex items-center pr-3'>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setIsSearchOpen(false);
                        }}
                        className='hover:text-ba-ink text-ba-faint'
                      >
                        <LucideIcons.X className='h-4 w-4' />
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <div className='scrollbar-thin h-[520px] overflow-y-auto px-6 pb-6'>
                {filteredForexRates.length > 0 ? (
                  <div className='space-y-2 pt-2'>
                    {filteredForexRates.map(rate => (
                      <button
                        key={rate.code}
                        onClick={() => setSelectedCurrency(rate.code)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left transition-all ${
                          selectedCurrency === rate.code
                            ? 'bg-ba-blue-weak text-ba-blue'
                            : 'hover:bg-ba-surface'
                        }`}
                      >
                        <div className='flex items-center gap-3'>
                          <span className='text-2xl'>
                            {getCurrencyFlag(rate.code)}
                          </span>
                          <div>
                            <div className='font-medium'>{rate.code}</div>
                            <div className='text-ba-body text-xs'>
                              {formatCurrencyName(rate.currency)}
                            </div>
                          </div>
                        </div>
                        <span className='font-semibold'>
                          {rate.rate ? `₱${rate.rate.toFixed(2)}` : 'No Data'}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className='flex h-full flex-col items-center justify-center pt-8 text-center'>
                    <LucideIcons.SearchX className='text-ba-faint mb-4 h-12 w-12' />
                    <h3 className='text-ba-body mb-2 text-lg font-medium'>
                      No currencies found
                    </h3>
                    <p className='text-ba-faint mb-4 text-sm'>
                      {searchTerm
                        ? `No currencies match "${searchTerm}"`
                        : 'No currencies available'}
                    </p>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className='text-sm font-semibold text-ba-blue hover:underline'
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Currency Details and Chart */}
            {selectedCurrencyData && (
              <div className='lg:col-span-3'>
                <div className='mb-8 rounded-2xl border border-ba-line bg-white p-6'>
                  <div className='mb-6 flex flex-col items-start justify-between md:flex-row md:items-center'>
                    <div className='mb-4 flex items-center md:mb-0'>
                      <div className='bg-ba-blue-weak mr-4 rounded-full p-3'>
                        {getCurrencyIcon(
                          selectedCurrencyData.code,
                          'h-8 w-8 text-ba-blue'
                        )}
                      </div>
                      <div>
                        <h2 className='text-2xl font-extrabold text-ba-ink'>
                          {selectedCurrencyData.code}
                        </h2>
                        <p className='text-ba-body'>
                          {formatCurrencyName(selectedCurrencyData.currency)}
                        </p>
                      </div>
                    </div>
                    <div className='rounded-xl bg-ba-surface p-4'>
                      <div className='text-ba-body mb-1 text-sm'>
                        Current Rate
                      </div>
                      <div className='text-3xl font-extrabold text-ba-ink'>
                        {selectedCurrencyData.rate
                          ? `₱${selectedCurrencyData.rate.toFixed(4)}`
                          : 'Data Unavailable'}
                      </div>
                      <div className='text-ba-body text-xs'>
                        Philippine Peso
                      </div>
                    </div>
                  </div>

                  {/* Timeframe Selection */}
                  <div className='mb-4 flex space-x-2'>
                    {(['1W', '1M', '3M', '6M', '1Y'] as const).map(period => (
                      <button
                        key={period}
                        onClick={() => setTimeframe(period)}
                        className={`rounded-xl px-3 py-1 text-sm ${
                          timeframe === period
                            ? 'bg-ba-blue text-white'
                            : 'hover:bg-ba-line bg-ba-surface text-ba-body'
                        }`}
                      >
                        {period}
                      </button>
                    ))}
                  </div>

                  {/* Chart */}
                  <div className='hidden h-80'>
                    <ResponsiveContainer width='100%' height='100%'>
                      <LineChart
                        data={historicalData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                        <XAxis
                          dataKey='date'
                          tick={{ fontSize: 12 }}
                          tickFormatter={value => {
                            const date = new Date(value);
                            return date.toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            });
                          }}
                        />
                        <YAxis
                          domain={['auto', 'auto']}
                          tick={{ fontSize: 12 }}
                          tickFormatter={value => `₱${value.toFixed(2)}`}
                        />
                        <Tooltip
                          formatter={(value: number) => [
                            `₱${value.toFixed(4)}`,
                            'Rate',
                          ]}
                          labelFormatter={label => {
                            const date = new Date(label);
                            return date.toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            });
                          }}
                        />
                        <Legend />
                        <Line
                          type='monotone'
                          dataKey='rate'
                          name={`PHP to ${selectedCurrencyData.code} Rate`}
                          stroke='#4f46e5'
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Conversion Calculator */}
                <div className='rounded-2xl border border-ba-line bg-white p-6'>
                  <h3 className='mb-4 text-xl font-extrabold text-ba-ink'>
                    Currency Converter
                  </h3>
                  <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    <div>
                      <label className='text-ba-body mb-2 block text-sm font-medium'>
                        Philippine Peso (PHP)
                      </label>
                      <div className='relative rounded-xl shadow-xs'>
                        <div className='pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3'>
                          <span className='text-ba-body sm:text-sm'>₱</span>
                        </div>
                        <input
                          type='number'
                          className='focus:ring-ba-blue focus:border-ba-blue border-ba-line block w-full rounded-xl py-3 pr-12 pl-7 sm:text-sm'
                          placeholder='0.00'
                          value={phpAmount}
                          onChange={e => setPhpAmount(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className='text-ba-body mb-2 block text-sm font-medium'>
                        {selectedCurrencyData.code} (
                        {formatCurrencyName(selectedCurrencyData.currency)})
                      </label>
                      <div className='relative rounded-xl shadow-xs'>
                        <div className='pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3'>
                          <span className='text-ba-body sm:text-sm'>
                            {selectedCurrencyData.code === 'USD'
                              ? '$'
                              : selectedCurrencyData.code === 'EUR'
                                ? '€'
                                : selectedCurrencyData.code === 'GBP'
                                  ? '£'
                                  : selectedCurrencyData.code === 'JPY'
                                    ? '¥'
                                    : ''}
                          </span>
                        </div>
                        <input
                          type='text'
                          className='focus:ring-ba-blue focus:border-ba-blue border-ba-line bg-ba-surface block w-full rounded-xl py-3 pr-12 pl-7 sm:text-sm'
                          readOnly
                          value={
                            selectedCurrencyData.rate && phpAmount
                              ? (
                                  parseFloat(phpAmount) /
                                  selectedCurrencyData.rate
                                ).toFixed(2)
                              : 'Data Unavailable'
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <p className='text-ba-body mt-4 text-sm'>
                    Exchange rates are provided by Bangko Sentral ng Pilipinas
                    (BSP). Last updated:{' '}
                    {new Date().toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Forex Information Section */}
        <div className='mt-12 rounded-2xl border border-ba-line bg-white p-6'>
          <h2 className='mb-4 text-2xl font-extrabold text-ba-ink'>
            About Foreign Exchange Rates
          </h2>
          <p className='text-ba-body mb-4'>
            The foreign exchange rates displayed on this page are sourced from
            the Bangko Sentral ng Pilipinas (BSP), the central bank of the
            Philippines. These rates represent the official reference rates for
            the Philippine Peso against major world currencies.
          </p>
          <div className='mt-6 grid grid-cols-1 gap-6 md:grid-cols-2'>
            <div className='border-l-4 border-ba-blue-line pl-4'>
              <h3 className='mb-2 text-lg font-extrabold text-ba-ink'>
                Understanding Exchange Rates
              </h3>
              <p className='text-ba-body'>
                Exchange rates indicate how much of one currency can be
                exchanged for another. The rates shown here represent the amount
                of Philippine Pesos (PHP) needed to purchase one unit of the
                foreign currency.
              </p>
            </div>
            <div className='border-l-4 border-ba-blue-line pl-4'>
              <h3 className='mb-2 text-lg font-extrabold text-ba-ink'>
                Official BSP Rates
              </h3>
              <p className='text-ba-body'>
                For official foreign exchange reference rates and more detailed
                information, please visit the{' '}
                <a
                  href='https://www.bsp.gov.ph/SitePages/Statistics/ExchangeRate.aspx'
                  className='text-ba-blue hover:underline'
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  Bangko Sentral ng Pilipinas website
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ForexPage;
