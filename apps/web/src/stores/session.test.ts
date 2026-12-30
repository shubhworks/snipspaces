import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSessionStore } from './session';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sign out and revoke', () => {
  it('says only this token was cancelled, and where to remove the app', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ revoked: true }), {
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );
    await useSessionStore.getState().signOut({ revoke: true });
    expect(useSessionStore.getState().state).toEqual({
      status: 'anonymous',
      notice:
        'Signed out. This browser’s sign-in token was cancelled on GitHub. To remove SnipSpaces completely, open GitHub Settings → Applications.',
    });
  });
});
