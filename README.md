# SnipSpaces

A real workspace for your GitHub Gists.

SnipSpaces is a browser-based, editor-style workspace for GitHub Gists: an explorer tree, tabs, a code editor,
local full-text search and revision history, all cached in your browser so the GitHub API quota is barely
touched. Your gists stay on GitHub; SnipSpaces stores no gist data on any server.

**Live:** https://snipspaces.dev, the app at https://app.snipspaces.dev (how it is deployed: [docs/DEPLOY.md](docs/DEPLOY.md)).

**Status:** v0.1. You can sign in, browse gists as folders, edit and save with conflict protection and a secret
warning, search everything locally, jump with Quick Open and the command palette, see history as diffs, move and
duplicate gists, and preview Markdown in its own tab (Ctrl/Cmd+Shift+V). Offline editing is postponed.

## Quick start

```sh
pnpm install
pnpm dev:mock     # no GitHub credentials needed; open http://localhost:5173
```

Real GitHub sign-in and all other setup steps: [docs/SETUP.md](docs/SETUP.md).

## Scripts

| Command               | What it does                                                                |
| --------------------- | --------------------------------------------------------------------------- |
| `pnpm dev`            | Web (Vite, :5173) and API (Hono, :8787); the web dev server proxies `/api`. |
| `pnpm dev:mock`       | Same, with the in-process mock GitHub.                                      |
| `pnpm site`           | The home site (`apps/site`, Astro) on :4321.                                |
| `pnpm e2e:site`       | Browser tests for the home site and the two addresses (Workers runtime).    |
| `pnpm check`          | Typecheck, lint, unit tests, build, Cloudflare bundle check.                |
| `pnpm e2e`            | Build, then Playwright against the production build and the mock.           |
| `pnpm e2e:cloudflare` | The same browser tests on the Cloudflare Workers runtime.                   |
| `pnpm check:licenses` | Dependency license policy.                                                  |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Decisions](docs/DECISIONS.md)
- [Verified GitHub API notes](docs/API_NOTES.md)
- [Setup](docs/SETUP.md)
- [Deployment](docs/DEPLOY.md)
- [Keyboard shortcuts](docs/KEYBINDINGS.md)
- [Quality: accessibility, speed, browsers](docs/QUALITY.md)

## Security model in one paragraph

The GitHub token never reaches browser JavaScript: it lives in an AES-256-GCM encrypted, HttpOnly cookie and is
used only by the server's allowlisted proxy. The browser talks only to its own origin under a strict Content
Security Policy (no inline scripts, no eval, no third-party origins except GitHub avatars). Logs redact tokens,
cookies and gist content.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems privately: [SECURITY.md](SECURITY.md).

## License

SnipSpaces is open source under the [GNU AGPL v3.0](LICENSE) (version 3 only).
Copyright (C) 2026 Shubhashish Chakraborty. If you change it and let others use your version over a network,
you must offer them its source code.

The name "SnipSpaces", its logo (`brand/`) and the developer's photos (`team/`), both under `apps/web/public/` and
`apps/site/public/`, are **not** covered by this license. Please use your own name and logo for your own version.

## Attribution

Icons: [Codicons](https://github.com/microsoft/vscode-codicons) by Microsoft, licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). File type icons:
[Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme), MIT license.

The logos on the home site's profile links are drawings from
[Bootstrap Icons](https://icons.getbootstrap.com), MIT license; the brands belong to their owners.

SnipSpaces is not affiliated with GitHub or Microsoft. The Privacy, Terms, Cookies, Licenses, Security and
Contact pages are part of the home site (`apps/site`).
