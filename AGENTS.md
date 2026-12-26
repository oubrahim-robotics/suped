# SUPED platform project rules

- Keep `/kids`, `/parent`, `/therapist`, and `/admin` as separate portal experiences. Kids mode must not show adult reports, therapist queues, admin controls, or clinical labels. Adult portal links in Kids are allowed only behind the existing parent gate.
- Link local demo data by normalized parent email through `src/services/platformStore.ts`. Keep service boundaries modular so storage can later be replaced by an authenticated backend.
- Store child activity summaries and consent timestamps as descriptive observations. Never output a diagnosis, risk score, or clinical conclusion.
- Require separate guardian choices for gameplay timing, microphone, and camera. Microphone capture must remain explicit push-to-talk; camera use can only calculate a local frame-difference estimate and must never save frames/video.
- Require a distinct guardian choice before sending text to external AI speech/chat services. Keep API secrets in the ignored server-side `.env`; never prefix them with `VITE_` or commit them.
- Signed consent documents are local draft records. Keep legal language visibly subject to Moroccan counsel and CNDP review; do not call the canvas signature qualified, identity-verified, or production-compliant.
- Keep consent PDF metadata and signature evidence in local IndexedDB with a SHA-256 digest. Provide integrity verification, revoke, and deletion behavior.
- Keep recording blobs in local IndexedDB and preserve replay/delete behavior. Do not transmit recordings or reports from this demo.
- Keep child activities encouraging. Do not display diagnostic scores, red error marks, punitive streaks, or leaderboards.
- Every Kids Mode screen must retain one-tap SUPED-to-Home navigation. Starting Home navigation stops active speech/media sessions and preserves saved state.
- Journey map nodes and icons must remain still. Only the connecting road/path may animate.
- Preserve the SUPED cream, white, ink, muted teal, sage, peach, and border palette. Keep keyboard focus, large text, reduced motion, and touch targets in view.
- Use fictional child nicknames during development. Never request a child's full name.
- Put future custom mascot animations under `src/assets/animations/` with descriptive mood keywords and reduced-motion poster frames.
- For local Fedora setup use Node.js 20+ and `npm install` / `npm run dev`. Copy `.env.example` to `.env` only when testing optional AI routes. Before handoff, run `npx tsc --noEmit` and `npm run build`.

## Connected local demo services
- Start the frontend and API together with `npm run dev:all`; `/api` is proxied to Express at `127.0.0.1:3001`.
- Keep `.env` private. `/api/chat` and hosted speech require a user-provided `OPENAI_API_KEY`; the frontend shows errors rather than pretending canned replies are AI.
- Piper can run offline using `scripts/setup-piper-voice.sh`; configured local Piper is preferred to hosted TTS. Browser fallback excludes espeak/festival/mbrola and known male voices.
- Therapist map uses Leaflet/OpenStreetMap. Demo therapists, location, fees, booking requests, and school lesson flows are fictional local data.
- Parent/therapist portal sync is browser localStorage and only live within the same browser profile; it is not a hosted multi-device sync service.
