import {
  ChurchIcon,
  DropletsIcon,
  LucideIcon,
  MountainIcon,
  SparklesIcon,
  UtensilsIcon,
  WavesIcon,
} from 'lucide-react';

import { SearchItem, searchIndex } from '@/data/tourism/towns';

export type InterestId =
  | 'beaches'
  | 'falls'
  | 'caves'
  | 'festivals'
  | 'heritage'
  | 'food';

interface Interest {
  id: InterestId;
  label: string;
  /** Shorter label for phones */
  short: string;
  /** Plural noun for the results count */
  noun: string;
  icon: LucideIcon;
  test: (item: SearchItem) => boolean;
}

/** Hero interest chips (Figma: "Interests"). */
export const INTERESTS: Interest[] = [
  {
    id: 'beaches',
    label: 'Beaches',
    short: 'Beaches',
    noun: 'beaches and coast',
    icon: WavesIcon,
    test: i => i.type === 'spot' && i.kind === 'beach',
  },
  {
    id: 'falls',
    label: 'Waterfalls & springs',
    short: 'Falls & springs',
    noun: 'waterfalls and springs',
    icon: DropletsIcon,
    test: i => i.type === 'spot' && i.kind === 'falls',
  },
  {
    id: 'caves',
    label: 'Caves & hills',
    short: 'Caves & hills',
    noun: 'caves and hills',
    icon: MountainIcon,
    test: i => i.type === 'spot' && (i.kind === 'cave' || i.kind === 'hills'),
  },
  {
    id: 'festivals',
    label: 'Festivals',
    short: 'Festivals',
    noun: 'festivals',
    icon: SparklesIcon,
    test: i => i.type === 'festival',
  },
  {
    id: 'heritage',
    label: 'Heritage',
    short: 'Heritage',
    noun: 'heritage and culture spots',
    icon: ChurchIcon,
    test: i =>
      i.type === 'spot' && (i.kind === 'heritage' || i.kind === 'culture'),
  },
  {
    id: 'food',
    label: 'Food & products',
    short: 'Food',
    noun: 'local foods and products',
    icon: UtensilsIcon,
    test: i => i.type === 'food',
  },
];

export const isInterest = (v: string | null): v is InterestId =>
  INTERESTS.some(i => i.id === v);

const TYPE_ORDER: Record<SearchItem['type'], number> = {
  town: 0,
  spot: 1,
  festival: 2,
  food: 3,
};

export function searchTourism(query: string, interest: InterestId | null) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const filter = INTERESTS.find(i => i.id === interest);
  return searchIndex
    .filter(item => (filter ? filter.test(item) : true))
    .filter(item => words.every(w => item.haystack.includes(w)))
    .sort((a, b) => {
      // Title matches first, then towns, spots, festivals, food
      const at = words.some(w => a.title.toLowerCase().includes(w)) ? 0 : 1;
      const bt = words.some(w => b.title.toLowerCase().includes(w)) ? 0 : 1;
      return at - bt || TYPE_ORDER[a.type] - TYPE_ORDER[b.type];
    });
}
