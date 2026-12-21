import type { Entry } from './content';

export type Platform = 'ios' | 'android' | 'web';

export const PLATFORMS: readonly { id: Platform; label: string }[] = [
  { id: 'ios', label: 'iOS' },
  { id: 'android', label: 'Android' },
  { id: 'web', label: 'Web' },
];

const OS_LABEL: Record<Platform, string> = {
  ios: 'iOS',
  android: 'Android',
  web: 'Web browser',
};

/**
 * Platforms an application runs on, derived from its tags plus store links and
 * explicit platform statements in its own text. Tutorials have no platform.
 */
export function entryPlatforms(entry: Entry): Platform[] {
  if (entry.collection !== 'applications') return [];
  const found = new Set<Platform>();
  const tags = entry.data.tags.map((tag) => tag.toLowerCase());
  const text = [entry.data.description, entry.body ?? ''].join('\n');

  if (tags.includes('ios') || /apps\.apple\.com|itunes\.apple\.com/i.test(text)) found.add('ios');
  if (tags.includes('android') || /play\.google\.com/i.test(text)) found.add('android');
  if (tags.includes('web')) found.add('web');

  // Explicit statements in the entry text, e.g. "a VLSafe app for iOS and Android".
  if (/\bapp for iOS\b|\biOS and Android\b/i.test(text) && !/does not run on iOS/i.test(text)) {
    found.add('ios');
  }

  return PLATFORMS.map((p) => p.id).filter((id) => found.has(id));
}

export function operatingSystems(entry: Entry): string[] {
  return entryPlatforms(entry).map((id) => OS_LABEL[id]);
}

/** Lowercase text used by the client-side search. */
export function searchText(entry: Entry): string {
  const platforms = entryPlatforms(entry);
  const words = platforms.flatMap((p) => (p === 'ios' ? ['ios', 'iphone', 'ipad'] : [p]));
  return [
    entry.data.title,
    entry.data.description,
    ...entry.data.tags,
    'category' in entry.data ? String(entry.data.category) : '',
    entry.collection,
    ...words,
  ]
    .join(' ')
    .toLowerCase();
}
