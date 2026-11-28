import {
  BedIcon,
  ChurchIcon,
  DropletsIcon,
  FootprintsIcon,
  LandmarkIcon,
  LucideIcon,
  MapPinIcon,
  MountainIcon,
  RouteIcon,
  ShipIcon,
  SparklesIcon,
  TentIcon,
  TicketIcon,
  TreesIcon,
  UserIcon,
  UtensilsIcon,
  WavesIcon,
} from 'lucide-react';

import type { ChipKind, FactIcon } from '@/data/tourism/towns';

export interface KindMeta {
  label: string;
  icon: LucideIcon;
  /** Chip background / text */
  chip: string;
  /** Placeholder gradient (Figma "Photo" stand-ins) */
  gradient: string;
}

/** Figma: type chips and coloured photo stand-ins, one per kind of place. */
export const KIND_META: Record<ChipKind, KindMeta> = {
  beach: {
    label: 'Beach',
    icon: WavesIcon,
    chip: 'bg-[#e0f2fe] text-[#075985]',
    gradient: 'from-[#7dd3fc] to-[#0ea5e9]',
  },
  falls: {
    label: 'Falls',
    icon: DropletsIcon,
    chip: 'bg-[#ecfdf3] text-[#067647]',
    gradient: 'from-[#6ee7b7] to-[#065f46]',
  },
  cave: {
    label: 'Cave',
    icon: MountainIcon,
    chip: 'bg-[#f2f4f7] text-ba-body',
    gradient: 'from-[#64748b] to-[#0f172a]',
  },
  hills: {
    label: 'Hills',
    icon: MountainIcon,
    chip: 'bg-[#f3fee7] text-[#3f6212]',
    gradient: 'from-[#bef264] to-[#3f6212]',
  },
  nature: {
    label: 'Nature',
    icon: TreesIcon,
    chip: 'bg-[#ecfdf3] text-[#067647]',
    gradient: 'from-[#5eead4] to-[#0f766e]',
  },
  river: {
    label: 'River',
    icon: ShipIcon,
    chip: 'bg-[#ecfeff] text-[#0e7490]',
    gradient: 'from-[#67e8f9] to-[#0e7490]',
  },
  heritage: {
    label: 'Heritage',
    icon: ChurchIcon,
    chip: 'bg-[#fef6ee] text-[#b54708]',
    gradient: 'from-[#fcd34d] to-[#b45309]',
  },
  culture: {
    label: 'Culture',
    icon: LandmarkIcon,
    chip: 'bg-[#fef6ee] text-[#b54708]',
    gradient: 'from-[#fcd34d] to-[#b45309]',
  },
  festival: {
    label: 'Festival',
    icon: SparklesIcon,
    chip: 'bg-[#fef6ee] text-ba-rust',
    gradient: 'from-[#fb923c] to-[#db2777]',
  },
  food: {
    label: 'Food',
    icon: UtensilsIcon,
    chip: 'bg-[#fff4ed] text-[#c4320a]',
    gradient: 'from-[#fdba74] to-[#ea580c]',
  },
};

export const FACT_ICONS: Record<FactIcon, LucideIcon> = {
  pin: MapPinIcon,
  ticket: TicketIcon,
  route: RouteIcon,
  guide: UserIcon,
  swim: WavesIcon,
  stay: BedIcon,
  boat: ShipIcon,
  walk: FootprintsIcon,
  camp: TentIcon,
};
