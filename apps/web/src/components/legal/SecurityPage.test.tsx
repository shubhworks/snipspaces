import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PrivacyPage } from './PrivacyPage';
import { SecurityPage } from './SecurityPage';

const text = () => document.body.textContent;

describe('SecurityPage', () => {
  it('says what the permission allows and that the server handles the token', () => {
    render(<SecurityPage />);
    expect(text()).toContain('including secret ones');
    expect(text()).toContain('does handle your token and your gists');
    expect(text()).toContain('does not store or log them');
    expect(text()).not.toMatch(/never (see|sees) (your )?(token|gists)/i);
  });

  it('shows how to remove access and report a problem', () => {
    render(<SecurityPage />);
    const href = (name: RegExp) => screen.getByRole('link', { name }).getAttribute('href');
    expect(href(/authorized apps/)).toBe('https://github.com/settings/applications');
    expect(href(/report it privately/i)).toBe(
      'https://github.com/shubhworks/snipspaces/security/advisories/new',
    );
  });
});

describe('PrivacyPage, on revoking access', () => {
  it('does not claim the permission is withdrawn, and links to Security', () => {
    render(<PrivacyPage />);
    expect(text()).not.toContain('withdraws');
    expect(text()).toContain('cancels this browser’s sign-in token');
    expect(screen.getByRole('link', { name: 'Security page' }).getAttribute('href')).toBe(
      '/security',
    );
  });
});
