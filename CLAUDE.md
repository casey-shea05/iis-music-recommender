# IIS Music Recommender

A university Interactive Intelligent Systems project: a music recommender where users answer a track's explanation with their own reason for rejecting it, and that reason shapes later recommendations.

## Repo structure

Before adding or moving a file in `src/`, or importing across its folders, read "Layout" in `docs/adr/0001-technical-spike.md`. It says where components, hooks and logic go, and which folders may use Spotify or React.

Outside `src/`:

- `docs/PRD.md`: the design brief, covering requirements, known limitations and the rationale table.
- `evaluation/`: generated evaluation runs (Assignment 3), committed and never edited by hand. The interpretation of them lives in `submissions/presentation/evaluation/`.
- `submissions/`: what gets handed in besides the code. It holds only what is written or made for hand-in; anything the system generates lives with the code.
  - `literature-review/`: the literature review and its research logs. `research-papers/` inside it is gitignored.
  - `presentation/`: the recorded presentation (Assignment 3). `brief-and-criteria.md` holds the brief and rubric; `sources/` (gitignored) holds the module material it draws on: the Amershi et al. paper, the Lab 7 task and the Week 11 finalisation guidance.
    - `script.md`: the voiceover, one section per slide. Each section's **Slide:** line is the spec for that slide, and its notes trace every number to `evaluation/findings.md`.
    - The slide deck is a Slides artifact on claude.ai (https://claude.ai/artifact/LfTMto8yYwFXEjBoSMj4Mn), with no local copy: read it there before changing it.
    - `Video-Submission.mp4` (the submitted video) and `IIS Music Recommender – Final Presentation.pdf` (the deck exported from the artifact): the finished hand-in.
    - `media/`: `clips/demo.mov` (the demo screen recording, with click times in `demo-cues.txt`) and `stills/` (frames from the same take, for the slides).
  - `report/`: the report, with `storyboards/` (and the Gemini prompts that made them), `screenshots/` of the built UI (`raw/` holds the captures, `flows/` the report's flow strips built from them by `build.py` and `render.sh`), and `diagram/` (the system and spine diagrams: each `.html` is the source, the `.png` goes in the report).
- `scripts/`: the catalogue script (`npm run catalogue`) and the evaluation tool (`npm run evaluate`).
  - The catalogue script writes `data/catalogue.json`, which is committed so the app runs without keys (rerunning the script replaces it with the runner's own data): only `src/main.tsx` and the evaluation tool read it, and tests use `makeTrack` from `src/testFixtures.tsx`.
  - The evaluation tool (`evaluate.ts` for the files, `evaluation.ts` for the logic) runs the scenarios in `submissions/presentation/evaluation/method.md` on the app's own recommender and writes a new `evaluation/<date>-<commit>/` folder (`run.json`, `summary.md`), printing its path.

## UI verification

To view and interact with the running app, use the Claude in Chrome tools (`mcp__claude-in-chrome__*`, deferred: load them with one `ToolSearch` call). Use Google Chrome, not Dia: the extension connects in Dia, but its tab calls (`tabs_context_mcp`, `navigate`) time out.

1. Start the dev server in the background: `npm run dev -- --host 127.0.0.1` (serves `http://127.0.0.1:5173/`).
2. Run `open -a "Google Chrome" http://127.0.0.1:5173/`, then `list_connected_browsers`. If two browsers are listed and the session is on the wrong one, `select_browser` the newer connection (the one that appeared after Chrome opened) and retry `tabs_context_mcp` with `createIfEmpty: true`. If the dev server's port is already in use, one is already running: reuse it.
3. Drive the page with `browser_batch` (navigate, click, screenshot, `read_console_messages`).
4. When done, close the tab with `tabs_close_mcp` and stop the dev server.

## Agent skills

### Issue tracker

Issues live in Jira (project `IIS`, site `casey-shea.atlassian.net`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.
