# World Indicators

A world map painted by an economic or social indicator: pick an indicator, read the legend, open a country. Vite, React, strict TypeScript, deck.gl, vitest. No server: the app reads data files that the repo ships.

Read [docs/development.md](docs/development.md) before changing code. It explains how the map, the indicators, the data files, the links and the languages work.

## Commands

- `npm run dev`: start the app locally
- `npm test`: unit tests, which also check the data files and the bands of every indicator
- `npm run build`: type-check and build
- `npm run build:data`: download every indicator's data again
- `npm run build:latest`: work out again the latest period the finder shows for each indicator, from the files already in the repo. `build:data` runs it too.
- `npm run build:map`: rebuild the map files. Run it only when the task is about the map itself; no indicator or interface change needs it.

## Data

- **Check the licence first.** The app republishes the figures in `public/data/indicators/`, so a series is added only when its terms allow republishing with credit, at least for non-commercial use. Record the source and the licence in `docs/indicators.md`, and mark one that allows non-commercial use only with the words *Non-commercial source*.
- **An estimate is never shown as a measured figure.** Series the source models are marked in the catalogue, and a figure the app computes, such as the average of a group, says so wherever it appears.
- **Figures stay as published.** No smoothing and no filling of gaps. The few exceptions are listed in `docs/development.md`, each with its reason.
- **Indicator ids never change.** They are part of the links people share.
- To add an indicator, use the `add-indicator` skill in `.claude/skills/`.

## Code

- Named types and interfaces, no anonymous object types in signatures.
- No comments that justify or narrate a change. The reason goes in the commit message.
- Follow the style and the folder of the code around it: `src/indicators` holds the rules, `src/app` the state and the links, `src/ui/<part>` the interface, `src/i18n` the words.
- Every text exists in English, Brazilian Portuguese and Spanish. Sentences are whole functions per language, never pieces joined in a component.
- A verdict or a state is never shown by colour alone: it has a word or an icon too.
- No new dependency without asking.

## Docs

- The README stays short: the main features, a few screenshots and links. Detail goes in `docs/features.md` (what a person can do), `docs/indicators.md` (indicators, sources and licences) and `docs/development.md` (how it is built).
- Write in plain words.
- Retake the images in `docs/screenshots/` only when asked.

## Git

- Commit and push only when asked.
- Keep the author the repository is configured with. Add no personal name or email address to any file; the copyright line in `LICENSE.md` is the only one.
- No link to a hosted copy or preview of the app anywhere in the repo.

## Checking a change

Run `npm test` and `npm run build`. For a change to the interface, also look at it in a browser: at a desktop width and at a phone width, and in one language other than English.
