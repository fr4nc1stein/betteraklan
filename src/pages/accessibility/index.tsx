import { FC, ReactNode } from 'react';

import {
  AlertCircleIcon,
  CheckCircleIcon,
  EyeIcon,
  GlobeIcon,
  InfoIcon,
  KeyboardIcon,
  MailIcon,
  MousePointerIcon,
  PhoneIcon,
  SmartphoneIcon,
  Volume2Icon,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import { config } from '@/lib/lguConfig';
import { PageHead } from '@/components/site';

const Section: FC<{
  title: string;
  icon: FC<{ className?: string }>;
  children: ReactNode;
}> = ({ title, icon: Icon, children }) => (
  <section className='mb-12'>
    <h2 className='mb-5 flex items-center gap-2 text-2xl font-extrabold text-ba-ink'>
      <Icon className='h-6 w-6 text-ba-blue' />
      {title}
    </h2>
    {children}
  </section>
);

const AccessibilityPage: FC = () => {
  const accessibilityFeatures = [
    {
      icon: <EyeIcon className='h-6 w-6' />,
      title: 'Visual Accessibility',
      features: [
        'High contrast color schemes',
        'Scalable text and UI elements',
        'Alternative text for all images',
        'Clear visual hierarchy and layout',
        'Support for screen readers',
      ],
    },
    {
      icon: <KeyboardIcon className='h-6 w-6' />,
      title: 'Keyboard Navigation',
      features: [
        'Full keyboard navigation support',
        'Visible focus indicators',
        'Logical tab order',
        'Skip links for main content',
        'Keyboard shortcuts for common actions',
      ],
    },
    {
      icon: <Volume2Icon className='h-6 w-6' />,
      title: 'Audio & Screen Reader Support',
      features: [
        'Compatible with NVDA, JAWS, and VoiceOver',
        'Proper heading structure',
        'Descriptive link text',
        'Form labels and instructions',
        'Live region announcements',
      ],
    },
    {
      icon: <MousePointerIcon className='h-6 w-6' />,
      title: 'Motor Accessibility',
      features: [
        'Large click targets (minimum 44px)',
        'Drag and drop alternatives',
        'Timeout extensions available',
        'Error prevention and correction',
        'Multiple ways to complete tasks',
      ],
    },
    {
      icon: <SmartphoneIcon className='h-6 w-6' />,
      title: 'Mobile Accessibility',
      features: [
        'Responsive design for all devices',
        'Touch-friendly interface',
        'Zoom support up to 200%',
        'Portrait and landscape orientation',
        'Voice input compatibility',
      ],
    },
    {
      icon: <GlobeIcon className='h-6 w-6' />,
      title: 'Language & Cognitive Support',
      features: [
        'Clear and simple language',
        'Consistent navigation patterns',
        'Multiple language support',
        'Content structure with headings',
        'Help and documentation available',
      ],
    },
  ];

  const wcagCompliance = [
    {
      level: 'WCAG 2.1 Level AA',
      status: 'compliant',
      description:
        'We strive to meet WCAG 2.1 Level AA standards for web accessibility.',
    },
    {
      level: 'Section 508',
      status: 'compliant',
      description:
        'Our website follows Section 508 guidelines for federal accessibility requirements.',
    },
    {
      level: 'EN 301 549',
      status: 'partial',
      description:
        'We are working towards full compliance with European accessibility standards.',
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircleIcon className='text-ba-green h-5 w-5' />;
      case 'partial':
        return <AlertCircleIcon className='text-ba-rust h-5 w-5' />;
      default:
        return <InfoIcon className='text-ba-blue h-5 w-5' />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'bg-ba-surface border-ba-line';
      case 'partial':
        return 'bg-ba-warm border-ba-line';
      default:
        return 'bg-ba-blue-weak border-ba-blue-line';
    }
  };

  return (
    <main className='grow bg-white'>
      <SEO
        title='Accessibility Statement'
        description='Our commitment to web accessibility, including WCAG compliance, accessibility features, and how to request accommodations.'
        keywords={[
          'accessibility',
          'WCAG',
          'screen reader',
          'keyboard navigation',
          'inclusive design',
          'disability support',
        ]}
      />

      <PageHead
        breadcrumbs={[{ label: 'Accessibility' }]}
        title='Accessibility Statement'
        description={`${config.portal.name} is committed to digital accessibility for everyone, including people who use assistive technology.`}
      />

      <div className='ba-container pb-16'>
        {/* Commitment Section */}
        <Section title='Our Commitment' icon={CheckCircleIcon}>
          <div className='max-w-4xl space-y-4'>
            <p className='text-ba-body text-lg'>
              We believe that everyone should have equal access to government
              information and services. Our website is designed to be accessible
              to all users, including those who rely on assistive technologies
              such as screen readers, voice recognition software, and keyboard
              navigation.
            </p>
            <p className='text-ba-body text-lg'>
              We are committed to providing an inclusive experience that allows
              all users to access Philippine government information, services,
              and resources with ease and independence.
            </p>
          </div>
        </Section>

        {/* Accessibility Features */}
        <Section title='Accessibility Features' icon={EyeIcon}>
          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            {accessibilityFeatures.map((feature, index) => (
              <div
                key={index}
                className='border-ba-line bg-white rounded-2xl border p-6'
              >
                <div className='mb-4 flex items-center'>
                  <div className='bg-ba-surface text-ba-blue mr-3 rounded-xl p-2'>
                    {feature.icon}
                  </div>
                  <h3 className='text-ba-ink text-lg font-semibold'>
                    {feature.title}
                  </h3>
                </div>
                <ul className='space-y-2'>
                  {feature.features.map((item, itemIndex) => (
                    <li key={itemIndex} className='flex items-start'>
                      <CheckCircleIcon className='text-ba-green mt-0.5 mr-2 h-4 w-4 flex-shrink-0' />
                      <span className='text-ba-body text-sm'>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* Standards Compliance */}
        <Section title='Standards Compliance' icon={InfoIcon}>
          <div className='max-w-4xl space-y-4'>
            {wcagCompliance.map((standard, index) => (
              <div
                key={index}
                className={`rounded-2xl border p-4 ${getStatusColor(
                  standard.status
                )}`}
              >
                <div className='mb-2 flex items-center'>
                  {getStatusIcon(standard.status)}
                  <h3 className='text-ba-ink ml-2 text-lg font-semibold'>
                    {standard.level}
                  </h3>
                </div>
                <p className='text-ba-body'>{standard.description}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Keyboard Shortcuts */}
        <Section title='Keyboard Shortcuts' icon={KeyboardIcon}>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div className='space-y-3'>
              <div className='bg-ba-surface flex items-center justify-between rounded-2xl p-3'>
                <span className='text-ba-ink font-medium'>
                  Skip to main content
                </span>
                <kbd className='bg-ba-line rounded-md px-2 py-1 font-mono text-sm'>
                  Tab
                </kbd>
              </div>
              <div className='bg-ba-surface flex items-center justify-between rounded-2xl p-3'>
                <span className='text-ba-ink font-medium'>Navigate links</span>
                <kbd className='bg-ba-line rounded-md px-2 py-1 font-mono text-sm'>
                  Tab / Shift+Tab
                </kbd>
              </div>
              <div className='bg-ba-surface flex items-center justify-between rounded-2xl p-3'>
                <span className='text-ba-ink font-medium'>
                  Activate link/button
                </span>
                <kbd className='bg-ba-line rounded-md px-2 py-1 font-mono text-sm'>
                  Enter / Space
                </kbd>
              </div>
            </div>
            <div className='space-y-3'>
              <div className='bg-ba-surface flex items-center justify-between rounded-2xl p-3'>
                <span className='text-ba-ink font-medium'>Search</span>
                <kbd className='bg-ba-line rounded-md px-2 py-1 font-mono text-sm'>
                  Ctrl+K
                </kbd>
              </div>
              <div className='bg-ba-surface flex items-center justify-between rounded-2xl p-3'>
                <span className='text-ba-ink font-medium'>
                  Close modal/menu
                </span>
                <kbd className='bg-ba-line rounded-md px-2 py-1 font-mono text-sm'>
                  Escape
                </kbd>
              </div>
              <div className='bg-ba-surface flex items-center justify-between rounded-2xl p-3'>
                <span className='text-ba-ink font-medium'>
                  Navigate menu items
                </span>
                <kbd className='bg-ba-line rounded-md px-2 py-1 font-mono text-sm'>
                  Arrow Keys
                </kbd>
              </div>
            </div>
          </div>
        </Section>

        {/* Feedback and Support */}
        <Section title='Feedback and Support' icon={MailIcon}>
          <div className='max-w-4xl'>
            <p className='text-ba-body mb-6 text-lg'>
              We welcome your feedback on the accessibility of{' '}
              {config.portal.name}. If you encounter accessibility barriers or
              have suggestions for improvement, please let us know.
            </p>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
              <div className='border-ba-line bg-white rounded-2xl border p-6'>
                <div className='mb-4 flex items-center'>
                  <MailIcon className='mr-3 h-6 w-6 text-ba-blue' />
                  <h3 className='text-ba-ink text-lg font-semibold'>
                    Email Support
                  </h3>
                </div>
                <p className='text-ba-body mb-3'>
                  Send us your accessibility feedback or request assistance.
                </p>
                <a
                  href={`mailto:${config.portal.contactEmail}`}
                  className='font-medium text-ba-blue hover:underline'
                >
                  {config.portal.contactEmail}
                </a>
              </div>

              <div className='border-ba-line bg-white rounded-2xl border p-6'>
                <div className='mb-4 flex items-center'>
                  <PhoneIcon className='mr-3 h-6 w-6 text-ba-blue' />
                  <h3 className='text-ba-ink text-lg font-semibold'>
                    Phone Support
                  </h3>
                </div>
                <p className='text-ba-body mb-3'>
                  Call us for immediate accessibility assistance.
                </p>
                <a
                  href='tel:+63-2-8888-1000'
                  className='font-medium text-ba-blue hover:underline'
                >
                  +63 (2) 8888-1000
                </a>
              </div>
            </div>
          </div>
        </Section>

        {/* Alternative Formats */}
        <div className='border-t border-ba-line pt-8'>
          <div className='max-w-4xl'>
            <p className='text-ba-body text-sm'>
              This accessibility statement was last updated on{' '}
              <time dateTime='2025-09-08'>September 8, 2025</time>.
            </p>
            <p className='text-ba-body mt-2 text-sm'>
              We review and update this statement regularly to ensure it remains
              accurate and current.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AccessibilityPage;
