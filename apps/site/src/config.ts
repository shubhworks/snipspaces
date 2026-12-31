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

export const TITLE = 'SnipSpaces: a code editor workspace for GitHub Gists';
export const DESCRIPTION =
  'Organize GitHub Gists into folders, search inside every file and edit them in a real code editor. Free and open source. Your gists stay on GitHub.';
