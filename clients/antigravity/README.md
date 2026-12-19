# King of the Curve for Antigravity

This folder packages King of the Curve as an Antigravity plugin.

## Contents

| File | Purpose |
| --- | --- |
| `plugin.json` | Plugin manifest, version 1.1.0, with three suggested prompts |
| `mcp_config.json` | MCP server config for `https://kotc-mcp-347848146862.us-central1.run.app/mcp` |
| `skills/kotc-study-companion/SKILL.md` | Study companion skill with routing and interaction rules |
| `assets/logo.png` | Plugin logo |

## Install

1. Add this folder as a plugin in Antigravity, or merge `mcp_config.json` into your Antigravity MCP configuration.
2. Use the public tools (`search`, `fetch`, `get_daily_challenge`) right away.
3. Link a KOTC account through the OAuth screen to enable `get_study_dashboard`, `get_study_roadmap`, `get_flashcard_decks`, and `get_deck_flashcards`.

## Manifest schema

`plugin.json` uses exactly eight top-level keys: `name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`, `author`, and `homepage`. The validator rejects any other key.

## Validate

From the repository root:

```bash
node scripts/validate-plugins.mjs
```

## License

Copyright 2026 King of the Curve LLC. All Rights Reserved. Proprietary and `UNLICENSED`. See the repository [LICENSE](../../LICENSE).
