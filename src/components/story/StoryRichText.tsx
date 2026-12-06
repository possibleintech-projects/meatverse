import { Fragment } from 'react';
import { CharacterChip, DishTag } from '@/components/story/StoryTags';
import { ROUTES, categoryPath } from '@/constants/routes';
import { STORY_DISH_TAGS, STORY_SPEAKERS, type StorySpeaker } from '@/constants/story';

const CHARACTERS: readonly StorySpeaker[] = ['zarak', 'zodiak', 'gorvax'];

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const DISH_LINKS = new Map(
  STORY_DISH_TAGS.flatMap((tag) => tag.terms.map((term) => [term.toLowerCase(), tag.slug ? categoryPath(tag.slug) : ROUTES.menu] as const)),
);

const CHARACTER_BY_NAME = new Map(CHARACTERS.map((id) => [STORY_SPEAKERS[id].name.toLowerCase(), id] as const));

/** Dish terms first, longest first, so "Infused Shawaya" is never cut short by "Shawaya". */
const TERMS = [...DISH_LINKS.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);
const TOKEN = new RegExp(`\\b(${[...TERMS, ...CHARACTERS.map((id) => STORY_SPEAKERS[id].name)].join('|')})\\b`, 'i');

/**
 * Story narration with names picked out: characters become chips, dishes become gold menu tags,
 * and any other *starred* phrase is plain emphasis. Not used inside chat bubbles.
 */
export function StoryRichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, index) => {
        if (part.startsWith('*') && part.endsWith('*')) {
          const inner = part.slice(1, -1);
          const href = DISH_LINKS.get(inner.toLowerCase());
          return href ? (
            <DishTag key={index} label={inner} href={href} />
          ) : (
            <strong key={index} className="font-semibold text-foreground">
              {inner}
            </strong>
          );
        }
        return (
          <Fragment key={index}>
            {part.split(TOKEN).map((piece, i) => {
              if (i % 2 === 0) return piece ? <Fragment key={i}>{piece}</Fragment> : null;
              const dishHref = DISH_LINKS.get(piece.toLowerCase());
              if (dishHref) return <DishTag key={i} label={piece} href={dishHref} />;
              const speaker = CHARACTER_BY_NAME.get(piece.toLowerCase());
              return speaker ? <CharacterChip key={i} speaker={speaker} label={piece} /> : piece;
            })}
          </Fragment>
        );
      })}
    </>
  );
}
