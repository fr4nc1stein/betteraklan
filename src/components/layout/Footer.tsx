import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ChevronDownIcon } from 'lucide-react';

import { config } from '@/lib/lguConfig';

import { footerNavigation } from '../../data/navigation';
import { Logo } from './Logo';

type FooterLink = { label: string; href: string; target?: string };

const FooterAnchor: FC<{ link: FooterLink; className: string }> = ({
  link,
  className,
}) =>
  /^https?:\/\//.test(link.href) ? (
    <a
      href={link.href}
      target={link.target ?? '_blank'}
      rel='noreferrer'
      className={className}
    >
      {link.label}
    </a>
  ) : (
    <Link to={link.href} className={className}>
      {link.label}
    </Link>
  );

/** "betteraklan.org" -> "BetterAklan.org" (domain cased like the portal name) */
const brandDomain = config.portal.domain
  .toLowerCase()
  .startsWith(config.portal.name.toLowerCase())
  ? config.portal.name + config.portal.domain.slice(config.portal.name.length)
  : config.portal.domain;

const linkClass =
  'text-[14px] leading-[17px] text-ba-footer-text transition-colors hover:text-white hover:underline xl:whitespace-nowrap';

export const Footer: FC = () => {
  const year = new Date().getFullYear();
  const { brand, mainSections, bottomLinks } = footerNavigation;

  return (
    <footer className='bg-ba-navy-deep'>
      <div className='ba-container flex flex-col gap-6 pt-8 pb-8 md:gap-10 md:pt-16'>
        <div className='flex flex-col gap-6 lg:flex-row lg:gap-16'>
          {/* Brand */}
          <div className='flex flex-col gap-3.5 lg:w-[320px] lg:shrink-0'>
            <Link to='/' aria-label={`${config.portal.name} home`}>
              <Logo theme='dark' lazy />
            </Link>
            <p className='text-[15px] leading-[22px] text-ba-footer-text md:text-[14px]'>
              {brand.description}
            </p>
          </div>

          {/* Desktop / tablet columns */}
          <div className='hidden flex-1 grid-cols-2 gap-8 md:grid lg:grid-cols-4 lg:gap-16'>
            {mainSections.map(section => (
              <div key={section.title} className='flex flex-col gap-3'>
                <h2 className='text-[13px] font-bold tracking-[0.78px] whitespace-nowrap text-white uppercase'>
                  {section.title}
                </h2>
                <ul className='flex flex-col gap-3 leading-[17px]'>
                  {section.links.map(link => (
                    <li key={link.label}>
                      <FooterAnchor link={link} className={linkClass} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Phone accordions */}
          <div className='md:hidden'>
            {mainSections.map(section => (
              <details
                key={section.title}
                className='group border-t border-white/12'
              >
                <summary className='flex cursor-pointer list-none items-center justify-between py-3.5 text-[15px] font-semibold text-white [&::-webkit-details-marker]:hidden'>
                  {section.title}
                  <ChevronDownIcon
                    className='size-[18px] text-ba-footer-text transition-transform group-open:rotate-180'
                    aria-hidden='true'
                  />
                </summary>
                <ul className='flex flex-col gap-3 pb-4 leading-[17px]'>
                  {section.links.map(link => (
                    <li key={link.label}>
                      <FooterAnchor link={link} className={linkClass} />
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className='flex flex-col gap-2 border-t border-white/12 pt-6 text-xs leading-[18px] text-ba-footer-muted md:flex-row md:items-center md:justify-between md:text-[13px]'>
          <p>
            © {year} {brandDomain} · Content is public domain unless otherwise
            stated.
            <span className='md:hidden'>
              {' '}
              Not an official government website.
            </span>
          </p>
          <p className='hidden items-center gap-1 md:flex'>
            <span>Not an official government website</span>
            {bottomLinks.map(link => (
              <span key={link.label} className='flex items-center gap-1'>
                <span aria-hidden='true'>·</span>
                <FooterAnchor
                  link={link}
                  className='hover:text-white hover:underline'
                />
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
};
