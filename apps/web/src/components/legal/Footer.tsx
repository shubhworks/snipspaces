import { SOURCE_URL } from './owner';

export const NOT_AFFILIATED = 'SnipSpaces is not affiliated with GitHub or Microsoft.';

export function Footer() {
  return (
    <footer className="text-xs text-muted">
      <nav aria-label="Legal" className="mb-1 flex flex-wrap justify-center gap-4">
        <a href="/security">Security</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/cookies">Cookies</a>
        <a href="/licenses">Licenses</a>
        <a href="/contact">Contact</a>
        <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">
          Source code
        </a>
      </nav>
      <p>{NOT_AFFILIATED}</p>
    </footer>
  );
}
