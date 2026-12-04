import { describe, expect, it } from 'vitest';
import { resolvePageIdFromPath, shouldInterceptLinkClick } from '../../src/router';

describe('SPA router helpers', () => {
  it('UT-13: resolves all static HTML entry paths to PageIds', () => {
    expect(resolvePageIdFromPath('/')).toBe('home');
    expect(resolvePageIdFromPath('/index.html')).toBe('home');
    expect(resolvePageIdFromPath('/subpath/story.html')).toBe('story');
    expect(resolvePageIdFromPath('/work.html')).toBe('work');
    expect(resolvePageIdFromPath('/interests.html')).toBe('interests');
    expect(resolvePageIdFromPath('/contact.html')).toBe('contact');
    expect(resolvePageIdFromPath('/404.html')).toBe('not-found');
    expect(resolvePageIdFromPath('/resume.pdf')).toBeNull();
  });

  it('UT-14: intercepts plain left-clicks on same-origin page links', () => {
    const anchor = {
      href: 'http://localhost:5173/story.html?lang=ru',
      target: '',
      getAttribute: (name: string) => (name === 'href' ? './story.html?lang=ru' : null),
      hasAttribute: () => false
    } as unknown as HTMLAnchorElement;

    const event = {
      defaultPrevented: false,
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false
    } as MouseEvent;

    const result = shouldInterceptLinkClick(event, anchor, {
      href: 'http://localhost:5173/index.html?lang=ru',
      origin: 'http://localhost:5173',
      pathname: '/index.html'
    });

    expect(result?.pageId).toBe('story');
    expect(result?.url.pathname).toBe('/story.html');
    expect(result?.url.searchParams.get('lang')).toBe('ru');
  });

  it('UT-15: ignores modifier clicks, external origins, and hash-only links', () => {
    const baseLocation = {
      href: 'http://localhost:5173/index.html',
      origin: 'http://localhost:5173',
      pathname: '/index.html'
    };

    const internalAnchor = {
      href: 'http://localhost:5173/work.html',
      target: '',
      getAttribute: () => './work.html',
      hasAttribute: () => false
    } as unknown as HTMLAnchorElement;

    expect(
      shouldInterceptLinkClick(
        { defaultPrevented: false, button: 0, metaKey: false, ctrlKey: true, shiftKey: false, altKey: false } as MouseEvent,
        internalAnchor,
        baseLocation
      )
    ).toBeNull();

    const externalAnchor = {
      href: 'https://github.com/example',
      target: '',
      getAttribute: () => 'https://github.com/example',
      hasAttribute: () => false
    } as unknown as HTMLAnchorElement;

    expect(
      shouldInterceptLinkClick(
        { defaultPrevented: false, button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false } as MouseEvent,
        externalAnchor,
        baseLocation
      )
    ).toBeNull();

    const skipAnchor = {
      href: 'http://localhost:5173/index.html#main-content',
      target: '',
      getAttribute: () => '#main-content',
      hasAttribute: () => false
    } as unknown as HTMLAnchorElement;

    expect(
      shouldInterceptLinkClick(
        { defaultPrevented: false, button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false } as MouseEvent,
        skipAnchor,
        baseLocation
      )
    ).toBeNull();
  });
});
