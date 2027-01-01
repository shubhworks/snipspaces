/**
 * The legal, security and contact pages belong to the home site (apps/site). The live server
 * answers those addresses with them itself; wherever the app gets one instead (development, your
 * own server), it goes on to the home site.
 */
export const SITE_ORIGIN = 'https://snipspaces.dev';

export const SITE_PAGES = new Set([
  '/security',
  '/privacy',
  '/terms',
  '/cookies',
  '/licenses',
  '/contact',
]);

export function goTo(address: string): void {
  window.location.replace(address);
}
