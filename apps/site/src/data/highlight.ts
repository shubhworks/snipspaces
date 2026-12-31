/** A very small highlighter for the sample code above. It runs while the site is built. */

export interface Token {
  text: string;
  kind: 'plain' | 'comment' | 'string' | 'keyword' | 'number' | 'call';
}

const PATTERN =
  /(^\s*(?:\/\/|#).*$)|('[^']*'|"[^"]*")|\b(import|from|export|function|const|let|return|async|await|for|try|catch|if|throw|server|location|listen|set|echo|git)\b|\b(\d+)\b|([A-Za-z_]\w*)(?=\()/g;

const KINDS = ['comment', 'string', 'keyword', 'number', 'call'] as const;

export function highlight(line: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(PATTERN)) {
    if (match.index > last) tokens.push({ text: line.slice(last, match.index), kind: 'plain' });
    const group = KINDS.findIndex((_, i) => match[i + 1] !== undefined);
    tokens.push({ text: match[0], kind: KINDS[group] ?? 'plain' });
    last = match.index + match[0].length;
  }
  if (last < line.length) tokens.push({ text: line.slice(last), kind: 'plain' });
  return tokens;
}
