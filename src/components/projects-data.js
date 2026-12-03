// Screens, colours and order for the portfolio projects. Text lives in
// translations.js under projects.items, matched by `key`.
//
// Each project is shown the way it is used:
//   phones  – real mobile screens (captured from the live site at 390px),
//             fanned in iPhone frames; the middle one is the main screen
//   desktop – a web screenshot in a browser window, with the main phone over it
//   desktop alone – an internal system: its screen in a browser window, centred
// `color` is the project's own brand colour for its panel; `dark` says the
// text on it is white.
import lpaImage from '../assets/lpa-screen.webp';
import ufsImage from '../assets/ufs-screen.webp';
import sociallabImage from '../assets/sociallab.webp';
import sociallabPricingImage from '../assets/sociallab-pricing.webp';
import ciselImage from '../assets/cisel.webp';
import ciselAdminImage from '../assets/cisel-admin.webp';
import nipaImage from '../assets/nipa.webp';
import ilmamImage from '../assets/ilmam.webp';
import ilmamDashboardImage from '../assets/ilmam-dashboard.webp';
import sociallabM1 from '../assets/screens/sociallab-m1.webp';
import sociallabM2 from '../assets/screens/sociallab-m2.webp';
import sociallabM3 from '../assets/screens/sociallab-m3.webp';
import ilmamM1 from '../assets/screens/ilmam-m1.webp';
import ilmamM2 from '../assets/screens/ilmam-m2.webp';
import ilmamM3 from '../assets/screens/ilmam-m3.webp';
import ciselM1 from '../assets/screens/cisel-m1.webp';
import ciselM2 from '../assets/screens/cisel-m2.webp';
import ciselM3 from '../assets/screens/cisel-m3.webp';
import nipaM1 from '../assets/screens/nipa-m1.webp';
import nipaM2 from '../assets/screens/nipa-m2.webp';
import nipaM3 from '../assets/screens/nipa-m3.webp';
import addadDashboardImage from '../assets/addad-dashboard.webp';
import addadFuelingsImage from '../assets/addad-fuelings.webp';
import addadVehiclesImage from '../assets/addad-vehicles.webp';
import addadM1 from '../assets/screens/addad-m1.webp';
import addadM2 from '../assets/screens/addad-m2.webp';
import addadM3 from '../assets/screens/addad-m3.webp';
import anchorshiftImage from '../assets/anchorshift.webp';
import anchorshiftM1 from '../assets/screens/anchorshift-m1.webp';
import anchorshiftM2 from '../assets/screens/anchorshift-m2.webp';

// A phone screen plus the colour of its top edge, which paints the status bar
// above it so the screenshot sits in the phone as it does on a real iPhone.
const screen = (src, bar = '#ffffff') => ({ src, bar });

// CISEL first, then Ilmam (the owner's order); strong work at both ends.
export const PROJECT_ORDER = ['cisel', 'ilmam', 'sociallab', 'finance', 'nipa', 'addad', 'hrms', 'anchorshift'];

export const PROJECT_MEDIA = {
  sociallab: {
    color: '#3446d8',
    dark: true,
    phones: [screen(sociallabM2), screen(sociallabM1), screen(sociallabM3)],
    gallery: [sociallabImage, sociallabPricingImage],
    address: 'sociallab.ly',
  },
  ilmam: {
    color: '#d7e6fb',
    dark: false,
    phones: [screen(ilmamM1, '#ebf7ff'), screen(ilmamM2), screen(ilmamM3, '#ecf6ff')],
    gallery: [ilmamImage, ilmamDashboardImage],
    address: 'ilmam.ly',
  },
  finance: { color: '#1c2742', dark: true, desktop: lpaImage, gallery: [lpaImage] }, // Passports Authority sign-in screen
  hrms: { color: '#2b3038', dark: true, desktop: ufsImage, gallery: [ufsImage] }, // Judicial Police sign-in screen
  nipa: {
    color: '#ece0c4',
    dark: false,
    desktop: nipaImage,
    phones: [screen(nipaM1, '#03589b')],
    gallery: [nipaImage],
    morePhones: [screen(nipaM2), screen(nipaM3, '#fefcfb')],
    address: 'nipa-system-national-industry-promo.vercel.app',
  },
  addad: {
    color: '#1672ec',
    dark: true,
    desktop: [addadDashboardImage, addadFuelingsImage, addadVehiclesImage],
    phones: [screen(addadM2)],
    gallery: [addadDashboardImage, addadFuelingsImage, addadVehiclesImage],
    morePhones: [screen(addadM1), screen(addadM3)],
    address: 'addad.ly/admin',
  },
  anchorshift: {
    color: '#0b244b',
    dark: true,
    desktop: [anchorshiftImage],
    phones: [screen(anchorshiftM1, '#f9fbfc')],
    gallery: [anchorshiftImage],
    morePhones: [screen(anchorshiftM2, '#f8fafb')],
    address: 'anchorshift.ly',
  },
  cisel: {
    color: '#5b1f2c',
    dark: true,
    phones: [screen(ciselM2), screen(ciselM1, '#0a0a0a'), screen(ciselM3, '#eae3d8')],
    gallery: [ciselImage, ciselAdminImage],
    address: 'cisel.ly',
  },
};

// Hero: one main screen from each live product, fanned.
export const HERO_PHONES = [
  { ...screen(sociallabM1), name: 'SocialLab' },
  { ...screen(ilmamM2), name: 'Ilmam' },
  { ...screen(ciselM1, '#0a0a0a'), name: 'CISEL' },
];
