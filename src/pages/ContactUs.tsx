import { FC, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  GlobeIcon,
  MailIcon,
  MessageCircleIcon,
  UsersIcon,
} from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { SEO } from '@/components/layout/SEO';
import { PageHead, buttonPrimary } from '@/components/site';

const ContactUs: FC = () => {
  const contactMethods = [
    {
      icon: <MailIcon className='h-8 w-8' />,
      title: 'Email Us',
      description:
        'Send us an email for general inquiries and collaboration opportunities',
      contact: config.portal.contactEmail,
      action: `mailto:${config.portal.contactEmail}`,
      color: 'bg-ba-blue-weak text-ba-blue',
    },
    {
      icon: <MessageCircleIcon className='h-8 w-8' />,
      title: 'Discord Community',
      description:
        'Join our volunteer community for real-time discussions and support',
      contact: 'Discord',
      action: config.portal.discordUrl,
      color: 'bg-ba-blue-weak text-ba-blue',
    },
    {
      icon: <UsersIcon className='h-8 w-8' />,
      title: 'Volunteer With Us',
      description: 'Help us build better digital services for Filipinos',
      contact: 'Become a Volunteer',
      action: '/join-us',
      color: 'bg-ba-blue-weak text-ba-blue',
    },
    {
      icon: <GlobeIcon className='h-8 w-8' />,
      title: 'Report Issues',
      description: 'Found a bug or have a suggestion? Open an issue on GitHub',
      contact: 'GitHub Issues',
      action: `${config.portal.githubUrl}/issues`,
      color: 'bg-ba-blue-weak text-ba-blue',
    },
  ];

  const faqs = [
    {
      question: 'How can I volunteer for BetterGov?',
      answer:
        'We welcome volunteers with various skills! Check out our Join Us page to see current opportunities and fill out our volunteer form.',
      link: { text: 'Join Us page', href: '/join-us' },
    },
    {
      question: 'Is BetterGov affiliated with the Philippine government?',
      answer:
        'No, BetterGov is an independent volunteer-led initiative. We work alongside government agencies but are not officially part of the Philippine government.',
    },
    {
      question: 'How do I report a bug or request a feature?',
      answer:
        'The best way is to open an issue on our GitHub repository. This helps us track and prioritize all requests.',
      link: {
        text: 'GitHub repository',
        href: `${config.portal.githubUrl}/issues`,
      },
    },
    {
      question: 'Can I use BetterGov content for my project?',
      answer:
        'Yes! BetterGov is released under Creative Commons CC0, meaning our content is in the public domain and can be used freely for any purpose.',
    },
    {
      question: 'Where does the data on BetterGov come from?',
      answer:
        'Our data is aggregated from various publicly available government sources. We use custom scripts and tools to collect, process, and display this information in a way that is easy for citizens to access and understand.',
    },
  ];

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <main className='grow bg-white'>
      <SEO
        title='Contact Us'
        description='Get in touch with our volunteers, report issues, or join our community.'
        keywords={['contact', 'volunteer', 'feedback', 'support']}
      />
      <PageHead
        breadcrumbs={[{ label: 'Contact' }]}
        title='Connect with Us'
        description='Ask a question, report an issue or join the volunteers improving digital public services.'
      />

      <div className='ba-container pb-16'>
        {/* Contact Methods Grid */}
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
          {contactMethods.map((method, index) => (
            <div
              key={index}
              className='rounded-2xl border border-ba-line bg-white p-6'
            >
              <div className={`${method.color} mb-4 w-fit rounded-xl p-3`}>
                {method.icon}
              </div>
              <h3 className='mb-2 text-lg font-extrabold text-ba-ink'>
                {method.title}
              </h3>
              <p className='mb-4 text-sm text-ba-muted'>{method.description}</p>
              <a
                href={method.action}
                className='inline-flex items-center gap-1.5 text-sm font-semibold text-ba-blue hover:underline'
                target={method.action.startsWith('http') ? '_blank' : undefined}
                rel={
                  method.action.startsWith('http')
                    ? 'noopener noreferrer'
                    : undefined
                }
              >
                {method.contact}
                <ArrowRightIcon className='h-4 w-4' />
              </a>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className='mt-10 rounded-2xl border border-ba-line bg-white p-6 md:p-8'>
          <div className='mx-auto max-w-4xl'>
            <div className='mb-8 text-center'>
              <h2 className='mb-2 text-2xl font-extrabold text-ba-ink'>
                Frequently Asked Questions
              </h2>
              <p className='text-ba-muted'>
                Find answers to common questions about BetterGov
              </p>
            </div>

            <div className='space-y-4'>
              {faqs.map((faq, index) => (
                <div key={index} className='rounded-xl border border-ba-line'>
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className='flex w-full items-center justify-between p-4 text-left'
                  >
                    <h3 className='flex-1 font-semibold text-ba-ink'>
                      {faq.question}
                    </h3>
                    {openFaq === index ? (
                      <ChevronUpIcon className='h-5 w-5 text-ba-faint' />
                    ) : (
                      <ChevronDownIcon className='h-5 w-5 text-ba-faint' />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className='p-4 pt-0 text-ba-body text-sm leading-relaxed'>
                      <p>
                        {faq.answer}
                        {faq.link && (
                          <>
                            {' '}
                            <Link
                              to={faq.link.href}
                              className='font-medium text-ba-blue hover:underline'
                              target={
                                faq.link.href.startsWith('http')
                                  ? '_blank'
                                  : '_self'
                              }
                              rel={
                                faq.link.href.startsWith('http')
                                  ? 'noopener noreferrer'
                                  : undefined
                              }
                            >
                              {faq.link.text}
                            </Link>
                            .
                          </>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className='mt-10 rounded-2xl bg-ba-surface p-8 text-center'>
          <h3 className='mb-3 text-2xl font-extrabold text-ba-ink'>
            Ready to Make a Difference?
          </h3>
          <p className='mx-auto mb-6 max-w-2xl text-ba-muted'>
            Join our community of volunteers building better digital services
            for the Philippines.
          </p>
          <Link to='/join-us' className={buttonPrimary}>
            Become a Volunteer
            <ArrowRightIcon className='h-5 w-5' />
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ContactUs;
