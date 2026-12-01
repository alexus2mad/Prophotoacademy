// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { metaPixelEnabled } from '@/lib/meta-pixel';

const nav = vi.hoisted(() => ({ path: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.path }));
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }));
vi.mock('next/font/local', () => ({
  default: () => ({ variable: 'font-test', className: 'font-test' }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  delete window.fbq;
});

describe('Meta Pixel production gate', () => {
  it('runs only on the production Academy hosts', () => {
    expect(metaPixelEnabled('https://prophotoacademy.com.ua')).toBe(true);
    expect(metaPixelEnabled('https://www.prophotoacademy.com.ua/')).toBe(true);
    expect(metaPixelEnabled('https://staging.prophotoacademy.com.ua')).toBe(false);
    expect(metaPixelEnabled('http://127.0.0.1:3000')).toBe(false);
    expect(metaPixelEnabled('https://prophoto.github.io/web')).toBe(false);
    expect(metaPixelEnabled('http://prophotoacademy.com.ua')).toBe(false);
    expect(metaPixelEnabled('')).toBe(false);
    expect(metaPixelEnabled(undefined)).toBe(false);
  });
});

async function layoutMarkup(site: string) {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', site);
  const { default: RootLayout } = await import('@/app/layout');
  return renderToStaticMarkup(await RootLayout({ children: createElement('main', null, 'x') }));
}

describe('root layout pixel markup', () => {
  it('puts the pixel in the production head with a no-script fallback', async () => {
    const html = await layoutMarkup('https://prophotoacademy.com.ua');
    const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));
    expect(head).toContain("fbq('init', '1375902409737408')");
    expect(head).toContain("fbq('track', 'PageView')");
    expect(head).toContain('https://connect.facebook.net/en_US/fbevents.js');
    expect(html).toContain(
      'https://www.facebook.com/tr?id=1375902409737408&amp;ev=PageView&amp;noscript=1',
    );
  });

  it('leaves staging and local pages without any Meta code', async () => {
    for (const site of ['https://staging.prophotoacademy.com.ua', 'http://127.0.0.1:3000']) {
      const html = await layoutMarkup(site);
      expect(html).not.toContain('fbq');
      expect(html).not.toContain('facebook.com');
    }
  });
});

describe('client-side page views', () => {
  it('skips the first page and records one PageView per path change', async () => {
    const { MetaPixelPageView } = await import(
      '@/components/behaviors/MetaPixelPageView/MetaPixelPageView'
    );
    const fbq = vi.fn();
    window.fbq = fbq;
    Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true);
    const root = createRoot(document.createElement('div'));
    nav.path = '/';
    await act(async () => root.render(createElement(MetaPixelPageView)));
    expect(fbq).not.toHaveBeenCalled();
    nav.path = '/courses';
    await act(async () => root.render(createElement(MetaPixelPageView)));
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith('track', 'PageView');
    await act(async () => root.render(createElement(MetaPixelPageView)));
    expect(fbq).toHaveBeenCalledTimes(1);

    delete window.fbq;
    nav.path = '/food-product-photography';
    await act(async () => root.render(createElement(MetaPixelPageView)));
    await act(async () => root.unmount());
  });
});
