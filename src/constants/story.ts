import { mediaUrl } from '@/lib/media/url';

/** Who says a quoted line. Keys match STORY_CHARACTERS so labels and colours stay in one place. */
export type StorySpeaker = 'zarak' | 'zodiak' | 'gorvax' | 'customer' | 'youngCustomer';

export type StoryLine =
  | { kind: 'narration'; text: string }
  | { kind: 'callout'; text: string }
  | { kind: 'quote'; speaker: StorySpeaker; text: string };

/** A menu category featured in a chapter. `label` is the name the story uses when it differs from the menu. */
export type StoryDish = { slug: string; label?: string };

export type StoryChapter = {
  id: string;
  label: string;
  title: string;
  lead?: string;
  image: string;
  alt: string;
  lines: readonly StoryLine[];
  dishes?: readonly StoryDish[];
};

/**
 * Dish names in the story text that become gold tags. `slug` is the matching /menu page;
 * a null slug (no page for it yet) links to the full menu. Longest terms are matched first.
 */
export const STORY_DISH_TAGS: readonly { terms: readonly string[]; slug: string | null }[] = [
  { terms: ['Infused Shawaya'], slug: 'infused-shawaya' },
  { terms: ['Classic Shawaya', 'Shawaya'], slug: 'shawaya' },
  { terms: ['fried chicken'], slug: 'fried-chicken' },
  { terms: ['Can Dessert', 'Boba Beverages', 'canned beverages'], slug: null },
];

export const STORY_SPEAKERS: Record<
  StorySpeaker,
  { name: string; tone: 'lime' | 'teal' | 'neon' | 'muted'; side: 'hero' | 'other'; avatar: string | null }
> = {
  zarak: { name: 'Zarak', tone: 'lime', side: 'hero', avatar: mediaUrl('/story/avatar-zarak.webp') },
  zodiak: { name: 'Zodiak', tone: 'teal', side: 'hero', avatar: mediaUrl('/story/avatar-zodiak.webp') },
  gorvax: { name: 'Gorvax', tone: 'neon', side: 'other', avatar: mediaUrl('/story/avatar-gorvax.webp') },
  customer: { name: 'A customer', tone: 'muted', side: 'other', avatar: null },
  youngCustomer: { name: 'A young customer', tone: 'muted', side: 'other', avatar: null },
};

/** Client's story text. Only typos, grammar and small linking words were changed. *Starred* words are emphasised. */
export const STORY_PROLOGUE = {
  eyebrow: 'Meatverse',
  title: 'Welcome to the world of taste',
  cue: 'Turn the page to explore',
  image: mediaUrl('/story/01-prologue-hd.webp'),
  alt: 'A whole roast shawaya chicken, a crispy chicken burger, a layered can dessert and a boba drink under a starry sky',
  lines: [
    'The world\u2019s first food cart where every dish is part of an epic story \u2014 only at Meatverse.',
    'We\u2019re the first in Dindigul to introduce Classic Shawaya, Infused Shawaya & canned beverages \u2014 only at Meatverse.',
  ],
} as const;

export const STORY_CAST = {
  eyebrow: 'Meatverse',
  title: 'Hygiene. Quality. Taste.',
  lead: 'Our menu tells the story of Meatverse...',
  image: mediaUrl('/story/02-arrival.webp'),
  alt: 'A flying saucer beams Zarak and Zodiak down towards Earth past a comet and the moon while Gorvax watches from the clouds',
  body:
    'In the vastness of space filled with stars, a spaceship travels from the planet Meatverse to Earth. From within emerge two special beings. They have come to Earth to introduce a new dimension of food \u2013 Hygiene, Quality, and Taste. But standing in their way is the villain \u2013 Gorvax. Gorvax wants to drag Earth\u2019s food standards down, while Meatverse celebrates the glory of meat, especially a delicious whole chicken cooked in mild spices.',
  characters: [
    {
      id: 'zarak',
      role: 'Our hero',
      name: 'Zarak',
      image: mediaUrl('/story/character-zarak.webp'),
      alt: 'Zarak, a green alien in a black tech suit with a glowing green waist ring, holding a burger',
    },
    {
      id: 'zodiak',
      role: 'Our heroine',
      name: 'Zodiak',
      image: mediaUrl('/story/character-zodiak.webp'),
      alt: 'Zodiak, a green alien in a dark hooded tech top with a glowing green waist ring',
    },
    {
      id: 'gorvax',
      role: 'The villain',
      name: 'Gorvax',
      image: mediaUrl('/story/character-gorvax.webp'),
      alt: 'Gorvax, a red-skinned alien villain with pointed ears and a high-collared dark red cape, arms crossed',
    },
  ],
} as const;

