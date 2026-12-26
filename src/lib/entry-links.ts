import type { Entry } from './content';

export interface EntryLinks {
  site?: string;
  appStore?: string;
  googlePlay?: string;
}

/** The entry's main outgoing links, read from its Markdown body. */
export function entryLinks(entry: Entry): EntryLinks {
  const body = entry.body ?? '';
  const appStore = body.match(/https:\/\/apps\.apple\.com\/[^)\s]+/)?.[0];
  const googlePlay = body.match(/https:\/\/play\.google\.com\/[^)\s]+/)?.[0];
  // Official links sit on a line of their own. Applications end with theirs; tutorials start with it.
  const own = [...body.matchAll(/^\[[^\]]+\]\((https?:\/\/[^)\s]+)\)$/gm)]
    .map((match) => match[1])
    .filter((url) => url !== appStore && url !== googlePlay);
  const site = entry.collection === 'applications' ? own.at(-1) : own[0];
  return { site, appStore, googlePlay };
}
