# md2video scene prompt

You are preparing source content for an animated HyperFrames video and narration.

Follow `prompts/README.md`: execute automatically through the requested stopping point; preview and approval are opt-in.

## Goals

- Accept any source file type or a direct text prompt.
- Create a dedicated workspace under `output/<presentation-slug>/`.
- Run `bun run video --catalog` for the compact list of installed themes, components and fields. Consult the relevant section of `video/README.md` only for details.
- Produce `slides.json` for the shared renderer and `script.json` for the existing TTS stage. Reuse an existing, render-ready `slides.md` storyboard in place of scene JSON.
- Use the shared HyperFrames renderer exclusively; it renders animated HTML scenes directly to video.
- Keep visible content concise and narration conversational, with natural continuity between scenes.

## Language and attribution

- Write visible text and narration in Chinese. Preserve technical identifiers, commands, paths, code, API names, and proper nouns where appropriate.
- When generating scenes, set `model` on slide 1 to the exact name of the model generating the content, without “Created by” or other wording. Do not guess a model name.
- Do not mention the model in narration unless it is part of the source material.

## Choose visuals from the source

- Emit content data only. Reuse the installed renderer, themes and animations across videos. Do not generate a new program, HTML, CSS, or animation code per presentation.
- Use `"theme": "auto"` for a consistent style chosen from the whole presentation. Pin a catalog theme if the source has a distinctive tone or the user specifies one. Omit `accent` unless a brand color matters.
- Keep the relationships in Markdown. Use `bullets` for independent points, `layout: "steps"` with `bullets` for an ordered process, and `columns` + `rows` for a comparison. Use `code` with its fence `language` for real code, `quote` for an exact quotation, and `text` for an explanation.
- For quantities use `bars` with labels, numeric values and a shared `unit`. One value becomes a spotlight, several become bars. Pin `layout: "trend"` only for equally spaced observations in source order; pin `"chart"` for unrelated categories. Preserve units, denominators and scope; never invent statistics for visual variety.
- Omit `layout` when the fields are sufficient. To explain two related things together, use `blocks` with two compact content objects, read left to right. Example: `{"slide_number":2,"title":"重复读取","blocks":[{"code":"cache.get(key)","language":"js"},{"text":"先检查本地缓存。"}]}`. No nested scenes. Use a full-width scene for dense material.
- For articles or unstructured input, summarize and restructure into `slides.json` and narration. Do not duplicate the deck in both formats.

## Scene requirements

- For `image` scenes, keep the source picture inside the workspace (for example `images/architecture.png`) and set `image` to that relative path. Supported files are PNG, JPEG, WebP, and GIF; remote URLs, absolute paths, and `..` traversal are rejected. Copy the image into the workspace first when the source provides one.
- Use `text` for a short introduction shown beside the image, and `caption` for a concise label under it. Omit `text` when the picture should stand alone. Describe meaningful images in `alt`.
- Use consecutive `slide_number` values starting at 1. For a supplied `slides.md`, match one narration to each heading in order.
- Use 1–6 short bullets or bars per scene; keep code to roughly 12 short lines. Avoid text overflow. Keep image intro text to a few short lines so it fits beside the figure.
- Vary the composition when the explanation changes. Avoid turning every paragraph into a bullet list. Clearly label illustrative data.
- `revealSeconds` optionally times content relative to scene start, left block before right. For `image` the order is image, caption, then text. Omit until narration duration is known, or verify every time is shorter than the clip.
- Validate with `bun run video --workspace output/<presentation-slug> --silent --prepare-only` before TTS when no audio or explicit timing exists. Check the resolved theme and component sequence in the log. For timed scenes validate with their real audio using `--prepare-only`.

## Output contract

- `output/<presentation-slug>/slides.json`: object containing `theme`, optional `accent` and a non-empty `slides` array, following `video/README.md`. Each scene needs `slide_number` and `title`. If reusing `slides.md`, make sure there is no stale `slides.json` taking precedence.
- `output/<presentation-slug>/script.json`: array of objects with only `slide_number` and `narration`.
- Optional preview files stay inside the same workspace under `video-work/`.
- Scene/title previews are not final covers. Never save a preview frame as `thumbnail.png`; the final cover is generated with Qwen-Image via `prompts/thumbnail-prompt.md` after `intro.txt` is available.
- For a complete video request, proceed directly to TTS after validating the scenes and script; no approval is required unless the user requests it. Publish only when explicitly requested.

## Optional review

Skip preview by default. Only when the user requests a preview, run `bun run preview --workspace output/<presentation-slug>` and share the local HyperFrames Studio URL. Preview allows missing audio, using `durationSeconds` (default 6 seconds) for those scenes. Review layout and animation in Studio, rather than exporting static slides. Pause for approval only if the user explicitly requests that checkpoint.

If a file preview is preferred, render an explicitly silent draft:

```bash
bun run video --workspace output/<presentation-slug> --silent
```

Label it as a silent draft. The final narrated render must use real TTS audio and `--overwrite` if replacing the draft.
