# Changelog

All notable changes to this project are recorded here.

Format per entry: `<type>: <commit message> (@who) <hash>`
Entries are grouped by package version.

Generated presentation outputs were extracted to the
[ai-video](https://github.com/isomoes-video/ai-video) repo (mounted as the
`output/` submodule); deck-only commits live in that repo's history.

## Unreleased

- Select video themes and animated components from Markdown or scene data, with reusable split layouts, steps, tables, metrics, trends and syntax highlighting. Add `--catalog`, `--theme` and the `adaptive-scenes` example.
- Fix Bilibili browser login selection: verify complete sessions individually, skip logged-out browsers without mixing cookies, and distinguish API failures from logout. Validate Chromium host bindings/padding and use bounded Linux keyring lookups.
- Add an `image` layout with optional intro text and caption; local PNG/JPEG/WebP/GIF files are validated and staged into `video-work/assets/images/`.
- Replace the renderer with HyperFrames HTML/CSS and seekable GSAP animations, preserving scene JSON, TTS, and SRT inputs.
- Remove React/Remotion source files and dependencies; rename the five-scene example to `examples/hyperframes-demo/`.
- Stage HTML, timeline JSON, audio, and local GSAP assets with `--prepare-only`; retain preview, render, and overwrite safeguards.
- Add HTML-generation regression tests and an opt-in end-to-end audio/caption rendering test.

## 0.1.6

- feat: replace reveal.js and PDF rendering with Remotion (@isomoes) 2a33bea
- refactor: remove standalone pipeline dashboard (@isomoes) 92380b8
- docs: require model name on first slide in slide prompt (@isomoes) 7594073
- docs: cap video chapters at ten and group them by topic (@isomoes) 3c2dc7a
- chore(revealjs): default watermark top reserve to 0px in base styles; superseded by the Remotion migration (@isomoes) 373b78e
- docs(upload): drop mandatory dry-run, publish directly (@isomoes) 3f50ce6

## 0.1.5

- feat(upload): add Bilibili upload stage (@isomoes) d7870ad
- feat(dashboard): preview thumbnail stage on deck cards (@isomoes) 024f070
- docs: add public output URL line to intro.txt format (@isomoes) b548ae0
- docs: regenerate changelog for rewritten history (@isomoes) 2855357

## 0.1.4

- refactor: extract output/ into ai-video submodule (@isomoes) ac731c7
- docs: add version-grouped changelog and package metadata (@isomoes) 7cea866

## 0.1.3

- feat: add Qwen-Image thumbnail generation stage (@isomoes) 173fb85
- feat: add live pipeline watch dashboard (@isomoes) c455a85
- fix: resolve reveal.js assets from local node_modules (@isomoes) fe87f78

## 0.1.2

- feat: add Claude Code large codebases Chinese deck + PDF preview step (@isomoes) 4ed3867
- feat: add computer & browser use best practices Chinese video output (@isomoes) 1fc431c
- docs: require source URL in intro.txt for web-sourced videos (@isomoes) 0e50d6f
- feat: add Chinese prompt caching video output (@isomoes) 678ab46

## 0.1.1

- feat: add Anthropic postmortem presentation output (@isomoes) fec0e18
- feat: Add OpenAI TTS support (@freelw) db88a43
- fix: add chapter timeline intro for apaper-mcp (@isomoes) 3db693a
- feat: add SRT subtitle generation and video embedding support (@isomoes) ec1cc7f

## 0.1.0

- fix: regenerate md2video article video output (@isomoes) bb71b06
- fix: add top safe area for slide watermarks (@isomoes) 0193150
- feat: add keyboard-first workflow video output (@isomoes) fe295b5
- fix: add a default pause between combined slides (@isomoes) 47a18f1
- fix: switch TTS generation to CosyVoice websocket (@isomoes) a60fe8e
- docs: add narration continuity rules (@isomoes) 1ebd1c1
- docs: add md2video workflow guide (@isomoes) 2974afb
- refactor: rename plan workspace to output (@isomoes) a403447
- docs: broaden plan prompt input contract (@isomoes) c196524
- feat: add script-to-intro prompt (@isomoes) d3a9a24
- feat: add PDF-to-video combine workflow (@isomoes) eb97c9c
- feat: add script-driven tts generation (@isomoes) 4c256d2
- skills: revealjs for slide (@isomoes) edc114f
- chore: simple workflow (@isomoes) d7734d9
- skill: rename (@isomoes) 9bc2837
- ai: revealjs skills add for slide create (@isomoes) a0d3bb7
- feat: agent used prompts (@isomoes) 1274250
