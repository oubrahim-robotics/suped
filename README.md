# SUPED local 4-portal demo

SUPED has separate Kids, Parent, Therapist, and Admin routes. Child screens remain free of clinical labels. The adult portals show descriptive activity observations. This local prototype is not a diagnosis, a validated screening instrument, a production consent system, or a secure multi-device service.

## Fedora startup

Requires Node.js 20+ and npm. If using optional OpenAI voice/chat, create a private local environment file and add your own server-side project key:

```bash
npm install
cp .env.example .env
$EDITOR .env
npm run dev:all
```

Set `OPENAI_API_KEY` in `.env`. Never put a key in a React file, `VITE_*` variable, or committed file. The supplied `.env.example` intentionally contains only a placeholder. `.env` is ignored by Git. OpenAI speech/chat is only called after the guardian separately opts into cross-border AI processing; otherwise Piper TTS remains local and the chat UI asks the guardian to enable external AI.

Check types and build:

```bash
npx tsc --noEmit
npm run build
```

## Portal demo

- `/kids`: choose **Try Demo Mode (Local)** and select Alex, Lina, or Youssef. These profiles contain fictional observations, a preloaded fractions course, and push-to-talk microphone access for this local simulation.
- `/parent`: connect with the exact email attached to a child profile. The first visit requires the guardian consent form, drawn signature, and signed PDF save.
- `/therapist`: view fictional incoming requests and linked local observation summaries.
- `/admin`: mock credentials are `admin@demo.local` / `demo-admin`. This route is also available from the developer portal switcher and from the grown-up gate in Kids Settings.

The routes share an email-keyed `localStorage` store and same-browser cross-tab notifications. Read-aloud blobs and signed consent PDFs are in IndexedDB. Demo profiles use separate `.suped.local` addresses. A real deployment needs backend identity checks, encrypted storage, access control, retention controls, privacy operations, and data governance.

## Optional local AI endpoints

The Express API provides `GET /api/health`, `POST /api/tts` (Piper WAV first, then consented OpenAI `tts-1`/`nova`, then a clearly reported filtered browser voice), and `POST /api/chat` (multi-turn `gpt-4o-mini` for kids or parents). Missing keys and API failures are shown as errors rather than represented as generated replies. External AI calls require the guardian cross-border AI consent.

## Consent and Moroccan legal draft

The consent screen and saved PDF include Law No. 09-08 and Law No. 43-20 references, a pending CNDP receipt/contact placeholder, signature image evidence, local/UTC timestamps, and SHA-256 integrity metadata. The handwritten canvas signature is kept as a PNG in the local record and rendered as vector strokes in the generated PDF. The signature is not qualified or identity-verified. The legal template is explicitly **subject to Moroccan counsel and CNDP review before production**. Admin’s checklist is only a local tracking aid and does not submit filings or establish compliance.

The therapist directory uses Leaflet with OpenStreetMap tiles, custom SVG pins, five fictional demo profiles, and a local-distance fallback centered on Mohammedia.

## Custom mascot animations

The supplied `SUPED_Animation_Preview.html` contained five animated WebPs, extracted under `src/assets/animations/`:

- `greeting-wave.webp` → greeting / hello
- `celebrate.webp` → cheer / celebration
- `thinking.webp` → thinking
- `encouragement.webp` → encouragement
- `calm-breathing.webp` → calm / break

Each includes a reduced-motion poster. No Lottie, Rive, MP4, or other standalone animation was found. New mood WebP/GIF files and poster frames can be added in `src/assets/animations/`.

## Main structure

```text
src/components/chat/          # Child-safe buddy chat
src/components/consent/       # Guardian form and handwritten signature pad
src/components/map/           # Still-node adventure map and offline therapist map
src/pages/                    # Kids, Parent, Therapist, and Admin portals
src/pages/games/              # Reading, attention, memory, tracing, and bubble games
src/services/                  # Platform store, PDF vault, analysis, lessons, auth, directory
src/hooks/                     # Speech, persistent state, and portal subscriptions
src/assets/animations/         # Supplied WebP mood animations and posters
```

## Research and legal references

These sources informed activity concepts only; they do not validate this app’s activities or measures.

- [Dytective / Change Dyslexia](https://www.changedyslexia.org/en/terms-conditions)
- Li et al. (2016), [movement intensity during Go/No-Go in children](https://link.springer.com/article/10.1186/s13034-016-0135-2)
- Perochon et al. (2023), [SenseToKnow study](https://doi.org/10.1038/s41591-023-02574-3)
- [GraphoGame evidence overview](https://graphogame.com/evidence/)
- [Frontiers in Education graphomotor review (2026)](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2026.1923428/full)
- [CNDP Law 09-08 text](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf)
- [DGSSI Law 43-20 text](https://dgssi.gov.ma/sites/default/files/legislative/brochure/2023-03/loi%2043-20.pdf)

## Fedora run commands (all portals + API)

```bash
cp .env.example .env
# Edit .env and add a rotated OPENAI_API_KEY; keep the file private.
# Optional offline natural female speech (Piper Amy medium):
bash scripts/setup-piper-voice.sh
# Paste the printed PIPER_BIN and PIPER_MODEL_PATH values into .env.
npm install && npm run dev:all
```

The `dev:all` script starts Vite on its usual local port and the Express API on `127.0.0.1:3001`; Vite proxies `/api` requests to the API. Check `GET /api/health` for the local Piper and OpenAI configuration. `/api/chat` uses OpenAI only when configured and returns a visible HTTP error when unavailable. Kids and Parent chat also require guardian opt-in for cross-border AI processing. `/api/tts` prefers local Piper, then uses OpenAI `tts-1`/`nova` only after that opt-in, then uses an installed non-blacklisted browser voice. The voice selector and settings status show the active fallback path.

The Parent Portal therapist finder uses Leaflet with OpenStreetMap tiles and five clearly fictional demo listings. Since this environment could not resolve the npm registry, Leaflet is loaded from its ESM CDN at runtime and its CSS is included globally from the Leaflet CDN; `leaflet` and `@types/leaflet` are also declared for a normal online `npm install`. A location request is optional; denied location access leaves the map centered on Mohammedia. Booking requests, fee estimates, lesson sharing, and therapist status updates are stored in same-browser localStorage. Use a second tab in the same browser profile to observe portal updates. These are demo listings and estimates, not real providers or payment processing.

Demo Mode seeds a Grade 3 fractions lesson for each child profile. Parent Portal can load fraction or story sequencing source lessons, preview adaptation, and push a lesson to the child’s local account. The kids portal has an interactive fraction bar explorer, read-aloud actions, per-step progress, XP, and a calm-break shortcut.

Piper helper links to the binary release and Amy model are in `scripts/setup-piper-voice.sh`. The script downloads a Linux runtime and the model/config to `voices/`. Review third-party voice licensing before distribution. Do not commit downloaded models, `.env`, or user data.
