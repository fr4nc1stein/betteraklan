import { FC, ReactNode, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import {
  GithubIcon,
  LightbulbIcon,
  PlusIcon,
  StarIcon,
  TrendingUpIcon,
  UsersIcon,
} from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { SEO } from '@/components/layout/SEO';
import { PageHead, buttonPrimary, buttonSecondary } from '@/components/site';

interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: ReactNode;
  priority: 'high' | 'medium' | 'low';
  complexity: 'simple' | 'moderate' | 'complex';
  upvotes: number;
  downvotes: number;
}

const initialProjectIdeas: ProjectIdea[] = [
  {
    id: '1',
    title: 'Blockchain powered community government project reporting app',
    description:
      'A transparent, immutable platform where citizens can report and track government projects in their communities. Uses blockchain technology to ensure data integrity and prevent tampering with project reports and progress updates.',
    category: 'Transparency & Accountability',
    icon: <TrendingUpIcon className='h-6 w-6' />,
    priority: 'high',
    complexity: 'complex',
    upvotes: 42,
    downvotes: 3,
  },
  {
    id: '2',
    title: 'Glassdoor for government agencies',
    description:
      'An anonymous review platform where government employees and citizens can rate and review government agencies, departments, and services. Provides insights into workplace culture, service quality, and areas for improvement.',
    category: 'Public Feedback',
    icon: <StarIcon className='h-6 w-6' />,
    priority: 'high',
    complexity: 'moderate',
    upvotes: 38,
    downvotes: 7,
  },
  {
    id: '3',
    title: `Design guidelines for ${config.portal.name}`,
    description: `Comprehensive design system and guidelines for the ${config.portal.name} platform. Includes UI components, color schemes, typography, accessibility standards, and best practices for government web services.`,
    category: 'Platform Development',
    icon: <LightbulbIcon className='h-6 w-6' />,
    priority: 'medium',
    complexity: 'simple',
    upvotes: 25,
    downvotes: 2,
  },
  {
    id: '4',
    title: 'Rate the politicians',
    description:
      'A citizen-driven platform to rate and review elected officials based on their performance, campaign promises, voting records, and public service delivery. Includes fact-checking and transparency features.',
    category: 'Political Accountability',
    icon: <UsersIcon className='h-6 w-6' />,
    priority: 'high',
    complexity: 'moderate',
    upvotes: 56,
    downvotes: 12,
  },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-ba-red-weak text-ba-red';
    case 'medium':
      return 'bg-ba-warm text-ba-rust';
    case 'low':
      return 'bg-ba-surface text-ba-green';
    default:
      return 'bg-ba-surface text-ba-ink';
  }
};

const getComplexityColor = (complexity: string) => {
  switch (complexity) {
    case 'simple':
      return 'bg-ba-blue-weak text-ba-blue';
    case 'moderate':
      return 'bg-ba-surface text-ba-body';
    case 'complex':
      return 'bg-ba-warm text-ba-rust';
    default:
      return 'bg-ba-surface text-ba-ink';
  }
};

