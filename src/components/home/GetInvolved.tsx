import { FC } from 'react';

import { ExternalLinkIcon, UsersIcon } from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

const buttonBase =
  'inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-[15px] leading-[18px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ba-blue focus-visible:outline-none';

/**
 * Figma: "Get involved" (71:5145 desktop, 73:5134 phone). Volunteer call-out
 * with Discord and GitHub.
 */
const GetInvolved: FC = () => (
  <section aria-labelledby='home-involved' className='bg-white'>
    <div className='ba-container pt-6 pb-7 md:py-[72px]'>
      <div className='flex flex-col gap-4 rounded-[20px] bg-gradient-to-r from-ba-blue to-[#083f9e] p-5 md:flex-row md:items-center md:gap-8 md:rounded-[28px] md:px-12 md:py-10'>
        <div className='flex min-w-0 flex-1 flex-col gap-2 md:gap-2.5'>
          <p className='hidden text-[13px] leading-tight font-bold tracking-[1.04px] text-ba-gold uppercase md:block'>
            Built by volunteers
          </p>
          <h2
            id='home-involved'
            className='text-[20px] leading-tight font-extrabold text-white md:text-[34px] md:tracking-[-0.34px]'
          >
            Cost to the people of Aklan: ₱0
          </h2>
          <p className='text-[14px] text-[#dce6ff] md:text-[17px] md:leading-[26px]'>
            <span className='md:hidden'>
              Open source and run by volunteers.
            </span>
            <span className='hidden md:inline'>
              BetterAklan is open source and run by volunteers. Fix a page, add
              a photo, or help build the next feature.
            </span>
          </p>
        </div>
        <div className='flex shrink-0 flex-col gap-2.5 md:w-[224px]'>
          <a
            href={config.portal.discordUrl}
            target='_blank'
            rel='noreferrer'
            className={cn(
              buttonBase,
              'bg-ba-gold text-ba-navy hover:bg-[#ffd25c]'
            )}
          >
            <UsersIcon className='size-[18px]' aria-hidden='true' />
            Join us on Discord
          </a>
          <a
            href={config.portal.githubUrl}
            target='_blank'
            rel='noreferrer'
            className={cn(
              buttonBase,
              'hidden border border-white/35 bg-white/12 text-white hover:bg-white/20 md:inline-flex'
            )}
          >
            <ExternalLinkIcon className='size-[18px]' aria-hidden='true' />
            Contribute on GitHub
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default GetInvolved;
