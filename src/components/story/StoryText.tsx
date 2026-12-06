import { Fragment } from 'react';

/** Renders story text, turning *starred* phrases into emphasis. */
export function StoryText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, index) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <strong key={index} className="font-semibold text-foreground">
            {part.slice(1, -1)}
          </strong>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
