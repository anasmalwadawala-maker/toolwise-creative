# Video editor architecture and release gates

## Product decision
The editor opens as a separate full-screen workspace at `/video-editor/`, while remaining part of Toolwise Creative. The original homepage and existing utilities must remain intact.

## Architecture
1. UI: isolated editor route, responsive panels, touch-friendly controls.
2. Media ingest: browser File API and object URLs; no upload endpoint.
3. Preview: native HTMLMediaElement for broad codec support, with a future canvas/WebGL composition layer.
4. Editing model: explicit project, track, clip and keyframe data structures; versioned project format.
5. Audio: Web Audio API after clip timing and sync model is stable.
6. Export: capability-detected WebCodecs path; evaluate FFmpeg.wasm fallback after real-device benchmarks.
7. Persistence: IndexedDB for project metadata and OPFS for larger local media where available; downloadable backup for portability.

## Key risks
- Browser codec support differs by device and OS.
- Android RAM limits can terminate large FFmpeg.wasm jobs.
- WebCodecs availability does not guarantee a usable encoder for every codec.
- 4K editing and export may be impractical on low-memory phones.
- Browser storage is quota-managed and can be cleared by users or the OS.
- Static hosting does not provide cloud project sync or server-side rendering.

## License review policy
Before adopting a dependency, inspect the exact LICENSE file at the pinned version, package metadata, transitive licenses, notices, trademark terms and any separate commercial/service terms. MIT/Apache-2.0/BSD-style licenses are generally permissive but still require their notices to be retained. GPL/AGPL and source-available or custom licenses require a separate compatibility review.

## Release gates
- Existing homepage regression tests remain green.
- No paid APIs, paid hosting or API secrets are introduced.
- No production deploy or merge without separate user approval.
- Android real-device tests include touch, memory pressure, orientation, local file access and export interruption.
- Unsupported features are disabled or explained rather than silently failing.
