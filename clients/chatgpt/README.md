# King of the Curve for ChatGPT

This folder packages King of the Curve as a ChatGPT / OpenAI Agent Plugin.

## Contents

| File | Purpose |
| --- | --- |
| `plugin.json` | Plugin manifest, version 1.1.0 |
| `mcp.json` | MCP server config for `https://kotc-mcp-347848146862.us-central1.run.app/mcp` |
| `skills/kotc-study-companion/SKILL.md` | Study companion skill with routing and interaction rules |
| `assets/logo.png` | Plugin logo |

## Install

1. Point your OpenAI agent or ChatGPT developer-mode connector at this folder, or add the MCP server URL above as a remote HTTP connector.
2. Use the public tools (`search`, `fetch`, `get_daily_challenge`) right away.
3. Link a KOTC account through the OAuth screen to enable `get_study_dashboard`, `get_study_roadmap`, `get_flashcard_decks`, and `get_deck_flashcards`.

## Try it

- "Open today's MCAT Daily Challenge without revealing the answer."
- "Show my King of the Curve study dashboard."
- "List my KOTC flashcard decks, then quiz me on the one I choose."

Every tool is read-only. Sign-in runs on the KOTC authorization screen, never in chat.

## Validate

From the repository root:

```bash
node scripts/validate-plugins.mjs
```

## License

Copyright 2026 King of the Curve LLC. All Rights Reserved. Proprietary and `UNLICENSED`. See the repository [LICENSE](../../LICENSE).
