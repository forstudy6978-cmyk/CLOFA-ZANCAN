import { BandVariant } from '../three/WatchModelBuilder';
import studyCaseImg from '../assets/images/case_presentation_macro_1795544035684.jpg';

export interface WatchModel {
  id: string;
  name: string;
  collection: string;
  subtitle: string;
  caseFinish: string;
  dialArchitecture: string;
  visibleComplications: string;
  strapStyle: string;
  description: string;
  image: string;
  featured?: boolean;
}

export interface BandOption {
  id: BandVariant;
  label: string;
  shortLabel: string;
  note: string;
}

export const BAND_OPTIONS: BandOption[] = [
  {
    id: 'woven',
    label: 'Black Textured Woven Strap',
    shortLabel: 'Woven Strap',
    note: 'Default configuration · Matching 3D strap & studio photography',
  },
  {
    id: 'steel',
    label: 'Brushed Steel Link Bracelet',
    shortLabel: 'Steel Bracelet',
    note: '3D bracelet configuration · Studio photos show default woven strap',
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
    id: 'watch-future-57',
    name: 'Rose-Gold Skeleton Chronograph',
    collection: 'Featured Concept',
    subtitle: 'Openworked Dial & Woven Strap',
    caseFinish: 'Brushed & Polished Rose-Gold Tone Case, Fluted Crown & Dual Pushers',
    dialArchitecture: 'Openworked Skeleton Dial with Black Minute Track & Baton Markers',
    visibleComplications: 'Twin Chronograph Subdials & 6-o’clock Openworked Balance Cage',
    strapStyle: 'Black Textured Woven Strap',
    description:
      'A portfolio timepiece concept pairing a sculpted rose-gold tone chronograph case, openworked skeleton dial, and black textured woven strap.',
    image: '/assets/extracted/hero-watch.png',
    featured: true,
  },
  {
    id: 'new-collection-macro',
    name: 'Openworked Movement Study',
    collection: 'Macro Study',
    subtitle: 'Exposed Mechanical Gear Train',
    caseFinish: 'Satin-Brushed Rose-Gold Tone Bezel & Fluted Crown',
    dialArchitecture: 'Dark Brushed Mainplate with Exposed Silver & Gold Gear Train',
    visibleComplications: 'Openworked Balance Assembly & Fine Minute Track',
    strapStyle: 'Black Textured Woven Strap',
    description:
      'A close-up study of the dark skeletonized mainplate, rose-gold bridges, fluted crown, and openworked gear train.',
    image: '/assets/extracted/collection-watch.png',
  },
  {
    id: 'atelier-case-study',
    name: 'Sculpted Case & Lug Profile',
    collection: 'Case Study',
    subtitle: 'Lateral Case & Strap Study',
    caseFinish: 'Sculpted Rose-Gold Tone Case Profile & Integrated Lugs',
    dialArchitecture: 'Openworked Dial Framed Beneath a Curved Crystal',
    visibleComplications: 'Exposed Skeleton Bridges & Central Pinion Stack',
    strapStyle: 'Black Textured Woven Strap on Display Cushion',
    description:
      'A lateral presentation of the sculpted rose-gold tone case profile, integrated lugs, and openworked dial geometry.',
    image: studyCaseImg,
  },
];

export const ATELIER_SERVICES: AtelierService[] = [
  {
    id: 'movement-inspection',
    title: 'Movement Architecture Study',
    scope: 'Visual Layout',
    description:
      'Detailed visual breakdown of the openworked bridges, gear train layers, and 6-o’clock balance cage.',
  },
  {
    id: 'case-finishing',
    title: 'Case & Bezel Proportions',
    scope: 'Surface Finish',
    description:
      'Contrast between brushed rose-gold tone flanks, polished bevels, fluted crown, and dual pushers.',
  },
  {
    id: 'strap-fitting',
    title: 'Woven Strap & Band Options',
    scope: 'Band Pairing',
    description:
      'Default black textured woven strap fitted between integrated lugs, plus an alternate steel bracelet preview in the 3D viewer.',
  },
  {
    id: 'concept-dossier',
    title: 'Portfolio Concept Dossier',
    scope: 'Fictional Showcase',
    description:
      'Interactive front-end case study built for portfolio presentation—not offered for commercial manufacture or sale.',
  },
];

