# ADR-0010: AI search for descriptions

## Status

Accepted — 2026-12-28

## Context

The word list in `src/lib/search.ts` answers names and phrases it was tuned for, at once and for free. It knows only the words we thought of. Of 50 new descriptions, some not in English, it had the right word first for 26.

The repository is public and the site has no accounts, so anyone can read how the search works and call it.

## Decision

Ask a model, but only when the word list is not sure:

- **When:** after a short pause in typing, if nothing was found, the best guess is unsure, or a description of three words or more scores below 45. With this the 50 descriptions reach 49, and the tuned phrases stay at 276 of 281.
- **Model:** `qwen/qwen4-35b-a3b` on OpenRouter, with `thinkingmachines/inkling-2-mini` when it is down. It took about 0.3 seconds and $0.11 for 1,000 searches, and was as good as a model that cost ten times as much.
- **Answer:** up to three ids from our own list, checked on the server. Text from the model is never shown.
- **Failure:** without a key, over the limit or after an error, the word list answers alone.

Security:

- The key is a Cloudflare secret, or in `.env` on a developer's machine. It is only read inside the server function.
- The server function takes at most 200 characters and returns only ids, so it is of no use as a free way to talk to a model, whatever a description tells the model to do.
- `wrangler.jsonc` allows 20 questions a minute for each visitor and 100 for everyone, per Cloudflare location. If a limit is missing, nothing is asked.
- TanStack Start refuses calls from other sites. A script can pretend to be a browser, so the limits and the spending limit of the key are what caps the cost.
- Descriptions are not logged, and go only to providers that do not collect them.

## Consequences

- New glossary term: **AI search**.
- Every new entry is offered to the model by itself, through `data.json`.
- The limits count per Cloudflare location, not worldwide, so the key needs a spending limit of its own.
