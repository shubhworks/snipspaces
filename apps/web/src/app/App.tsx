import { AUTH_ERROR_MESSAGES, isAuthErrorCode } from '@snipspaces/shared/api-types';
import { useEffect, useState } from 'react';
import { LoginScreen } from '@/components/login/LoginScreen';
import { Workbench } from '@/components/workbench/Workbench';
import { followSignOutFromOtherTabs } from '@/features/sign-out';
import { goTo, SITE_ORIGIN, SITE_PAGES } from '@/features/site-pages';
import { useSessionStore } from '@/stores/session';

/** Reads `?auth_error=` once and removes it from the address bar. */
function useAuthError(): string | undefined {
  const [message] = useState(() => {
    const code = new URLSearchParams(window.location.search).get('auth_error');
    if (code === null) return undefined;
    return isAuthErrorCode(code) ? AUTH_ERROR_MESSAGES[code] : 'Sign-in failed. Please try again.';
  });
  useEffect(() => {
    if (message !== undefined) window.history.replaceState(null, '', window.location.pathname);
  }, [message]);
  return message;
}

function DesktopOnlyNotice() {
  return (
    <div className="fixed inset-0 z-[100] hidden flex-col items-center justify-center gap-2 bg-editor p-8 text-center text-editor-fg max-[899px]:flex">
      <p className="text-lg">SnipSpaces works best on a wider screen.</p>
      <p className="text-muted">Try a larger window or a desktop browser.</p>
    </div>
  );
}

function Shell() {
  const state = useSessionStore((s) => s.state);
  const load = useSessionStore((s) => s.load);
  const authError = useAuthError();

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => followSignOutFromOtherTabs(), []);

  switch (state.status) {
    case 'loading':
      return (
        <div aria-busy="true" aria-label="Loading SnipSpaces" className="flex h-full">
          <div className="h-full w-12 bg-activitybar" />
          <div className="h-full w-[300px] bg-sidebar" />
          <div className="h-full flex-1 bg-editor" />
        </div>
      );
    case 'anonymous':
      return <LoginScreen error={authError} notice={state.notice} />;
    case 'error':
      return <LoginScreen error={`${state.message} Reload the page to try again.`} />;
    case 'authenticated':
      return <Workbench user={state.user} />;
  }
}

/** An address that the home site answers, which this server does not have. */
function OnTheHomeSite({ path }: { path: string }) {
  const address = `${SITE_ORIGIN}${path}`;
  useEffect(() => {
    // Never onto the address we are already at: that would go round for ever.
    if (window.location.origin !== SITE_ORIGIN) goTo(address);
  }, [address]);
  return (
    <main className="p-8">
      <a href={address} className="underline">
        Continue to {address}
      </a>
    </main>
  );
}

export function App() {
  const { pathname } = window.location;
  if (SITE_PAGES.has(pathname)) return <OnTheHomeSite path={pathname} />;
  return (
    <>
      <DesktopOnlyNotice />
      <Shell />
    </>
  );
}
