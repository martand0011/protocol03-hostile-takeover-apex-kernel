# RoomSync — Find Your Vibe. Share Your Space.
**Protocol-03 Hostile Takeover · Challenge CV-P03-022 · Team APEX KERNEL** (note: prompt spelling "Apex Kernal" corrected to registered team name)
Leader: Martand Singh Baghel

Lifestyle-based roommate matching: sleep, cleanliness, noise, guests, privacy, food, budget — not just rent/location. Fictional demo data only. Not deployed/live yet (per team instruction).

## Run locally
```bash
cd roomsync
npm install
npm start        # http://localhost:4000  (serves client + API)
npm test         # matching engine tests
```
Demo login: `demo@roomsync.app` / `demo123` (demo auth only, not identity verification)

## Architecture (honest)
- Frontend: **multi-page** premium dark-theme HTML/CSS/vanilla JS in `client/` — index, login, signup, dashboard, profile, questionnaire, matches, match-details, conflict-radar, whatif, rooms, room-details, connections, expenses + shared `assets/style.css` / `assets/app.js` (chosen over React/Vite for 6-hour defendability; same user journey). API-first with demo-data fallback, so pages also work on static hosting (GitHub Pages).
- Backend: Node + Express REST API in `server/server.js`.
- Database: persistent JSON file fallback `server/data/db.json` (auto-seeded). MongoDB Atlas is future scope via `MONGO_URI` in `.env.example` — not claimed as connected.
- Auth: scrypt password hashing + HMAC-signed token (JWT-ready shape), demo only.

## Matching engine
Weights: Sleep 20, Cleanliness 15, Noise 15, Guests 10, Privacy 10, Food 10, Budget 20 = 100.
Each category scores 0-100 from actual preferences; overall = Σ(category × weight). No random %, no ML.
Demo: Aarav vs Bhavya = **91%** (align sleep/clean/noise/food/budget; friction = guests).

## API
Auth register/login/me · profiles me/:id · preferences GET/PUT · matches, matches/:id, matches/simulate ·
connections POST/GET/PATCH · saved POST/GET · rooms GET/:id/POST · expenses GET/POST · messages POST · health

## Features
Landing, demo auth, dashboard, profile + lifestyle questionnaire, ranked matches with filters,
match details with breakdown bars, Conflict Radar, What-If Simulator (doesn't save), connect + demo chat,
room discovery (8 fictional rooms), saved profiles, expense splitter. 10 fictional profiles.

## 3-minute demo
1. Open localhost:4000 → hero + 91% top match. 2. Login demo. 3. Dashboard → change guests slider → Save & re-rank.
4. Matches → View/Conflict Radar on Bhavya. 5. What-If: guests 1→4, score rises. 6. Connect + chat. 7. Rooms filter Bhopal.

## Viva points
- Score is rules-based weighted sum, weights visible, total 100.
- Sleep: closer wake times = more; scale factors: 100 − |diff|/4×100; food veg vs non-veg = 0; budget falls with gap.
- Backend Express routes; JSON DB fallback so demo never depends on Atlas credentials.
- Safety: decision support only, meet in public, never pay advance.

## Deployment (prepared, not done)
Frontend/backend can deploy to Render/Vercel with PORT/JWT_SECRET env vars. Do not claim live until tested.

## Motion + new pages (upgrade)
- GSAP 3.12 + ScrollTrigger via CDN (`client/assets/animations.js`): hero word reveal, scroll reveal, card stagger, score count-up (real algorithm value), animated bars, magnetic buttons, page fade, subtle parallax/floating orbs, `prefers-reduced-motion` respected, graceful offline fallback.
- New pages: `about.html`, `settings.html` (demo, localStorage), `agreement.html` (roommate agreement generator from both preference sets — suggested agreement, not a legal contract, print/PDF button).
- Tagline: **Find Your Vibe. Share Your Space.**
