/** The Contact page's words about the developer, and the three reasons to write. */
import type { ContactTopic } from '@snipspaces/shared/contact';

export const PROFILE = {
  role: 'Developer of SnipSpaces',
  bio: 'I design and build SnipSpaces, a workspace that makes GitHub Gists easy to organise, search and edit. Questions, ideas and bug reports come straight to me.',
};

export const TOPICS: {
  id: ContactTopic;
  title: string;
  text: string;
  /** Shown in the empty message box. */
  prompt: string;
}[] = [
  {
    id: 'bug',
    title: 'Report a bug',
    text: 'Tell me what you did, what you expected and what happened.',
    prompt: 'What did you do, what did you expect, and what happened instead?',
  },
  {
    id: 'feature',
    title: 'Suggest a feature',
    text: 'Missing something in your gist workflow? I would like to hear it.',
    prompt: 'What would you like SnipSpaces to do, and when would you use it?',
  },
  {
    id: 'privacy',
    title: 'Privacy or abuse',
    text: 'Questions about your data, a complaint, or misuse of the service.',
    prompt: 'What is your question or concern?',
  },
];
