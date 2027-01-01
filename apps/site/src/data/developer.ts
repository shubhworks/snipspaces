/** The developer, as the home page shows them. The app's Contact page keeps its own copy. */
import { OWNER } from '../config';

export type Network = 'GitHub' | 'LinkedIn' | 'X' | 'YouTube';

export const DEVELOPER = {
  name: OWNER,
  role: 'Founder and lead developer',
  location: 'India',
  photo: '/team/developer.jpg',
  bio: 'I built SnipSpaces to make GitHub Gists easy to organize, search and edit. Ideas and bug reports come straight to me.',
  website: 'https://shubhashish.me',
  links: [
    {
      label: 'GitHub' as Network,
      handle: '@Shubhashish-Chakraborty',
      url: 'https://github.com/Shubhashish-Chakraborty',
    },
    {
      label: 'LinkedIn' as Network,
      handle: 'Shubhashish Chakraborty',
      url: 'https://www.linkedin.com/in/Shubhashish-Chakraborty',
    },
    { label: 'X' as Network, handle: '@__Shubhashish__', url: 'https://x.com/__Shubhashish__' },
    { label: 'YouTube' as Network, handle: '@shubhdevs', url: 'https://youtube.com/@shubhdevs' },
  ],
};
