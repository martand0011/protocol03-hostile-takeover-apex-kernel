# RoomMatch — Lifestyle-Based Roommate Matching

**Protocol-03 Round 2 “Hostile Takeover” · Challenge CV-P03-022 · Team APEX KERNEL**
Leader: Martand Singh Baghel

- **Repository:** https://github.com/martand0011/protocol03-hostile-takeover-apex-kernel
- **Live demo:** https://martand0011.github.io/protocol03-hostile-takeover-apex-kernel/
  *(GitHub Pages — enable in repo Settings → Pages → Deploy from branch `main`, root folder.)*

## What it does

RoomMatch matches roommates by **lifestyle**, not just budget. Workflow:
**Join → Profile → Preferences → Matches → Connect → Explore Rooms**

1. **Profile** — name/alias, student or working professional, city, optional photo URL.
2. **Preferences** — wake-up time, food, cleaning, noise tolerance, guests, privacy, budget.
3. **Matches** — 8 fictional sample profiles ranked by an explainable compatibility score.
4. **Why this score?** — per-factor breakdown showing aligned habits ✓ and possible friction ⚠.
5. **Connect** — send interest and try the in-browser chat demo.
6. **Explore Rooms** — sample room cards, filter by city/budget, shortlist (saved in browser).
7. **Expense splitter** — split rent/groceries equally.

## How scoring works (no black box)

Rules-based weighted score out of 100. Weights are visible in the app:

| Factor | Weight | Rule |
|---|---|---|
| Sleep schedule | 20 | Closer wake-up times score higher (0 at 6+ hours apart) |
| Cleaning | 20 | 1–5 scale distance |
| Food | 15 | Same = full; veg vs non-veg = 0; “any” = 0.8 |
| Noise | 15 | 1–5 scale distance |
| Guests | 10 | 1–5 scale distance |
| Privacy | 10 | 1–5 scale distance |
| Budget | 10 | Same budget = full; falls with the gap |

**Demo check:** Profile A (wakes 6:00, cleans daily, quiet, guests rarely, ₹12,000)
vs Profile B (wakes 6:30, cleans daily, quiet, guests often, ₹12,000) = **91%**.
They align on cleaning, noise, food and budget; the main friction is guest frequency.

## Demo steps (2 minutes)

1. Open the live link — demo Profile A is pre-filled, matches are already ranked.
2. Point out Profile B at 91% and click **Why this score?**
3. Change one preference (e.g. guests → 5) and watch the ranking update live.
4. Click **Connect** on a match and send a chat message.
5. Filter rooms by city/budget, shortlist one, then try the expense splitter.

## Tech

Single `index.html` — HTML, CSS and vanilla JavaScript. No frameworks, no build step,
no backend, no real authentication. Responsive layout, dark green / cream / gold theme.

## AI disclosure

AI tools were used during the hackathon window to help write and structure the code.
The scoring logic, weights and demo data were reviewed and tested by the team, and
the team can explain how the app works. All profiles and rooms are fictional.

## Safety note

Demo data only. In a real product: verify identity, meet in a public place first,
never pay an advance to an unverified person, and put rent/deposit terms in writing.
