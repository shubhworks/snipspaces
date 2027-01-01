/** Facts the pages share. */

// The workspace moves to app.snipspaces.dev at the same moment this site goes live. Until then,
// local preview sends people to the address that works today.
export const APP_URL = import.meta.env.DEV
  ? 'https://snipspaces.dev'
  : 'https://app.snipspaces.dev';

// The legal pages still live in the app; they move here before this site goes live.
export const PAGES_URL = import.meta.env.DEV ? 'https://snipspaces.dev' : '';

export const SOURCE_URL = 'https://github.com/shubhworks/snipspaces';
export const OWNER = 'Shubhashish Chakraborty';

// The title carries the words people search for; the headline on the page is the tagline.
export const TITLE = 'SnipSpaces: GitHub Gist Manager with Folders and Search';
export const DESCRIPTION =
  'The missing workspace for GitHub Gists: a free, open source gist manager with folders, full-text search and a code editor, right in your browser.';
