import { FC, ReactNode } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon, LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Photo, photoCredit } from '@/data/photos';

/* -------------------------------------------------------------------------- */
/* Section header: eyebrow, title, one-line description, optional action       */
/* -------------------------------------------------------------------------- */

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** 'dark' for navy sections (gold eyebrow, white title) */
  tone?: 'light' | 'dark' | 'warm';
  /** h2 by default */
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
}

/** Figma: "Section header" — 13px eyebrow, 36px/42px title, 17px body. */
export const SectionHeader: FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  action,
  tone = 'light',
  as: Heading = 'h2',
  id,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8',
      className
    )}
  >
    <div className='flex min-w-0 flex-col gap-2 md:gap-2.5'>
      {eyebrow && (
        <p
          className={cn(
            'text-xs font-bold tracking-[1.04px] uppercase md:text-[13px]',
            tone === 'dark'
              ? 'text-ba-gold'
              : tone === 'warm'
                ? 'text-ba-rust'
                : 'text-ba-blue'
          )}
        >
          {eyebrow}
        </p>
      )}
      <Heading
        id={id}
        className={cn(
          'text-[26px] leading-8 font-extrabold tracking-[-0.4px] md:text-[36px] md:leading-[42px] md:tracking-[-0.54px]',
          tone === 'dark' ? 'text-white' : 'text-ba-ink'
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            'text-[15px] leading-6 md:text-[17px] md:leading-[26px]',
            tone === 'dark' ? 'text-ba-notice-text' : 'text-ba-muted'
          )}
        >
          {description}
        </p>
      )}
    </div>
    {action && <div className='flex shrink-0 items-center gap-6'>{action}</div>}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Links and buttons                                                          */
/* -------------------------------------------------------------------------- */

interface ArrowLinkProps {
  to: string;
  children: ReactNode;
  tone?: 'blue' | 'white';
  icon?: LucideIcon;
  className?: string;
}

/** "All 75 services →" style text link. External hrefs open in a new tab. */
export const ArrowLink: FC<ArrowLinkProps> = ({
  to,
  children,
  tone = 'blue',
  icon: Icon = ArrowRightIcon,
  className,
}) => {
  const cls = cn(
    'inline-flex items-center gap-1.5 text-[15px] font-semibold whitespace-nowrap hover:underline',
    tone === 'white' ? 'text-white' : 'text-ba-blue',
    className
  );
  const content = (
    <>
      {children}
      <Icon className='size-4 shrink-0' aria-hidden='true' />
    </>
  );
  return /^https?:\/\//.test(to) ? (
    <a href={to} target='_blank' rel='noreferrer' className={cls}>
      {content}
    </a>
  ) : (
    <Link to={to} className={cls}>
      {content}
    </Link>
  );
};

/* -------------------------------------------------------------------------- */
/* Small pieces                                                               */
/* -------------------------------------------------------------------------- */

/** Square tile holding a line icon (44px blue-weak by default). */
export const IconTile: FC<{
  icon: LucideIcon;
  tone?: 'blue' | 'red' | 'white';
  size?: 'md' | 'sm';
  className?: string;
}> = ({ icon: Icon, tone = 'blue', size = 'md', className }) => (
  <span
    className={cn(
      'flex shrink-0 items-center justify-center',
      size === 'md' ? 'size-11 rounded-xl' : 'size-10 rounded-[10px]',
      tone === 'red'
        ? 'bg-ba-red-weak text-ba-red'
        : tone === 'white'
          ? 'bg-white text-ba-blue'
          : 'bg-ba-blue-weak text-ba-blue',
      className
    )}
    aria-hidden='true'
  >
    <Icon className={size === 'md' ? 'size-[22px]' : 'size-5'} />
  </span>
);

/* -------------------------------------------------------------------------- */
/* Photo card: real photo, dark shade at the bottom, caption                  */
/* -------------------------------------------------------------------------- */

interface PhotoCardProps {
  photo: Photo;
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Larger caption for feature cards */
  size?: 'md' | 'lg';
  className?: string;
  to?: string;
  /** Eager-load above-the-fold images */
  priority?: boolean;
  /** How wide the card shows, so the browser picks the right file */
  sizes?: string;
}

/** Figma: "Photo card / …" — 20px radius, gradient shade, white caption. */
export const PhotoCard: FC<PhotoCardProps> = ({
  photo,
  title,
  subtitle,
  size = 'md',
  className,
  to,
  priority,
  sizes = '(min-width: 1024px) 50vw, 100vw',
}) => {
  const body = (
    <>
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes={sizes}
        alt={photo.title}
        title={photoCredit(photo)}
        loading={priority ? 'eager' : 'lazy'}
        className='absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
      />
      <span
        className='absolute inset-0 bg-gradient-to-b from-[rgba(10,18,38,0)] from-35% to-[rgba(10,18,38,0.85)]'
        aria-hidden='true'
      />
      {(title || subtitle) && (
        <span className='absolute inset-x-5 bottom-5 flex flex-col gap-1 md:inset-x-6 md:bottom-[22px]'>
          {title && (
            <span
              className={cn(
                'font-extrabold tracking-[-0.1px] text-white',
                size === 'lg'
                  ? 'text-[24px] leading-tight md:text-[30px]'
                  : 'text-[18px] leading-tight md:text-[20px]'
              )}
            >
              {title}
            </span>
          )}
          {subtitle && (
            <span className='text-[14px] leading-[22px] text-white/88 md:text-[15px]'>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </>
  );

  const cls = cn(
    'group relative block overflow-hidden rounded-[20px] bg-ba-line',
    className
  );

  return to ? (
    <Link to={to} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
};

/** Small grey credit line for photos shown on a page. */
export const PhotoCredits: FC<{ photos: Photo[]; className?: string }> = ({
  photos,
  className,
}) => {
  const authors = Array.from(new Set(photos.map(p => p.author)));
  // "CC BY-SA 4.0" -> "CC BY-SA"; keep the line short
  const licenses = Array.from(
    new Set(
      photos
        .map(p => p.license.replace(/\s+\d+(\.\d+)?$/, ''))
        .filter(l => l !== 'Public domain')
    )
  ).sort();
  return (
    <p className={cn('text-xs leading-5 text-ba-faint', className)}>
      Photos: {authors.join(', ')}, via Wikimedia Commons
      {licenses.length > 0 && ` (${licenses.join(', ')})`}. Hover a photo for
      its full credit.
    </p>
  );
};
