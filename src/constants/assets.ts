import { mediaUrl } from '@/lib/media/url';

export const ASSETS = {
  /** Inter (SIL OFL, see public/fonts/inter/OFL.txt), embedded in admin PDFs for the ₹ sign. */
  fonts: {
    regular: '/fonts/inter/Inter-Regular.ttf',
    bold: '/fonts/inter/Inter-Bold.ttf',
  },
  brand: {
    mark: '/brand/logo-mark.webp',
    /** Transparent alien-and-ring mark for the browser tab and home screen icon. */
    icon: '/brand/favicon.png',
    markSpin: '/brand/logo-mark-spin.webp',
    /** PossibleInTech agency logo (footer credit). */
    pitLogo: '/brand/pit-logo.png',
  },
  menu: {
    wingStorm: mediaUrl('/menu-boards/wing-storm.webp'),
    popBlast: mediaUrl('/menu-boards/pop-blast.webp'),
    cometLollipop: mediaUrl('/menu-boards/comet-lollipop.webp'),
    zinger: mediaUrl('/menu-boards/zinger.webp'),
    friedChicken: mediaUrl('/menu-boards/fried-chicken.webp'),
    tendernauts: mediaUrl('/menu-boards/tendernauts.webp'),
    nashville: mediaUrl('/menu-boards/nashville.webp'),
    shawaya: mediaUrl('/menu-boards/shawaya.webp'),
    infusedShawaya: mediaUrl('/menu-boards/infused-shawaya.webp'),
  },
  dishes: {
    wingStorm: mediaUrl('/dishes/wing-storm.webp'),
    popBlast: mediaUrl('/dishes/pop-blast.webp'),
    cometLollipop: mediaUrl('/dishes/comet-lollipop.webp'),
    zinger: mediaUrl('/dishes/zinger.webp'),
    friedChicken: mediaUrl('/dishes/fried-chicken.webp'),
    tendernauts: mediaUrl('/dishes/tendernauts.webp'),
    nashville: mediaUrl('/dishes/nashville.webp'),
    shawaya: mediaUrl('/dishes/shawaya.webp'),
    infusedShawaya: mediaUrl('/dishes/infused-shawaya.webp'),
  },
  /** AI food photos on black and red neon. The posters above stay for the lightboxes. */
  photos: {
    wingStorm: mediaUrl('/generated/menu/wing-storm.webp'),
    popBlast: mediaUrl('/generated/menu/pop-blast.webp'),
    cometLollipop: mediaUrl('/generated/menu/comet-lollipop.webp'),
    zinger: mediaUrl('/generated/menu/zinger.webp'),
    friedChicken: mediaUrl('/generated/menu/fried-chicken.webp'),
    tendernauts: mediaUrl('/generated/menu/tendernauts.webp'),
    nashville: mediaUrl('/generated/menu/nashville.webp'),
    shawaya: mediaUrl('/generated/menu/shawaya.webp'),
    infusedShawaya: mediaUrl('/generated/menu/infused-shawaya.webp'),
  },
  about: {
    hero: mediaUrl('/about/hero.webp'),
    passion: mediaUrl('/about/passion.webp'),
    difference: mediaUrl('/about/difference.webp'),
    customers: mediaUrl('/about/customers.webp'),
    closing: mediaUrl('/about/closing.webp'),
  },
  hero: {
    scene: mediaUrl('/generated/hero-scene.webp'),
    burger: mediaUrl('/generated/hero-burger.webp'),
  },
  clips: {
    wings: { video: mediaUrl('/generated/clips/wings.mp4'), poster: mediaUrl('/generated/clips/wings.webp') },
    zinger: { video: mediaUrl('/generated/clips/zinger.mp4'), poster: mediaUrl('/generated/clips/zinger.webp') },
    popBlast: { video: mediaUrl('/generated/clips/pop-blast.mp4'), poster: mediaUrl('/generated/clips/pop-blast.webp') },
    shawaya: { video: mediaUrl('/generated/clips/shawaya.mp4'), poster: mediaUrl('/generated/clips/shawaya.webp') },
  },
} as const;
