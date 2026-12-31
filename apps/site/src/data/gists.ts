/** Made-up sample gists for the pictures on the home page. Nothing here is anyone's real gist. */

export interface SampleGist {
  folder: string;
  file: string;
  title: string;
  tag: string;
  language: string;
  /** Two-letter badge and its color, standing in for a file icon. */
  badge: string;
  color: string;
  /** Source, one string per line. */
  code: string[];
}

export const GISTS: SampleGist[] = [
  {
    folder: 'Config',
    file: 'compose.yaml',
    title: 'Local Postgres and Redis',
    tag: '#docker',
    language: 'YAML',
    badge: 'Y',
    color: '#e5484d',
    code: [
      '# Local services for development',
      'services:',
      '  db:',
      "    image: 'postgres:17'",
      "    ports: ['5432:5432']",
      '  cache:',
      "    image: 'redis:8'",
    ],
  },
  {
    folder: 'Config',
    file: 'nginx.conf',
    title: 'nginx reverse proxy',
    tag: '#web',
    language: 'nginx',
    badge: 'N',
    color: '#30a46c',
    code: [
      'server {',
      '  listen 80;',
      '  server_name example.com;',
      '  location / {',
      "    proxy_pass 'http://127.0.0.1:3000';",
      '    proxy_set_header Host $host;',
      '  }',
      '}',
    ],
  },
  {
    folder: 'JavaScript',
    file: 'useDebounce.ts',
    title: 'Debounce hook for React',
    tag: '#react',
    language: 'TypeScript',
    badge: 'TS',
    color: '#3178c6',
    code: [
      "import { useEffect, useState } from 'react';",
      '',
      '// The value, once it has stopped changing',
      'export function useDebounce<T>(value: T, delay = 300) {',
      '  const [debounced, setDebounced] = useState(value);',
      '',
      '  useEffect(() => {',
      '    const timer = setTimeout(() => setDebounced(value), delay);',
      '    return () => clearTimeout(timer);',
      '  }, [value, delay]);',
      '',
      '  return debounced;',
      '}',
    ],
  },
  {
    folder: 'JavaScript',
    file: 'retry.ts',
    title: 'Retry with backoff',
    tag: '#async',
    language: 'TypeScript',
    badge: 'TS',
    color: '#3178c6',
    code: [
      'export async function retry(task, tries = 3) {',
      '  for (let i = 0; ; i++) {',
      '    try {',
      '      return await task();',
      '    } catch (error) {',
      '      if (i + 1 >= tries) throw error;',
      '      await sleep(2 ** i * 500);',
      '    }',
      '  }',
      '}',
    ],
  },
  {
    folder: 'Shell',
    file: 'git-cheatsheet.sh',
    title: 'Git commands I always forget',
    tag: '#git',
    language: 'Shell',
    badge: '>_',
    color: '#f76b15',
    code: [
      '#!/usr/bin/env bash',
      '# Undo the last commit, keep the changes',
      'git reset --soft HEAD~1',
      '',
      '# What is on this branch and not on main?',
      'git log --oneline main..HEAD',
      '',
      '# Delete branches already merged',
      "git branch --merged main | grep -v 'main' | xargs git branch -d",
    ],
  },
  {
    folder: 'Shell',
    file: 'backup.sh',
    title: 'Nightly database backup',
    tag: '#ops',
    language: 'Shell',
    badge: '>_',
    color: '#f76b15',
    code: [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      '',
      '# One file per day, compressed',
      'out="backup-$(date +%F).sql.gz"',
      'pg_dump "$DATABASE_URL" | gzip > "$out"',
      'echo \'Saved\' "$out"',
    ],
  },
];

export const FOLDERS = [...new Set(GISTS.map((gist) => gist.folder))];
