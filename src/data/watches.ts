import { BandVariant } from '../three/WatchModelBuilder';
import studyCaseImg from '../assets/images/case_presentation_macro_1795544035684.jpg';
import nocturneHeroImg from '../assets/images/nocturne_squelette_hero.png';
import chronographeRoseImg from '../assets/images/chronographe_rose_watch.png';

export interface WatchModel {
  id: string;
  reference: string;
  name: string;
  collection: string;
  subtitle: string;
  price: string;
  caliber: string;
  powerReserve: string;
  caseFinish: string;
  dialArchitecture: string;
  visibleComplications: string;
  strapStyle: string;
  description: string;
  image: string;
  imageMode: 'cutout' | 'studio';
  featured?: boolean;
}

export interface BandOption {
  id: BandVariant;
  label: string;
  shortLabel: string;
  note: string;
}

export const HERO_WATCH_IMAGE = nocturneHeroImg;

export const BAND_OPTIONS: BandOption[] = [
  {
    id: 'woven',
    label: 'Hand-Stitched Black Alligator & Woven Strap',
    shortLabel: 'Woven / Alligator',
    note: 'Signature configuration · Paired with titanium & bronze lugs',
  },
  {
    id: 'steel',
    label: 'Brushed Grade-5 Titanium Link Bracelet',
    shortLabel: 'Titanium Bracelet',
    note: '3D bracelet configuration · Interactive inspection',
  },
];

export interface AtelierService {
  id: string;
  title: string;
  scope: string;
  description: string;
}

export const WATCH_COLLECTION: WatchModel[] = [
  {
    id: 'nocturne-squelette-i',
    reference: 'REF. CZ-01',
    name: 'Nocturne Squelette',
    collection: 'Signature Caliber',
    subtitle: 'Brushed Anthracite Titanium & Warm Bronze Bridges',
    price: 'From €48,500',
    caliber: 'Calibre CZ-01 Automatic',
    powerReserve: '72 Hours',
    caseFinish: '41mm Satin-Brushed Titanium & Mirror-Beveled Flanks',
    dialArchitecture: 'Multi-Tier Skeletonized Mainplate with Warm Bronze Wheel Train',
    visibleComplications: 'Twin Openworked Barrels & 6-o’clock Free-Sprung Balance',
    strapStyle: 'Hand-Stitched Matte Black Alligator Strap',
    description:
      'Architectural openworking suspended inside a sculpted dark titanium case, revealing golden brass gear trains, ruby chatons, and the star-engraved crown.',
    image: HERO_WATCH_IMAGE,
    imageMode: 'cutout',
    featured: true,
  },
  {
    id: 'chronographe-squelette-ii',
    reference: 'REF. CZ-02',
    name: 'Chronographe d’Or Rose',
    collection: 'Grand Chronographe',
    subtitle: '18k Rose Gold Openworked Dual-Register',
    price: 'From €62,000',
    caliber: 'Calibre CZ-02 Column-Wheel',
    powerReserve: '68 Hours',
    caseFinish: '18k Brushed Rose Gold Case, Dual Pushers & Fluted Crown',
    dialArchitecture: 'Openworked Rose-Gold Bridges Beneath Black Minute Track',
    visibleComplications: 'Twin Exposed Chronograph Registers & 6-o’clock Tourbillon Cage',
    strapStyle: 'Black Textured Technical Woven Strap',
    description:
      'Sculpted 18k rose gold frames a deep anthracite skeletonized dial with twin chronograph registers and an uninterrupted view of the oscillating cage.',
    image: chronographeRoseImg,
    imageMode: 'cutout',
  },
  {
    id: 'atelier-reserve-iii',
    reference: 'REF. CZ-03',
    name: 'Tourbillon Architectural',
    collection: 'Atelier Edition',
    subtitle: 'Hollowed Integrated Lugs & Curved Sapphire',
    price: 'From €54,200',
    caliber: 'Calibre CZ-03 Manual Wind',
    powerReserve: '80 Hours',
    caseFinish: 'Hand-Brushed Rose Gold Lateral Case & Hollowed Lugs',
    dialArchitecture: 'Chamfered Openworked Lattice Framed Under Domed Sapphire',
    visibleComplications: 'Central Pinion Stack & Suspended Escapement Bridge',
    strapStyle: 'Deep Obsidian Woven Calfskin Strap',
    description:
      'A lateral study in light and negative space, pairing hollowed integrated lugs with hand-beveled rose-gold bridges under high-domed sapphire crystal.',
    image: studyCaseImg,
    imageMode: 'studio',
  },
];

export const ATELIER_SERVICES: AtelierService[] = [
  {
    id: 'movement-inspection',
    title: 'Movement Architecture',
    scope: '312 Components',
    description:
      'Every bridge is hand-beveled and satin-grained so light passes cleanly through the gear train and balance wheel.',
  },
  {
    id: 'case-finishing',
    title: 'Case & Bezel Proportions',
    scope: 'Hand-Chamfered',
    description:
      'Alternating vertical brushing and mirror-polished bevels across the bezel, lugs, fluted star crown, and chronograph pushers.',
  },
  {
    id: 'strap-fitting',
    title: 'Strap & Bracelet Craft',
    scope: 'Bespoke Fit',
    description:
      'Hand-stitched matte alligator and textured woven straps contoured flush into sculpted integrated lugs.',
  },
  {
    id: 'private-salon',
    title: 'Private Salon Appointments',
    scope: 'Geneva · Milan',
    description:
      'Individual viewing sessions with master watchmakers to inspect caliber tolerances and custom finishing options.',
  },
];
