import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer } from './Footer';

describe('Footer', () => {
  it('links to the Security page', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'Security' }).getAttribute('href')).toBe('/security');
  });

  it('links to the public source code in a new tab', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: 'Source code' });
    expect(link.getAttribute('href')).toBe('https://github.com/shubhworks/snipspaces');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
