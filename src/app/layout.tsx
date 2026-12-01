import type { LayoutProps } from '@/app/types';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { draftMode } from 'next/headers';
import { PreviewBanner } from '@/components/organisms/PreviewBanner/PreviewBanner';
import { PhotographyMotion } from '@/components/behaviors/PhotographyMotion/PhotographyMotion';
import { MetaPixelPageView } from '@/components/behaviors/MetaPixelPageView/MetaPixelPageView';
import { metaPixelEnabled, metaPixelNoscriptUrl, metaPixelScript } from '@/lib/meta-pixel';
import { socialMetadata } from '@/lib/social-images/metadata';
import { siteUrl } from '@/lib/seo/urls';
import './design-system.css';
import './academy-theme.css';
import './ecosystem.css';
import './learning.css';
import './lesson-typography.css';
import './lesson-images.css';
import './course-authoring.css';
import './academy-editorial.css';
import './ecosystem-home.css';
import './academy-design-home.css';
import './academy-ui.css';
import './studio-design.css';
import './inline-galleries.css';
const manrope = localFont({
  src: [
    { path: './fonts/manrope-0.woff2', weight: '400', style: 'normal' },
    { path: './fonts/manrope-1.woff2', weight: '500', style: 'normal' },
    { path: './fonts/manrope-2.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-manrope',
  display: 'swap',
});
const kyiv = localFont({
  src: [
    { path: './fonts/kyivtype-regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/kyivtype-medium.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-display',
  display: 'swap',
});
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl('/')),
  title: 'ProPhoto',
  icons: {
    icon: [
      { url: '/brand/prophoto-icon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/brand/prophoto-icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: { url: '/brand/prophoto-apple-icon.png', sizes: '180x180', type: 'image/png' },
  },
  ...socialMetadata('/'),
};
export default async function RootLayout({ children }: LayoutProps) {
  const preview = (await draftMode()).isEnabled;
  const pixel = metaPixelEnabled();
  return (
    <html
      lang="uk"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${kyiv.variable}`}
    >
      {pixel && (
        <head>
          <script id="meta-pixel" dangerouslySetInnerHTML={{ __html: metaPixelScript }} />
        </head>
      )}
      <body>
        {pixel && (
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              alt=""
              src={metaPixelNoscriptUrl}
            />
          </noscript>
        )}
        <a className="skip-link" href="#main">
          Перейти до вмісту
        </a>
        {preview && <PreviewBanner />}
        {children}
        <PhotographyMotion />
        {pixel && <MetaPixelPageView />}
      </body>
    </html>
  );
}
