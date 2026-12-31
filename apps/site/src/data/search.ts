/** Searches the sample gists, for the search box on the home page. */
import { GISTS } from './gists';

export interface Hit {
  file: string;
  line: number;
  before: string;
  match: string;
  after: string;
}

export function searchSamples(query: string, limit = 4): Hit[] {
  const needle = query.trim().toLowerCase();
  if (needle === '') return [];
  const hits: Hit[] = [];
  for (const gist of GISTS) {
    for (const [index, line] of gist.code.entries()) {
      const at = line.toLowerCase().indexOf(needle);
      if (at === -1) continue;
      hits.push({
        file: gist.file,
        line: index + 1,
        before: line.slice(0, at).trimStart().slice(-18),
        match: line.slice(at, at + needle.length),
        after: line.slice(at + needle.length),
      });
      break; // one line per file, so more files show
    }
    if (hits.length === limit) break;
  }
  return hits;
}