export const STORY_CHAPTERS: readonly StoryChapter[] = [
  {
    id: 'shawaya-showdown',
    label: 'The Shawaya Showdown',
    title: 'The Shawaya Showdown',
    image: mediaUrl('/story/06-showdown.webp'),
    alt: 'Zarak fires a spice blaster and Zodiak holds up a flaming roast shawaya chicken while Gorvax rages in the fire',
    dishes: [{ slug: 'infused-shawaya' }, { slug: 'shawaya', label: 'Classic Shawaya' }],
    lines: [
      { kind: 'narration', text: 'Zarak and Zodiak came to Earth with one mission \u2013 to bring *real taste* back to food.' },
      { kind: 'narration', text: 'But evil Gorvax had already begun his plan \u2013 removing spices, draining flavor, and making food boring.' },
      { kind: 'narration', text: 'Zarak made the *Infused Shawaya* \u2013 a chicken filled with bold, galactic spices.' },
      { kind: 'narration', text: 'Zodiak made the *Classic Shawaya* \u2013 perfectly seasoned with balanced flavor.' },
      { kind: 'callout', text: 'Gorvax tried to stop them, but their Shawaya was too strong!' },
      { kind: 'narration', text: 'Now, every time you take a bite, you\u2019re helping Meatverse fight blandness!' },
    ],
  },
  {
    id: 'blandness',
    label: 'Blandness has taken over',
    title: 'Blandness has taken over',
    lead: '90% of the world has lost flavor...',
    image: mediaUrl('/story/03-blandness.webp'),
    alt: 'Gorvax looms with crossed arms over a grey city where a family eats dull food while Zarak and Zodiak watch',
    lines: [
      { kind: 'quote', speaker: 'zodiak', text: 'He\u2019s done it. Taste is gone.' },
      { kind: 'quote', speaker: 'zarak', text: 'We can\u2019t give up.' },
    ],
  },
  {
    id: 'defeat-him',
    label: 'We must defeat him',
    title: 'Gorvax has brought blandness to the world!',
    image: mediaUrl('/story/04-defeat.webp'),
    alt: 'Zarak pours spice oil into a pot of spicy sauce over fire while Zodiak lifts crispy fried drumsticks',
    lines: [{ kind: 'quote', speaker: 'zarak', text: 'We must defeat him.' }],
  },
  {
    id: 'bold-comeback',
    label: 'The bold comeback begins',
    title: 'The bold comeback begins',
    image: mediaUrl('/story/05-comeback.webp'),
    alt: 'Zarak and Zodiak lift a glowing crispy fried chicken from a pot while a crowd cheers',
    lines: [{ kind: 'callout', text: 'Bold taste is back!' }],
  },
  {
    id: 'secret-crunch',
    label: 'The secret behind the crunch',
    title: 'The secret behind the crunch',
    lead: 'A Meatverse mission by Zarak & Zodiak \u2013 to create Earth\u2019s best fried chicken!',
    image: mediaUrl('/story/07-crunch.webp'),
    alt: 'Zarak lifts a fryer basket of crispy chicken, Zodiak gives a thumbs up and a customer bites into fried chicken',
    dishes: [{ slug: 'fried-chicken' }],
    lines: [
      { kind: 'quote', speaker: 'zarak', text: 'We need the perfect crunch outside...' },
      { kind: 'quote', speaker: 'zodiak', text: 'Let\u2019s use galaxy-approved marination and space-grade oil.' },
      { kind: 'quote', speaker: 'customer', text: 'Crunch outside... juicy inside... I need more!' },
      { kind: 'narration', text: 'Even villain Gorvax gave up, sniffing the air from far away.' },
    ],
  },
  {
    id: 'new-plan',
    label: 'Gorvax\u2019s new plan',
    title: 'Gorvax\u2019s new plan: dry desserts & dull drinks must rule',
    image: mediaUrl('/story/08-new-plan.webp'),
    alt: 'Gorvax casts a spell over dry cakes and flat drinks while a child enjoys a layered can dessert and Zarak holds a can dessert and a boba drink',
    lines: [
      { kind: 'quote', speaker: 'gorvax', text: 'Let all desserts turn dry... and all drinks lose their fizz!' },
      { kind: 'quote', speaker: 'zarak', text: 'We defeated blandness in chicken... now it\u2019s time for dessert and drinks.' },
      { kind: 'quote', speaker: 'zodiak', text: 'Only one thing can seal the joy \u2014 dessert in a can!' },
      { kind: 'quote', speaker: 'youngCustomer', text: 'Wow! It locks joy in every layer.' },
      { kind: 'quote', speaker: 'gorvax', text: 'Maybe... I was wrong about joy...' },
      { kind: 'callout', text: 'Meatverse Can Dessert & Boba Beverages \u2013 flavor wins again!' },
    ],
  },
] as const;

export const STORY_FINALE = {
  label: 'Finale',
  title: 'Great things take time!',
  image: mediaUrl('/story/09-finale.webp'),
  alt: 'Zarak smiles and offers a can dessert while Gorvax grudgingly tastes it with a spoon and Zodiak holds a boba drink',
} as const;
