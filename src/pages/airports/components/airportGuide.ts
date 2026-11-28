import { LucideIcon, MapPinIcon, RouteIcon, ShipIcon } from 'lucide-react';

import { Photo, photos } from '@/data/photos';

export interface TransferStep {
  icon: LucideIcon;
  title: string;
  detail: string;
}

export interface AirportGuide {
  /** Short place name: "Kalibo", "Caticlan" */
  short: string;
  /** Where it is: "Caticlan, Malay" */
  place: string;
  /** One line on why you'd pick it */
  blurb: string;
  /** Figma "From the airport": airport → jetty → boat → hotel */
  toBoracay: TransferStep[];
  photo: Photo;
}

const boatAndTrike: TransferStep[] = [
  {
    icon: ShipIcon,
    title: 'Boat to Cagban Port, Boracay',
    detail: 'Short crossing',
  },
  {
    icon: MapPinIcon,
    title: 'E-trike to your hotel',
    detail: 'Along the main road',
  },
];

export const airportGuides: Record<string, AirportGuide> = {
  caticlan: {
    short: 'Caticlan',
    place: 'Caticlan, Malay',
    blurb: 'Closest to Boracay: minutes from Caticlan Jetty Port',
    toBoracay: [
      {
        icon: RouteIcon,
        title: 'Tricycle or shuttle to Caticlan Jetty Port',
        detail: 'A few minutes',
      },
      ...boatAndTrike,
    ],
    photo: photos['malay-3'],
  },
  kalibo: {
    short: 'Kalibo',
    place: 'Kalibo',
    blurb:
      'More flights, incl. international; about 1.5–2 hours by road to Caticlan',
    toBoracay: [
      {
        icon: RouteIcon,
        title: 'Bus or van to Caticlan Jetty Port',
        detail: 'About 1.5–2 hours',
      },
      ...boatAndTrike,
    ],
    photo: photos['klo-1'],
  },
};

/** Order on the Getting here page (Figma: Caticlan first). */
export const AIRPORT_ORDER = ['caticlan', 'kalibo'];

/** Airport picked by default: Kalibo has the most flights. */
export const DEFAULT_AIRPORT = 'kalibo';
