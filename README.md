# hoerbuch

Audiobook library for the family, an installable web app: chapters, a saved place per listener that follows them across devices, speed, a sleep timer and lock-screen controls. Next.js 16 and shadcn/ui.

## Books

Each book is a folder in `BOOKS_DIR` (default `/data/books`) holding its mp3s, a `cover.png` and a `book.json`:

```json
{
  "title": "Title",
  "subtitle": "read by ...",
  "color": "#1d2a4a",
  "chapters": [{ "title": "1. First chapter", "file": "01.mp3", "duration": 1722.0 }]
}
```

The place of every listener lives in `PROGRESS_FILE` (default `/data/db/progress.json`).

## Sign-in

The app has no login of its own. It expects a proxy in front (oauth2-proxy behind Caddy here) that admits listeners and passes their address in `X-Auth-Request-Email`. Never expose it without one. `DEV_EMAIL` stands in for the header on a local machine.

## Run

```sh
BOOKS_DIR=~/books PROGRESS_FILE=/tmp/progress.json DEV_EMAIL=me@example.com mise run dev
docker compose up -d --build   # production, on port 8000 in the `web` network
```

## Setup

Needs [mise](https://mise.jdx.dev).

```sh
mise install      # bun, lefthook, cocogitto, jq
mise run install  # git hooks + dependencies
mise run test
mise run lint     # biome + tsc
```

The Claude Code hook in `.claude/settings.json` needs `jq` on `PATH` or in mise's global config (`mise use -g jq`): it reads no project's mise config, so the `jq` above does not serve it.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org); the `commit-msg` hook checks them with cocogitto.
