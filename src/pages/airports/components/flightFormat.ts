import {
  AlertTriangleIcon,
  CheckIcon,
  ClockIcon,
  LucideIcon,
  PlaneIcon,
  XCircleIcon,
} from 'lucide-react';

import { parseAeroDataBoxLocal } from '@/lib/flightStatus';

import { NormalizedFlight } from '@/types/flights';

/** "09:10" in Philippine time. */
export function formatClock(value: string | null): string | null {
  const date = parseAeroDataBoxLocal(value);
  if (!date) return null;
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Manila',
  });
}

/** Minutes between scheduled and revised time (positive = late). */
export function delayMinutes(f: NormalizedFlight): number {
  const scheduled = parseAeroDataBoxLocal(f.scheduledLocal);
  const revised = parseAeroDataBoxLocal(f.revisedLocal);
  if (!scheduled || !revised) return 0;
  return Math.round((revised.getTime() - scheduled.getTime()) / 60000);
}

export type StatusTone = 'blue' | 'green' | 'amber' | 'red' | 'grey';

export interface StatusInfo {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

/**
 * Plain-language status with an icon, so it never relies on colour alone
 * (Figma: "Status" pill on the flight board).
 */
export function describeStatus(f: NormalizedFlight): StatusInfo {
  const key = f.status.toLowerCase().replace(/[\s_-]+/g, '');
  const late = delayMinutes(f) >= 15;
  const departure = f.direction === 'departure';

  if (key.startsWith('cancel'))
    return { label: 'Cancelled', tone: 'red', icon: XCircleIcon };
  if (key === 'diverted' || key === 'redirected')
    return { label: 'Diverted', tone: 'red', icon: AlertTriangleIcon };
  if (key === 'arrived' || key === 'landed')
    return { label: 'Landed', tone: 'green', icon: CheckIcon };
  if (key === 'departed' || key === 'enroute')
    return departure
      ? { label: 'Departed', tone: 'green', icon: CheckIcon }
      : { label: 'In the air', tone: 'blue', icon: PlaneIcon };
  if (key === 'approaching')
    return { label: 'Landing soon', tone: 'blue', icon: PlaneIcon };
  if (key === 'delayed' || late)
    return { label: 'Delayed', tone: 'amber', icon: AlertTriangleIcon };
  if (key === 'boarding')
    return { label: 'Boarding', tone: 'blue', icon: PlaneIcon };
  if (key === 'gateclosed')
    return { label: 'Gate closed', tone: 'blue', icon: PlaneIcon };
  if (key === 'checkin')
    return { label: 'Check-in open', tone: 'blue', icon: ClockIcon };
  if ((key === 'expected' || key === 'scheduled') && f.revisedLocal)
    return { label: 'On time', tone: 'green', icon: CheckIcon };
  return { label: 'Scheduled', tone: 'grey', icon: ClockIcon };
}
