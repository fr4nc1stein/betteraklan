import { FC, ReactNode, useEffect, useRef } from 'react';

import { Link, useLocation } from 'react-router-dom';

import {
  CloudRainIcon,
  LandmarkIcon,
  LucideIcon,
  MapPinIcon,
} from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { governmentTabs, tourismTabs } from '@/data/navigation';
import { sentenceCase, useWeatherNow } from '@/hooks/useWeatherNow';
import type { NavigationItem } from '@/types';

interface SectionTabsProps {
  label: string;
  icon: LucideIcon;
  tabs: NavigationItem[];
  /** Right-aligned extra (e.g. weather pill) */
  aside?: ReactNode;
  /** Decide which tab is current; defaults to path + hash matching */
  isActive?: (tab: NavigationItem, pathname: string, hash: string) => boolean;
}

const defaultIsActive = (
  tab: NavigationItem,
  pathname: string,
  hash: string
) => {
  const [pathPart, hashPart] = tab.href.split('#');
  const path = pathname.replace(/\/$/, '') || '/';
  const target = pathPart.replace(/\/$/, '') || '/';
  if (hashPart) return path === target && hash === `#${hashPart}`;
  return path === target || path.startsWith(target + '/');
};

/**
 * Second-level menu for a site section (Figma: "Tourism sub-nav" and
 * Government "Section tabs"). Scrolls sideways on phones.
 */
export const SectionTabs: FC<SectionTabsProps> = ({
  label,
  icon: Icon,
  tabs,
  aside,
  isActive = defaultIsActive,
}) => {
  const { pathname, hash } = useLocation();
  const navRef = useRef<HTMLElement>(null);

  // Phones: keep the current tab visible in the sideways-scrolling row
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft =
      current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }, [pathname, hash]);

  return (
    <div className='border-b border-ba-line bg-white'>
      <div className='ba-container flex h-[54px] items-center gap-2 md:h-14'>
        <div className='hidden shrink-0 items-center gap-2 pr-4 md:flex'>
          <Icon className='size-[18px] text-ba-blue' aria-hidden='true' />
          <span className='text-[15px] font-bold whitespace-nowrap text-ba-ink'>
            {label}
          </span>
        </div>
        <div
          className='hidden h-6 w-px shrink-0 bg-ba-line md:block'
          aria-hidden='true'
        />
        <nav
          ref={navRef}
          aria-label={label}
          className='relative -mx-4 flex h-full min-w-0 flex-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden'
        >
          <ul className='flex h-full items-center gap-2 md:items-stretch'>
            {tabs.map(tab => {
              const active = isActive(tab, pathname, hash);
              return (
                <li key={tab.href} className='flex md:h-full'>
                  <Link
                    to={tab.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      // Phones: pills (Figma "Tabs (scroll)"); desktop: underlined tabs
                      'relative flex items-center rounded-full px-3.5 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors md:rounded-none md:bg-transparent md:px-3 md:py-0 md:text-[15px]',
                      active
                        ? 'bg-ba-navy text-white md:font-semibold md:text-ba-blue'
                        : 'bg-ba-surface text-ba-text hover:text-ba-ink md:font-medium md:text-ba-body'
                    )}
                  >
                    {tab.label}
                    {active && (
                      <span
                        className='absolute inset-x-0 bottom-0 hidden h-0.5 bg-ba-blue md:block'
                        aria-hidden='true'
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {aside && <div className='hidden shrink-0 lg:block'>{aside}</div>}
      </div>
    </div>
  );
};

/** "Kalibo 25°C · Light rain" pill; hidden until weather has loaded. */
export const WeatherPill: FC = () => {
  const weather = useWeatherNow();
  if (!weather) return null;
  return (
    <Link
      to='/data/weather'
      className='flex items-center gap-1.5 rounded-full bg-ba-surface px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-ba-muted hover:text-ba-ink'
    >
      <CloudRainIcon className='size-4' aria-hidden='true' />
      {config.location.weather.defaultCity} {weather.temperature}°C ·{' '}
      {sentenceCase(weather.condition)}
    </Link>
  );
};

/** Tourism second-level menu: Overview, Things to do, Festivals, … */
export const TourismTabs: FC = () => (
  <SectionTabs
    label={`Visit ${config.lgu.name}`}
    icon={MapPinIcon}
    tabs={tourismTabs}
    aside={<WeatherPill />}
    isActive={(tab, pathname, hash) => {
      const path = pathname.replace(/\/$/, '');
      // Town pages (/tourism/malay) belong to "Towns"
      const isTownPage =
        /^\/tourism\/[^/]+$/.test(path) &&
        !path.startsWith('/tourism/accommodations') &&
        !path.startsWith('/tourism/getting-here') &&
        path !== '/tourism/explore';
      if (tab.href === '/tourism') return path === '/tourism' && !hash;
      if (tab.href === '/tourism#towns' && isTownPage) return true;
      return defaultIsActive(tab, pathname, hash);
    }}
  />
);

/** Government second-level menu: Elected officials, Departments, … */
export const GovernmentTabs: FC = () => (
  <SectionTabs label='Government' icon={LandmarkIcon} tabs={governmentTabs} />
);
