/**
 * What signing in lets SnipSpaces do, in plain words. Every statement here describes the code: change
 * it together with the code (D-079). Never say the server cannot see tokens or gists.
 */
import { ContactLink, LegalLayout, Section } from './LegalLayout';
import { COUNTRY, OWNER, SOURCE_URL } from './owner';

export function SecurityPage() {
  return (
    <LegalLayout title="Security">
      <p>
        SnipSpaces asks for access to your gists. This page says what that means, in plain words.
        The code is public, so you do not have to take our word for it.
      </p>

      <Section title="Who runs SnipSpaces">
        <p>
          {OWNER}, an individual developer in {COUNTRY}. The code and the GitHub sign-in app belong
          to the ShubhDEVs Solutions organization on GitHub.
        </p>
      </Section>

      <Section title="What SnipSpaces can do with your account">
        <p>
          It asks for one permission, <code>gist</code>. That allows reading, creating, changing,
          deleting and starring gists, <strong>including secret ones</strong>. GitHub has no
          read-only version of this permission.
        </p>
        <p>
          It cannot see your repositories and never sees your GitHub password. Our server passes on
          only a fixed list of requests: your profile, your request limit and gists.
        </p>
      </Section>

      <Section title="Where your sign-in token goes">
        <ul>
          <li>GitHub gives our server a token when you sign in.</li>
          <li>
            The server encrypts it (AES-256-GCM) into a cookie in your browser. Scripts on the page
            cannot read that cookie.
          </li>
          <li>
            Your browser sends the cookie back with each request. The server opens it to talk to
            GitHub for you. It never saves the token to a disk or a database.
          </li>
          <li>You are signed out if you do not open SnipSpaces for about 30 days.</li>
        </ul>
        <p>
          So our server does handle your token and your gists while passing them between your
          browser and GitHub. It does not store or log them.
        </p>
      </Section>

      <Section title="What is kept, and where">
        <ul>
          <li>Our server has no database and keeps no copy of your gists.</li>
          <li>
            It writes down each request’s method, address path, result and duration, and your
            username when you sign in or out. Never tokens, cookies or file contents. See the{' '}
            <a href="/privacy">Privacy Policy</a>.
          </li>
          <li>
            Your browser keeps your gists (secret ones too), unsaved edits and history, so the app
            opens quickly. Anyone who can use your browser profile can read them. Sign Out deletes
            them.
          </li>
        </ul>
      </Section>

      <Section title="How the site is protected">
        <ul>
          <li>It is served over HTTPS only.</li>
          <li>Only SnipSpaces’ own scripts may run. There are no adverts or trackers.</li>
          <li>Requests that change something are accepted only from SnipSpaces itself.</li>
          <li>Markdown from gists is cleaned before it is shown.</li>
          <li>
            Before a save, it warns you about text that looks like a password or key. It cannot
            catch everything.
          </li>
        </ul>
        <p>GitHub’s “secret” gists are not private: anyone with the link can read them.</p>
      </Section>

      <Section title="What you are still trusting">
        <p>
          You can read the code, and the live site is built from it. But you cannot check from
          outside that our server runs exactly that code, and no outside company has audited it.
        </p>
      </Section>

      <Section title="How to remove access">
        <ul>
          <li>
            <strong>Sign Out</strong> removes the sign-in cookie and the copy of your gists from
            this browser.
          </li>
          <li>
            <strong>Sign Out and Revoke Access</strong> also cancels this browser’s sign-in token at
            GitHub. Other browsers where you signed in are not affected.
          </li>
          <li>
            To remove SnipSpaces completely, open{' '}
            <a
              href="https://github.com/settings/applications"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub’s authorized apps
            </a>{' '}
            and revoke it there. That cancels every token at once.
          </li>
        </ul>
      </Section>

      <Section title="Report a problem">
        <p>
          Please do not report security problems in a public issue.{' '}
          <a
            href={`${SOURCE_URL}/security/advisories/new`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Report it privately on GitHub
          </a>{' '}
          or write to <ContactLink />.
        </p>
      </Section>

      <Section title="The code">
        <p>
          SnipSpaces is open source under the GNU AGPL v3.0:{' '}
          <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">
            github.com/shubhworks/snipspaces
          </a>
          .
        </p>
      </Section>
    </LegalLayout>
  );
}
