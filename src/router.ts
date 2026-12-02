import type { PageId } from './types';

const PATH_TO_PAGE: Record<string, PageId> = {
  '': 'home',
  'index.html': 'home',
  'story.html': 'story',
  'work.html': 'work',
  'interests.html': 'interests',
  'contact.html': 'contact',
  '404.html': 'not-found'
};

export interface InterceptedNavigation {
  pageId: PageId;
  url: URL;
}

/** Resolves a URL pathname to a known static-entry PageId, or null if external/unknown. */
export function resolvePageIdFromPath(pathname: string): PageId | null {
  const cleanPath = pathname.split('?')[0]?.split('#')[0] ?? pathname;
  const lastSegment = cleanPath.replace(/\/+$/, '').split('/').pop() ?? '';
  return PATH_TO_PAGE[lastSegment] ?? null;
}

/** Determines whether an anchor click should be handled by the client-side router. */
export function shouldInterceptLinkClick(
  event: MouseEvent,
  anchor: HTMLAnchorElement,
  currentLocation: Pick<Location, 'href' | 'origin' | 'pathname'>
): InterceptedNavigation | null {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }

  if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) {
    return null;
  }

  const rawHref = anchor.getAttribute('href');
  if (!rawHref || rawHref.startsWith('#')) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(anchor.href, currentLocation.href);
  } catch {
    return null;
  }

  if (url.origin !== currentLocation.origin) {
    return null;
  }

  if (url.pathname === currentLocation.pathname && url.hash) {
    return null;
  }

  const pageId = resolvePageIdFromPath(url.pathname);
  if (!pageId) {
    return null;
  }

  return { pageId, url };
}
