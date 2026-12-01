export const metaPixelId = '1375902409737408';

const productionHosts = ['prophotoacademy.com.ua', 'www.prophotoacademy.com.ua'];

/** The pixel runs only on the production Academy host, never on staging, local or review builds. */
export function metaPixelEnabled(siteUrl = process.env.NEXT_PUBLIC_SITE_URL) {
  if (!siteUrl) return false;
  try {
    const url = new URL(siteUrl);
    return url.protocol === 'https:' && productionHosts.includes(url.hostname);
  } catch {
    return false;
  }
}

/** Meta's standard base code, as supplied by the owner. */
export const metaPixelScript = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');`;

export const metaPixelNoscriptUrl = `https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`;
