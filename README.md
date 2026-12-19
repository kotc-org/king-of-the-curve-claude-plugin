# King of the Curve

King of the Curve brings MCAT prep into your AI assistant. Search public KOTC topic resources, practice with the interactive Daily Challenge, and review your linked KOTC study dashboard, roadmap, and flashcards.

Version 1.1.0 ships for four platforms from one MCP service:

| Platform | Package | MCP config |
| --- | --- | --- |
| Claude | `.claude-plugin/plugin.json` | `.mcp.json` |
| ChatGPT / OpenAI Agent Plugin | `clients/chatgpt/plugin.json` | `clients/chatgpt/mcp.json` |
| Gemini CLI | `extensions/gemini-cli/gemini-extension.json` | inline `mcpServers` |
| Antigravity | `clients/antigravity/plugin.json` | `clients/antigravity/mcp_config.json` |

Every platform connects to `https://kotc-mcp-347848146862.us-central1.run.app/mcp`.

## Try it

- "Find the King of the Curve biology topics and open the matching resource."
- "Open today's MCAT Daily Challenge without revealing the answer."
- "Show my King of the Curve study dashboard."
- "Show up to 10 chapters of my biology study roadmap."
- "List my KOTC flashcard decks, then help me review a deck I choose."

## Tools

| Tool | Access | Purpose |
| --- | --- | --- |
| `search` | Public | Find KOTC MCAT topics and features |
| `fetch` | Public | Read the full text of a returned resource |
| `get_daily_challenge` | Public | Interactive question of the day |
| `get_study_dashboard` | OAuth `study.read` | Totals, accuracy, and score projections |
| `get_study_roadmap` | OAuth `study.read` | Chapter progress by category |
| `get_flashcard_decks` | OAuth `flashcards.read` | List decks |
| `get_deck_flashcards` | OAuth `flashcards.read` | Review cards from a chosen deck |

## Connection and permissions

Public tools work without an account. Linked tools use OAuth: sign in on the KOTC authorization screen, never in chat. Every tool is read-only. No tool creates, edits, deletes, or saves study progress, decks, cards, or account details, and account data stays scoped to the connected account.

Search queries, category requests, and returned resource or deck IDs go only to the King of the Curve MCP service, and results return only to the invoking client. The package contains no executable scripts, hooks, local servers, or background tasks. The Daily Challenge component reveals its answer after the learner chooses, and clients without component support show the question and options without the answer metadata. KOTC score projections are study estimates, not exam guarantees or medical advice.

## Designated reviewer account

When the service enables its designated reviewer account, the four private tools return a labeled, KOTC-original synthetic sample in place of production study data. Every other account keeps its standard authorized production behavior, and the public tools always serve published KOTC content.

The reviewer sample contains:

- Three original circuits questions: one answered correctly, one answered incorrectly, one unanswered.
- Dashboard accuracy of 50% across the two answered questions. `totalQuestions` counts answered questions and equals 2. `demonstration.question_count` equals 3.
- One circuits roadmap chapter with 2 of 3 questions answered (66.7% completion). Its category ID comes from `demonstration.roadmap_category_id` on the dashboard result.
- One circuits flashcard deck with five cards. Flashcards are teaching material, not question attempts.
- Null values for score predictions, percentiles, target score, exam date, and daily study preferences.

The sample is not learner history, a full-length exam, official AAMC content, or cohort analytics. Unknown sample deck or category IDs return an error with no production fallback.

Reviewer mode keeps every existing check: OAuth scopes and Firebase identity, expiry, refresh, revocation, and client binding. The mode is disabled by default, creates no accounts, grants no permissions, and writes no exams, attempts, study data, flashcards, or analytics. Callers cannot enable it by supplying a UID or email.

## Validate the packages

```bash
node scripts/validate-plugins.mjs
bash scripts/check-polinrider.sh
```

The validator checks JSON syntax, the MCP endpoint on all four platforms, the Antigravity manifest schema, the proprietary license, copy rules, and secret patterns. It has zero dependencies.

## Help

- [Connector documentation](https://kotc-mcp-347848146862.us-central1.run.app/docs)
- [Support](https://kotc-mcp-347848146862.us-central1.run.app/legal/support)
- [Privacy](https://kotc-mcp-347848146862.us-central1.run.app/legal/privacy)
- [Terms](https://kotc-mcp-347848146862.us-central1.run.app/legal/terms)

## License

Copyright 2026 King of the Curve LLC. All Rights Reserved. This package is proprietary and `UNLICENSED`. No open-source license is granted. See [LICENSE](LICENSE).
