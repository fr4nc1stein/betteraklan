import { FC, useEffect, useRef, useState } from 'react';

import { Link, useLocation } from 'react-router-dom';

import {
  ChevronDownIcon,
  ExternalLinkIcon,
  GlobeIcon,
  InfoIcon,
  MenuIcon,
  PhoneIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import {
  emergencyHotlinesUrl,
  mainNavigation,
  utilityNavigation,
} from '../../data/navigation';
import { LANGUAGES } from '../../i18n/languages';
import { LanguageType, NavigationItem } from '../../types';
import { Logo } from './Logo';

const officialHost = config.lgu.officialWebsite.replace(/^https?:\/\//, '');

const isExternal = (href: string) => /^https?:\/\//.test(href);

/** Renders an internal <Link> or an external <a target=_blank>. */
const NavAnchor: FC<{
  item: NavigationItem;
  className?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}> = ({ item, className, onClick, children }) =>
  isExternal(item.href) ? (
    <a
      href={item.href}
      target={item.target ?? '_blank'}
      rel='noreferrer'
      className={className}
      onClick={onClick}
    >
      {children ?? item.label}
    </a>
  ) : (
    <Link to={item.href} className={className} onClick={onClick}>
      {children ?? item.label}
    </Link>
  );

const LanguageSelect: FC<{ className?: string; tone: 'dark' | 'light' }> = ({
  className,
  tone,
}) => {
  const { i18n } = useTranslation('common');
  return (
    <label
      className={cn(
        'relative flex items-center gap-1.5 text-[13px] font-medium',
        tone === 'dark' ? 'text-ba-notice-link' : 'text-ba-text',
        className
      )}
    >
      <GlobeIcon className='size-3.5 shrink-0' aria-hidden='true' />
      <select
        aria-label='Select language'
        value={i18n.language}
        onChange={e => i18n.changeLanguage(e.target.value as LanguageType)}
        className={cn(
          'cursor-pointer appearance-none bg-transparent pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ba-gold',
          tone === 'dark' && '[&>option]:text-ba-ink'
        )}
      >
        {Object.entries(LANGUAGES).map(([code, lang]) => (
          <option key={code} value={code}>
            {lang.name}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        className='pointer-events-none absolute right-0 size-3.5'
        aria-hidden='true'
      />
    </label>
  );
};

export const Navbar: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  // Where the pinned header ends, so the phone menu opens right under it
  const [menuTop, setMenuTop] = useState(0);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation('common');
  const location = useLocation();

  // Close menus whenever the route changes
  useEffect(() => {
    setIsOpen(false);
    setOpenSubmenu(null);
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  // Close desktop dropdown on outside click / Escape
  useEffect(() => {
    if (!openDropdown) return;
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [openDropdown]);

  // Lock page scroll while the phone menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const isActiveRoute = (href: string) => {
    // '#' marks a dropdown-only parent (e.g. Projects) with no page of its own
    if (href === '#') return false;
    const path = location.pathname.replace(/\/$/, '');
    const target = href.split(/[?#]/)[0].replace(/\/$/, '');
    if (target === '') return path === '';
    // Airports now live under Tourism › Getting here
    if (target === '/tourism' && path.startsWith('/airports')) return true;
    return path === target || path.startsWith(target + '/');
  };

  const label = (item: NavigationItem) =>
    t(`navbar.${item.label.toLowerCase()}`, item.label);

  return (
    <>
      {/* 1. NOTICE BAR — scrolls away; the header below stays pinned */}
      <div className='bg-ba-navy'>
        <div className='ba-container flex items-center justify-between gap-4 py-2 md:py-[9px]'>
          <p className='flex min-w-0 items-center gap-1.5 text-xs text-ba-notice-text md:gap-2 md:text-[13px]'>
            <InfoIcon
              className='size-[13px] shrink-0 md:size-3.5'
              aria-hidden='true'
            />
            <span className='truncate xl:hidden'>
              Volunteer-run, not an official site
            </span>
            <span className='hidden xl:inline'>
              {config.portal.name} is a volunteer-run community portal, not an
              official government website.
            </span>
            <a
              href={config.lgu.officialWebsite}
              target='_blank'
              rel='noreferrer'
              className='ml-auto hidden shrink-0 items-center gap-1 font-semibold text-ba-gold hover:underline md:ml-0 md:inline-flex'
            >
              Official site: {officialHost}
              <ExternalLinkIcon className='size-[13px]' aria-hidden='true' />
            </a>
          </p>
          <a
            href={config.lgu.officialWebsite}
            target='_blank'
            rel='noreferrer'
            className='inline-flex shrink-0 items-center gap-[3px] text-xs font-semibold text-ba-gold hover:underline md:hidden'
          >
            {officialHost}
            <ExternalLinkIcon className='size-3' aria-hidden='true' />
          </a>
          <div className='hidden shrink-0 items-center gap-5 md:flex'>
            {utilityNavigation.map(item => (
              <NavAnchor
                key={item.label}
                item={item}
                className='text-[13px] font-medium whitespace-nowrap text-ba-notice-link hover:text-white hover:underline'
              />
            ))}
            {config.features.languageSwitcher && <LanguageSelect tone='dark' />}
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER — pinned */}
      <nav
        ref={navRef}
        className='sticky top-0 z-50 border-b border-ba-line bg-white'
        aria-label='Main'
      >
        <div className='ba-container flex items-center justify-between gap-4 py-2.5 lg:py-4'>
          <Link
            to='/'
            className='shrink-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none'
            aria-label={`${config.portal.name} home`}
          >
            <Logo size='large' className='hidden lg:flex' />
            <Logo size='small' className='lg:hidden' />
          </Link>

          {/* Desktop nav */}
          <ul className='hidden items-center xl:flex'>
            {mainNavigation.map(item => {
              const active = isActiveRoute(item.href);
              const hasChildren = !!item.children?.length;
              const open = openDropdown === item.label;
              const itemClass = cn(
                'flex items-center gap-1 rounded-lg px-2.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors',
                active
                  ? 'bg-ba-blue-weak text-ba-blue'
                  : 'text-ba-text hover:bg-ba-surface'
              );

              if (!hasChildren) {
                return (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      className={itemClass}
                      aria-current={active ? 'page' : undefined}
                    >
                      {label(item)}
                    </Link>
                  </li>
                );
              }

              return (
                <li
                  key={item.label}
                  className='relative'
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type='button'
                    className={itemClass}
                    aria-expanded={open}
                    aria-haspopup='true'
                    onClick={() => setOpenDropdown(open ? null : item.label)}
                  >
                    {label(item)}
                    <ChevronDownIcon
                      className={cn(
                        'size-4 transition-transform',
                        active ? 'text-ba-blue' : 'text-ba-muted',
                        open && 'rotate-180'
                      )}
                      aria-hidden='true'
                    />
                  </button>
                  {open && (
                    <div className='absolute top-full left-0 z-50 pt-2'>
                      <ul className='min-w-[260px] rounded-xl border border-ba-line bg-white p-1.5 shadow-[0_12px_32px_rgba(10,23,51,0.12)]'>
                        {item.children!.map(child => (
                          <li key={child.label}>
                            <NavAnchor
                              item={child}
                              onClick={() => setOpenDropdown(null)}
                              className={cn(
                                'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[14px] whitespace-nowrap transition-colors hover:bg-ba-surface',
                                !isExternal(child.href) &&
                                  location.pathname + location.search ===
                                    child.href
                                  ? 'font-semibold text-ba-blue'
                                  : 'text-ba-text'
                              )}
                            >
                              {child.label}
                              {isExternal(child.href) && (
                                <ExternalLinkIcon
                                  className='size-3.5 text-ba-muted'
                                  aria-hidden='true'
                                />
                              )}
                            </NavAnchor>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Actions */}
          <div className='flex items-center gap-2 lg:gap-2.5'>
            <Link
              to='/search'
              aria-label='Search'
              className='flex size-11 items-center justify-center rounded-xl border border-ba-line text-ba-ink transition-colors hover:bg-ba-surface lg:size-[42px] lg:rounded-[10px]'
            >
              <SearchIcon className='size-5 lg:size-[18px]' />
            </Link>
            <a
              href={emergencyHotlinesUrl}
              target='_blank'
              rel='noreferrer'
              className='hidden items-center gap-2 rounded-[10px] border border-ba-red-line bg-white px-4 py-2.5 text-[14px] font-semibold whitespace-nowrap text-ba-red transition-colors hover:bg-ba-red-weak lg:flex'
            >
              <PhoneIcon className='size-4' aria-hidden='true' />
              Emergency hotlines
            </a>
            <button
              type='button'
              onClick={() => {
                setMenuTop(navRef.current?.getBoundingClientRect().bottom ?? 0);
                setIsOpen(o => !o);
              }}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
              className='flex size-11 items-center justify-center rounded-xl border border-ba-line text-ba-ink transition-colors hover:bg-ba-surface xl:hidden'
            >
              {isOpen ? (
                <XIcon className='size-5' />
              ) : (
                <MenuIcon className='size-5' />
              )}
            </button>
          </div>
        </div>

        {/* 3. PHONE MENU */}
        {isOpen && (
          <div
            className='fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-ba-line bg-white xl:hidden'
            style={{ top: menuTop }}
          >
            <div className='ba-container flex flex-col gap-1 pt-3 pb-10'>
              {mainNavigation.map(item => {
                const hasChildren = !!item.children?.length;
                const subOpen = openSubmenu === item.label;
                const active = isActiveRoute(item.href);
                return (
                  <div
                    key={item.label}
                    className='border-b border-ba-line last:border-0'
                  >
                    {hasChildren ? (
                      <button
                        type='button'
                        onClick={() =>
                          setOpenSubmenu(subOpen ? null : item.label)
                        }
                        aria-expanded={subOpen}
                        className={cn(
                          'flex w-full items-center justify-between py-4 text-left text-[17px] font-semibold',
                          active ? 'text-ba-blue' : 'text-ba-ink'
                        )}
                      >
                        {label(item)}
                        <ChevronDownIcon
                          className={cn(
                            'size-5 text-ba-muted transition-transform',
                            subOpen && 'rotate-180'
                          )}
                          aria-hidden='true'
                        />
                      </button>
                    ) : (
                      <Link
                        to={item.href}
                        className={cn(
                          'block py-4 text-[17px] font-semibold',
                          active ? 'text-ba-blue' : 'text-ba-ink'
                        )}
                      >
                        {label(item)}
                      </Link>
                    )}
                    {hasChildren && subOpen && (
                      <ul className='mb-3 overflow-hidden rounded-xl bg-ba-surface'>
                        {item.children!.map(child => (
                          <li
                            key={child.label}
                            className='border-b border-white last:border-0'
                          >
                            <NavAnchor
                              item={child}
                              className='flex items-center gap-1.5 px-4 py-3 text-[15px] text-ba-text'
                            >
                              {child.label}
                              {isExternal(child.href) && (
                                <ExternalLinkIcon
                                  className='size-3.5 text-ba-muted'
                                  aria-hidden='true'
                                />
                              )}
                            </NavAnchor>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}

              <a
                href={emergencyHotlinesUrl}
                target='_blank'
                rel='noreferrer'
                className='mt-4 flex items-center justify-center gap-2 rounded-xl border border-ba-red-line px-4 py-3 text-[15px] font-semibold text-ba-red'
              >
                <PhoneIcon className='size-4' aria-hidden='true' />
                Emergency hotlines
              </a>

              <div className='mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ba-line pt-4'>
                {utilityNavigation.map(item => (
                  <NavAnchor
                    key={item.label}
                    item={item}
                    className='text-[15px] font-medium text-ba-text'
                  />
                ))}
                <Link
                  to='/contact'
                  className='text-[15px] font-medium text-ba-text'
                >
                  Contact
                </Link>
                {config.features.languageSwitcher && (
                  <LanguageSelect tone='light' className='text-[15px]' />
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};
