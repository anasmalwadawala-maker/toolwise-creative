# Toolwise Creative Video Studio

A separate, full-screen editing workspace within the existing Toolwise Creative static website.

## Current MVP
- Responsive workspace for desktop and Android-sized screens.
- Local upload and browser preview for video, image and audio files.
- Basic video playback and seeking.
- Add, edit, colour, resize and drag a title overlay.
- Simple media/text/audio track overview.
- Download a project-description JSON file.
- Export a still preview frame as PNG.
- Media stays in the browser; object URLs are released when assets are removed or the page closes.

## Not implemented yet
This is an initial editor foundation, not a complete Canva/CapCut replacement. It does not yet provide true multi-clip timeline editing, trim/split/transition/keyframe operations, audio mixing, project rehydration with media files, or final MP4/WebM video export. The project JSON currently stores metadata and title settings, not the uploaded media bytes.

## Local development
Open `index.html` from a local static server. No package installation or API key is required for this MVP.

## Planned architecture
- Preserve the existing static Toolwise Creative homepage and utilities.
- Keep the editor in this isolated route.
- Introduce modular timeline/project state before adding rendering.
- Use capability detection for WebCodecs; provide a carefully tested fallback.
- Evaluate FFmpeg.wasm for supported browser-side export, subject to Android memory/performance testing.
- Store project metadata in IndexedDB and large media in OPFS where supported; always provide project backup/export.
- Do not send uploaded media to a server by default.

## Licensing
The editor foundation is original project code. Any later adopted third-party library must be reviewed for its exact repository license, transitive dependencies, patent notices, attribution requirements and commercial-use conditions before integration.

## Quality gates
Test current Chrome on Android and desktop Chromium; add Firefox and Safari checks as feasible. Test small and large media, unsupported codecs, orientation changes, touch dragging, keyboard accessibility, memory pressure and interrupted playback.
