/** Questions people search for. Every answer describes what the code does today. */
export const FAQ: { question: string; answer: string }[] = [
  {
    question: 'What is SnipSpaces?',
    answer:
      'SnipSpaces is a free, open source GitHub Gist manager that runs in your browser. It shows your gists as a file tree with folders and tabs, lets you edit them in a code editor and saves your changes back to GitHub.',
  },
  {
    question: 'How do I organize GitHub Gists into folders?',
    answer:
      'GitHub Gists have no folders of their own. In SnipSpaces, a gist whose description starts with [[Folder]] or [[Folder/Subfolder]] appears in that folder, and you can pick a folder when you create or move a gist. It stays an ordinary gist on GitHub.',
  },
  {
    question: 'Can I search inside my gists?',
    answer:
      'Yes. SnipSpaces keeps a copy of your gists in your browser and searches the contents of every file, not only the names. Press Ctrl+Shift+F, or Cmd+Shift+F on a Mac.',
  },
  {
    question: 'Are secret gists private?',
    answer:
      'No. Secret gists are not listed publicly, but anyone who has the link can read them. Do not keep passwords or keys in any gist. SnipSpaces warns you before saving text that looks like one, though it cannot catch everything.',
  },
  {
    question: 'What can SnipSpaces do with my GitHub account?',
    answer:
      'It asks for one permission, gist: reading, creating, changing, deleting and starring your gists, including secret ones. It cannot see your repositories or your GitHub password.',
  },
  {
    question: 'Do you store my gists?',
    answer:
      'No. SnipSpaces has no database. Your gists pass through our server on the way between your browser and GitHub, and it does not store or log them. Your browser keeps a copy until you sign out.',
  },
  {
    question: 'Is SnipSpaces free?',
    answer: 'Yes. It is free to use, and the code is open source under the GNU AGPL v3.0.',
  },
  {
    question: 'Does it work on a phone?',
    answer:
      'This website does. The workspace itself is built for computers and needs a screen at least 900 pixels wide.',
  },
  {
    question: 'Is SnipSpaces made by GitHub?',
    answer: 'No. SnipSpaces is an independent project, not affiliated with GitHub or Microsoft.',
  },
];
