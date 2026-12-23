# Toolwise Creative Video Studio

A separate, full-screen browser workspace in Toolwise Creative. The current branch is an early editing prototype, not a finished Canva/CapCut replacement.

## Implemented in this branch
- Responsive editor shell for desktop and Android-sized screens.
- Local video, image and audio uploads; original media stays in the browser.
- Video and image preview, native video playback and a timeline seek control.
- Multiple timeline clip instances can be created from uploaded assets.
- Timeline data model supports source in/out points, timeline positions, splitting, trimming and validation.
- Timeline UI supports selecting clips, editing clip timing, splitting at the playhead, trimming the selected clip and deleting timeline instances.
- Editable, colourable, resizable and draggable title overlay.
- IndexedDB local autosave/restore stores the project metadata and media File blobs on the same browser/device.
- Still-frame PNG snapshot export.
- CI syntax checks and Node unit tests for the timeline engine.

## Current limitations — do not describe this as complete
- Playback currently previews a selected video clip; continuous sequence playback across video/image/audio clips is not complete.
- Audio clips can be placed on the timeline, but audio mixing and playback in the composed sequence are not implemented.
- No transitions, keyframes, effects, captions, templates, undo/redo or collaboration yet.
- No final MP4/WebM video export yet. A still-frame PNG is not a video export.
- IndexedDB recovery is local to the same browser profile/device. There is no portable project package or cloud sync.
- Browser codec support and large-file performance vary; Android physical-device testing is still required.

## Architecture and privacy
- Existing Toolwise Creative homepage and asset library remain separate and preserved.
- No API keys, paid services, external media upload, or hosting changes are required for this prototype.
- Video files are handled with browser object URLs; project recovery stores File blobs in IndexedDB.
- A future export engine must feature-detect WebCodecs/MediaRecorder, handle codec fallbacks, and be tested on real Android devices before release.

## Licensing
This editor foundation is original project code. Any third-party media/rendering library must undergo exact-version license and dependency review before integration.

## Release gates
Do not merge or deploy until CI passes, Android and desktop browser testing is completed, project recovery is verified, and final export is implemented and tested.