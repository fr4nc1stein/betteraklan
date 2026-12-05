import { FC, ReactNode } from 'react';

import { PageHead } from '@/components/site';
import { TopicChips, TopicLink } from '@/components/data-display/DataBlocks';

const statisticsTopics: TopicLink[] = [
  {
    label: 'Population',
    href: '/statistics',
    end: true,
    alsoActive: ['/statistics/population'],
  },
  { label: 'Barangays', href: '/statistics/barangays' },
  { label: 'Competitiveness (CMCI)', href: '/statistics/competitiveness' },
  { label: 'Provincial income', href: '/statistics/provincial-income' },
  { label: 'More data', href: 'https://data.bettergov.ph' },
];

interface StatisticsHeadProps {
  /** Last breadcrumb, e.g. "Population" */
  crumb: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
}

/** Page head shared by every Statistics page: crumbs, title, topics. */
export const StatisticsHead: FC<StatisticsHeadProps> = ({
  crumb,
  title,
  description,
  actions,
}) => (
  <PageHead
    breadcrumbs={[
      { label: 'Statistics', href: '/statistics' },
      { label: crumb },
    ]}
    title={title}
    description={description}
    actions={actions}
    className='md:pb-6'
  >
    <TopicChips label='Statistics topics' items={statisticsTopics} />
  </PageHead>
);
