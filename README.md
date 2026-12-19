# RoomMatch — Lifestyle-Based Roommate Matching

**Protocol-03 Round 2 “Hostile Takeover” · Challenge CV-P03-022 · Team APEX KERNEL**
Leader: Martand Singh Baghel

- **Repository:** https://github.com/martand0011/protocol03-hostile-takeover-apex-kernel
- **Live demo:** Not deployed yet. Open `index.html` from this repository in a browser
  to run the prototype. (A public link will be added here only after deployment.)

## What it does

RoomMatch matches roommates by **lifestyle**, not just budget. Workflow:
**Join → Profile → Preferences → Matches → Connect → Explore Rooms**

1. **Profile** — name/alias, student or working professional, city, optional photo URL.
2. **Preferences** — wake-up time, food, cleaning, noise tolerance, guests, privacy, budget.
3. **Matches** — 8 fictional sample profiles ranked by an explainable compatibility score.
4. **Why this score?** — per-factor breakdown showing aligned habits ✓ and possible friction ⚠.
5. **Connect** — send interest and try the in-browser chat demo.
6. **Explore Rooms** — sample room cards, filter by city/budget, shortlist (saved in browser).
7. **House rules** — tick agreed rules (quiet hours, cleaning rota, guests, bills);
   the shared summary updates instantly. Shortlist count is visible in the nav (♥).
8. **Expense splitter** — split rent/groceries equally.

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

1. Open `index.html` in a browser — demo Profile A is pre-filled, matches are already ranked.
2. Point out Profile B at 91% and click **Why this score?**
3. Change one preference (e.g. guests → 5) and watch the ranking update live.
4. Click **Connect** on a match and send a chat message.
5. Filter rooms by city/budget, shortlist one, then try the expense splitter.

## Demo script (say this)

> "RoomMatch does not match only by rent and location. It matches by lifestyle —
> sleep, food, cleaning, noise, guests, privacy and budget. The score is rules-based,
> not a black box: every factor has a visible weight and the weights add up to 100.
> Profile A and Profile B score 91% because they align on cleaning, noise, food and
> budget; the one friction point is guest frequency, and the app shows that openly.
> Then you can connect, explore sample rooms, shortlist, split expenses and agree
> house rules before moving in."

## Viva Q&A (short answers)

- **Is this machine learning?** No. It is a rules-based weighted score. Each of the
  7 factors scores 0 to 1 and is multiplied by its weight; weights sum to 100.
- **Why 91% for A and B?** They match on cleaning, noise, food and budget. They lose
  points mainly on guests (rarely vs often) and a 30-minute wake-up gap.
- **How is sleep scored?** Closer wake-up times get more points; 6 hours apart = 0.
- **How are 1–5 scales scored?** `1 - difference / 4`. Same value = full points.
- **Food rule?** Same = full, veg vs non-veg = 0, "no preference" = 0.8.
- **Backend / database?** None in this prototype. Fictional data lives in JavaScript;
  shortlist is saved in the browser with `localStorage`. No real authentication.
- **Is the chat real?** No, it is a front-end demo with a sample reply.
- **Future scope?** Real accounts, verified listings, building-level rooms and
  saved matches on a server.

## Screenshots

<!-- Add screenshots before final submission: home/hero, ranked matches (91%),
     Why-this-score breakdown, rooms + shortlist. -->
_Screenshots to be added._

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