const Ideas: FC = () => {
  const [projectIdeas] = useState<ProjectIdea[]>(initialProjectIdeas);
  const navigate = useNavigate();

  const handleSubmitIdea = () => {
    const githubUrl = `${config.portal.githubUrl}/issues/new?assignees=&labels=enhancement%2Cidea&projects=&template=idea-submission.md&title=%5BIDEA%5D+`;
    window.open(githubUrl, '_blank');
  };

  const handleSubmitPR = () => {
    const githubUrl = `${config.portal.githubUrl}/contribute`;
    window.open(githubUrl, '_blank');
  };
  return (
    <main className='grow bg-white'>
      <SEO
        title='Project Ideas'
        description='Explore innovative project ideas to improve government transparency, accountability, and citizen engagement.'
        keywords={[
          'government projects',
          'civic tech',
          'transparency',
          'innovation',
        ]}
      />
      <PageHead
        breadcrumbs={[{ label: 'Ideas' }]}
        title='Project Ideas'
        description='Civic tech concepts that bring citizens and government closer through better design.'
      />

      <div className='ba-container pb-16'>
        {/* Stats */}
        <div className='mb-8 grid grid-cols-2 gap-4 md:mb-12 md:grid-cols-5'>
          <div className='rounded-2xl bg-ba-surface p-4 text-center'>
            <div className='text-ba-blue text-2xl font-bold'>
              {projectIdeas.length}
            </div>
            <div className='text-ba-muted text-sm'>Total Ideas</div>
          </div>
          <div className='rounded-2xl bg-ba-surface p-4 text-center'>
            <div className='text-ba-red text-2xl font-bold'>
              {projectIdeas.filter(idea => idea.priority === 'high').length}
            </div>
            <div className='text-ba-muted text-sm'>High Priority</div>
          </div>
          <div className='rounded-2xl bg-ba-surface p-4 text-center'>
            <div className='text-ba-blue text-2xl font-bold'>
              {new Set(projectIdeas.map(idea => idea.category)).size}
            </div>
            <div className='text-ba-muted text-sm'>Categories</div>
          </div>
          <div className='rounded-2xl bg-ba-surface p-4 text-center'>
            <div className='text-ba-green text-2xl font-bold'>
              {projectIdeas.filter(idea => idea.complexity === 'simple').length}
            </div>
            <div className='text-ba-muted text-sm'>Simple Projects</div>
          </div>
          <div className='rounded-2xl bg-ba-surface p-4 text-center'>
            <div className='text-ba-ink text-2xl font-bold'>
              {projectIdeas.reduce((sum, idea) => sum + idea.upvotes, 0)}
            </div>
            <div className='text-ba-muted text-sm'>Total Votes</div>
          </div>
        </div>

        {/* Submit New Idea Button */}
        <div className='mb-8 flex justify-center'>
          <div className='flex flex-col gap-3 sm:flex-row'>
            <button
              type='button'
              onClick={handleSubmitIdea}
              className={buttonPrimary}
            >
              <GithubIcon className='h-5 w-5' />
              Submit Idea
            </button>
            <button
              type='button'
              onClick={handleSubmitPR}
              className={buttonSecondary}
            >
              <PlusIcon className='h-5 w-5' />
              Contribute a Pull Request
            </button>
          </div>
        </div>

        {/* Project Ideas List */}
        <div>
          <h2 className='mb-6 text-2xl font-extrabold text-ba-ink'>
            All Project Ideas
          </h2>
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            {projectIdeas
              .sort(
                (a, b) => b.upvotes - b.downvotes - (a.upvotes - a.downvotes)
              )
              .map(idea => (
                <div
                  key={idea.id}
                  className='h-full rounded-2xl border border-ba-line bg-white p-6'
                >
                  <div>
                    <div className='mb-4 flex items-start justify-between'>
                      <div className='flex flex-1 items-center'>
                        <div className='mr-3 rounded-xl bg-ba-blue-weak p-2 text-ba-blue'>
                          {idea.icon}
                        </div>
                        <div className='flex-1'>
                          <h3 className='mb-1 text-xl font-extrabold text-ba-ink'>
                            {idea.title}
                          </h3>
                          <span className='bg-ba-surface text-ba-body inline-block rounded-full px-2 py-1 text-xs font-medium'>
                            {idea.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className='text-ba-body mb-4 leading-relaxed'>
                      {idea.description}
                    </p>

                    <div className='mb-3 flex flex-wrap gap-2'>
                      <span
                        className={`inline-block rounded px-2 py-1 text-xs font-medium ${getPriorityColor(
                          idea.priority
                        )}`}
                      >
                        {idea.priority.charAt(0).toUpperCase() +
                          idea.priority.slice(1)}{' '}
                        Priority
                      </span>
                      <span
                        className={`inline-block rounded px-2 py-1 text-xs font-medium ${getComplexityColor(
                          idea.complexity
                        )}`}
                      >
                        {idea.complexity.charAt(0).toUpperCase() +
                          idea.complexity.slice(1)}{' '}
                        Complexity
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Call to Action */}
        <section className='mt-12 rounded-2xl bg-ba-surface p-8 text-center'>
          <h2 className='mb-4 text-2xl font-extrabold text-ba-ink'>
            Have an Idea?
          </h2>
          <p className='text-ba-body mx-auto mb-6 max-w-2xl'>
            We&apos;re always looking for innovative ways to improve government
            services and citizen engagement. Submit your ideas via GitHub or
            learn more about our mission.
          </p>
          <div className='flex flex-col justify-center gap-4 sm:flex-row'>
            <button
              type='button'
              onClick={handleSubmitIdea}
              className={buttonPrimary}
            >
              <GithubIcon className='h-5 w-5' />
              Submit via GitHub
            </button>
            <button
              type='button'
              onClick={() => navigate('/about')}
              className={buttonSecondary}
            >
              Learn More About Us
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Ideas;
