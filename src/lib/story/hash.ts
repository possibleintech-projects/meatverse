import { STORY_FIRST_ID, isStoryEntryId, storyHashId } from '@/lib/story/entries';

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function onUrlChange() {
  notify();
}

/** The chapter id currently in the URL hash, or the first chapter when there is no hash. */
export function getStoryLocation(): string {
  return storyHashId() ?? STORY_FIRST_ID;
}

export function subscribeStoryLocation(listener: () => void) {
  if (listeners.size === 0 && typeof window !== 'undefined') {
    window.addEventListener('popstate', onUrlChange);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('popstate', onUrlChange);
    }
  };
}

/** Update the hash and notify the reader. Used for clicks; the back button goes through popstate. */
export function setStoryLocation(id: string) {
  if (!isStoryEntryId(id) || typeof window === 'undefined') return;
  if (storyHashId() !== id) {
    window.history.pushState({ story: id }, '', `#${id}`);
  }
  notify();
}
