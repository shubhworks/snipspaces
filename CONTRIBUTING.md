# Contributing to SnipSpaces

Thank you for helping. SnipSpaces is led by Shubhashish Chakraborty, who decides what gets merged.

## Before you start

- For a bug, open an issue with the steps to repeat it.
- For a new feature or a large change, open an issue first, so no work is wasted.
- For a security problem, do **not** open an issue: see [SECURITY.md](SECURITY.md).

## Run it on your machine

You need Node 24 or newer and pnpm.

```sh
pnpm install
pnpm dev:mock     # no GitHub credentials needed; open http://localhost:5173
```

## Before you open a pull request

- Run `pnpm check`. For changes to the screen or to sign-in, also run `pnpm e2e`
  (first time: `pnpm exec playwright install chromium`).
- A bug fix comes with a test that failed before the fix.
- Use [Conventional Commits](https://www.conventionalcommits.org), with a lowercase summary: `fix: keep the tab open`.
- Never commit tokens, keys, `.env` files or anyone's real gist content.
- New dependencies need a reason, and an MIT, ISC, Apache-2.0 or BSD license.

The project's rules are in [CLAUDE.md](CLAUDE.md) and [docs/](docs/).

## License

Your contribution is licensed under the [GNU AGPL v3.0](LICENSE) (version 3 only), the same as the project.
