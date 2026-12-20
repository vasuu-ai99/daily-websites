import { IMAGES } from '../assets/images';

export interface DrinkItem {
  id: string;
  titleLines: [string, string];
  fullTitle: string;
  bgWordSingleLine: string;
  description: string;
  image: string;
  thumbnailImage: string;
  alt: string;
  accentHex: string;
  accentSoft: string;
  bgTintCenter: string;
  bgTintOuter: string;
  glowColor: string;
  borderActive: string;
  bgWordStroke: string;
  bgWordFill: string;
  thumbnailBg: string;
  objectPosition?: string;
  photo: string;
  price: string;
}

export const DRINKS: DrinkItem[] = [
  {
    id: 'iced-latte',
    titleLines: ['Iced Latte &', 'Double Espresso'],
    fullTitle: 'Iced Latte & Double Espresso',
    bgWordSingleLine: 'Iced Latte Espresso',
    description:
      'Two shots of house espresso poured over fresh milk and clear ice, silky, balanced and gently sweet.',
    image: IMAGES.latte_cutout,
    thumbnailImage: IMAGES.latte_thumb,
    alt: 'Tall clear iced cup with double espresso swirling through fresh milk and clear ice',
    accentHex: '#D8BC98',
    accentSoft: 'rgba(216, 188, 152, 0.2)',
    bgTintCenter: 'rgba(138, 92, 54, 0.22)',
    bgTintOuter: 'rgba(26, 17, 11, 0.35)',
    glowColor: 'rgba(196, 148, 98, 0.2)',
    borderActive: '#DEC39B',
    bgWordStroke: 'rgba(245, 239, 230, 0.055)',
    bgWordFill: 'rgba(245, 239, 230, 0.032)',
    thumbnailBg: '#19120D',
    objectPosition: 'center 52%',
    photo: IMAGES.latte_photo,
    price: '₹240',
  },
  {
    id: 'iced-mocha',
    titleLines: ['Iced Chocolate &', 'Dark Cocoa'],
    fullTitle: 'Iced Chocolate & Dark Cocoa',
    bgWordSingleLine: 'Iced Chocolate',
    description:
      '70% single-origin cocoa melted into cold milk, finished with shaved chocolate and a velvet texture.',
    image: IMAGES.chocolate_cutout,
    thumbnailImage: IMAGES.mocha_thumb,
    alt: 'Tall clear iced cup with dark cocoa swirling into cold milk under whipped cream and shaved chocolate',
    accentHex: '#C28E68',
    accentSoft: 'rgba(194, 142, 104, 0.2)',
    bgTintCenter: 'rgba(102, 56, 32, 0.26)',
    bgTintOuter: 'rgba(22, 13, 9, 0.4)',
    glowColor: 'rgba(154, 92, 56, 0.22)',
    borderActive: '#CFA078',
    bgWordStroke: 'rgba(230, 205, 185, 0.055)',
    bgWordFill: 'rgba(225, 195, 170, 0.03)',
    thumbnailBg: '#160E09',
    objectPosition: 'center 46%',
    photo: IMAGES.mocha_photo,
    price: '₹280',
  },
  {
    id: 'iced-matcha',
    titleLines: ['Iced Matcha &', 'Ceremonial Green'],
    fullTitle: 'Iced Matcha & Ceremonial Green',
    bgWordSingleLine: 'Ceremonial Matcha',
    description:
      'Stone-ground ceremonial matcha whisked to a bright, creamy green and layered over milk and ice.',
    image: IMAGES.matcha_cutout,
    thumbnailImage: IMAGES.matcha_thumb,
    alt: 'Tall clear iced cup with vibrant green ceremonial matcha layered over milk and ice',
    accentHex: '#9AC084',
    accentSoft: 'rgba(154, 192, 132, 0.2)',
    bgTintCenter: 'rgba(62, 104, 48, 0.24)',
    bgTintOuter: 'rgba(12, 22, 11, 0.35)',
    glowColor: 'rgba(116, 168, 92, 0.2)',
    borderActive: '#B5D19F',
    bgWordStroke: 'rgba(210, 232, 198, 0.055)',
    bgWordFill: 'rgba(195, 222, 180, 0.03)',
    thumbnailBg: '#0E140B',
    objectPosition: 'center 46%',
    photo: IMAGES.matcha_photo,
    price: '₹260',
  },
  {
    id: 'iced-tea',
    titleLines: ['Iced Tea &', 'Sicilian Lemon'],
    fullTitle: 'Iced Tea & Sicilian Lemon',
    bgWordSingleLine: 'Black Tea Lemon',
    description:
      'Cold-steeped black tea with fresh lemon and a hint of mint, crisp, clean and endlessly refreshing.',
    image: IMAGES.tea_cutout,
    thumbnailImage: IMAGES.tea_thumb,
    alt: 'Tall clear iced cup with glowing amber black tea, pressed lemon slices, and clear ice cubes',
    accentHex: '#E5AE58',
    accentSoft: 'rgba(229, 174, 88, 0.22)',
    bgTintCenter: 'rgba(186, 108, 28, 0.22)',
    bgTintOuter: 'rgba(28, 16, 7, 0.35)',
    glowColor: 'rgba(224, 146, 48, 0.22)',
    borderActive: '#E9BC6F',
    bgWordStroke: 'rgba(245, 218, 172, 0.06)',
    bgWordFill: 'rgba(240, 206, 148, 0.032)',
    thumbnailBg: '#191008',
    objectPosition: 'center 50%',
    photo: IMAGES.tea_photo,
    price: '₹220',
  },
];
