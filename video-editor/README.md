# Toolwise Creative Video Studio

A separate, full-screen browser workspace in Toolwise Creative. This is an early browser-native editor, not a feature-complete Canva/CapCut replacement.

## Implemented in this branch
- Responsive desktop and Android-sized editor shell.
- Local video, image and audio uploads; source files stay in the browser.
- Multiple timeline clip instances and a visual timeline grouped into video, image, text and audio lanes.
- Timeline model supports clip start positions, source in/out, duration, split, trim, seek mapping and validation.
- UI controls for clip selection, timing edits, split at playhead, trim start/end and deleting timeline instances.
- Undo and redo for timeline clip and title-layer add/delete/edit operations, with a bounded 80-step in-memory history. Keyboard shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Y (or Shift+Ctrl/Cmd+Z), Space to play/pause, Delete to remove the selected clip. Shortcuts are disabled while typing in form fields. History resets on page reload; autosaved project state remains separate.
- Timeline sequence playback with still-image segments, video segments and separate audio clips; clips are previewed in sequence.
- Editable, colourable, resizable and draggable title overlay.
- Browser-native WebM export using Canvas capture, MediaRecorder and Web Audio where supported. Export runs in real time and is device/browser dependent.
- PNG still-frame snapshot.
- IndexedDB local autosave/restore stores project metadata and source File blobs on the same browser/device.
- CI syntax checks and Node unit tests for the timeline engine.

## Known limitations — do not describe this as complete
- Export is WebM only (when supported), not MP4. The browser chooses supported codec; Android device/browser compatibility varies.
- Export is a real-time browser recording. Long projects, large source files, device memory, backgrounding and thermal limits can interrupt or slow export.
- Per-clip volume and simple linear fade-in/fade-out envelopes are supported for audio and visual clip preview/export. These are clip fades, not multi-clip cross-dissolve transitions. Advanced automation curves, EQ, waveform editing and keyframed volume are not implemented.
- No multi-clip transitions (such as cross-dissolves), keyframes, visual effects, filters, captions/subtitles, templates, collaboration or cloud sync. Undo/redo is limited to timeline/title operations and is not persisted across reloads.
- Title overlay is a single project-level layer rather than a full timed multi-layer text track.
- Local project recovery is restricted to the same browser profile/device; there is no portable project package yet.
- Automated tests cover the timeline data model and syntax. Real Android physical-device and desktop browser testing remains a release gate.

## Privacy, cost and architecture
- Existing Toolwise Creative homepage and asset library remain separate and preserved.
- No paid services, external media uploads, API keys or hosting changes are required.
- Source files are processed locally with browser object URLs, IndexedDB, Canvas, MediaRecorder and Web Audio.
- No external rendering library is bundled in this MVP. Third-party media/rendering libraries require exact-version license and dependency review before adoption.

## Release gates
Keep this PR unmerged and do not deploy until CI passes on the latest head, Android and desktop manual testing is completed, export output is checked in supported browsers, and remaining product scope is approved.