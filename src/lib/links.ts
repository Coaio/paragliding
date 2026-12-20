// Outgoing-link tagging so destination sites can see that a visit came from paragliding.app.
// Adds utm_source=paragliding.app&utm_medium=referral (and optionally utm_campaign) to
// external http(s) links. Relative links, anchors, mailto:/tel:, internal links and the
// footer placeholder links (https://www.facebook.com/#) are returned unchanged.

export const UTM_SOURCE = 'paragliding.app';
export const UTM_MEDIUM = 'referral';

const INTERNAL_HOSTS = new Set(['paragliding.app', 'www.paragliding.app']);

function parse(href: string): URL | null {
  if (!/^https?:\/\//i.test(href.trim())) return null;
  try {
    const url = new URL(href.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/** True for absolute http(s) links that point to another site. */
export function isExternalUrl(href: unknown): href is string {
  if (typeof href !== 'string') return false;
  const url = parse(href);
  return url !== null && !INTERNAL_HOSTS.has(url.hostname.toLowerCase());
}

/** Placeholder links such as https://www.facebook.com/# used for unused footer icons. */
function isPlaceholder(href: string, url: URL): boolean {
  return href.trim().endsWith('#') && url.hash === '' && url.search === '';
}

export function tagExternalUrl(href: string, campaign?: string): string {
  if (!isExternalUrl(href)) return href;
  const url = parse(href)!;
  if (isPlaceholder(href, url)) return href;
  const additions: string[] = [];
  if (!url.searchParams.has('utm_source')) additions.push(`utm_source=${UTM_SOURCE}`);
  if (!url.searchParams.has('utm_medium')) additions.push(`utm_medium=${UTM_MEDIUM}`);
  if (campaign && !url.searchParams.has('utm_campaign')) additions.push(`utm_campaign=${encodeURIComponent(campaign)}`);
  if (additions.length === 0) return href;

  // Splice the new parameters into the original string so the author's URL
  // (path, existing query, trailing slash or not) is otherwise left exactly as written.
  const trimmed = href.trim();
  const hashAt = trimmed.indexOf('#');
  const base = hashAt === -1 ? trimmed : trimmed.slice(0, hashAt);
  const hash = hashAt === -1 ? '' : trimmed.slice(hashAt);
  const queryAt = base.indexOf('?');
  const separator = queryAt === -1 ? '?' : queryAt === base.length - 1 ? '' : '&';
  return `${base}${separator}${additions.join('&')}${hash}`;
}

/**
 * rel value for an external link: keeps existing tokens, drops "noreferrer"
 * (which would hide the Referer header) and makes sure "noopener" is present.
 */
export function externalRel(rel: unknown): string {
  const tokens = (Array.isArray(rel) ? rel : String(rel ?? '').split(/\s+/))
    .map((token) => String(token).trim())
    .flatMap((token) => {
      const trimmed = token.trim();
      return trimmed && trimmed.toLowerCase() !== 'noreferrer' ? [trimmed] : [];
    });
  if (!tokens.some((token) => token.toLowerCase() === 'noopener')) tokens.push('noopener');
  return tokens.join(' ');
}

interface HastElement {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
}

interface HastVisitorContext {
  setProperty(node: HastElement, key: string, value: unknown): void;
}

/**
 * Sätteri HAST plugin (Astro 7's default Markdown processor): tags every external
 * <a href> in Markdown content and keeps the Referer header intact
 * (rel without noreferrer, no referrerpolicy="no-referrer").
 */
export const satteriTagExternalLinks = {
  name: 'tag-external-links',
  element: {
    filter: ['a'],
    visit(node: HastElement, ctx: HastVisitorContext) {
      const props = node.properties ?? {};
      const href = props.href;
      if (!isExternalUrl(href)) return;
      ctx.setProperty(node, 'href', tagExternalUrl(href));
      ctx.setProperty(node, 'rel', externalRel(props.rel).split(' '));
      const policy = props.referrerPolicy ?? props.referrerpolicy;
      if (typeof policy === 'string' && /^(no-referrer|same-origin|origin)$/i.test(policy)) {
        ctx.setProperty(node, 'referrerPolicy', null);
      }
    },
  },
};
