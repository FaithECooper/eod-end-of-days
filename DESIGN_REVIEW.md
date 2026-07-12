# EOD — Design Review & v2 Changelog

*A full designer/tester pass conducted on v1 before first release. Method: market comparison against leading choice-driven games, automated balance simulation across four player archetypes (8,000 runs each), hand-audit of all ~50 scenes for plot logic, and a senior UI/UX critique. Everything below shipped in v2.*

---

## 1. Market comparison

| Game | What it does well | What EOD adopted / answered |
|---|---|---|
| **Life Is Strange** | Consequence flags, end-of-episode "% of players" stats, episodic title cards | All three, plus per-choice consequence notes ("◈ this will matter") |
| **Telltale (The Walking Dead)** | "X will remember that" social feedback | v1 had it only in toasts; v2 adds **"Where You Stand"** relationship lines on every chapter recap so social state is legible between chapters |
| **Reigns** | Hidden stats with fatal thresholds | The infection formula — but v1's threshold was toothless (see §3) |
| **80 Days** | Prose quality as the core mechanic; text reacts to inventory/history | Scene text as functions of state (fired variants, piñata continuity, shelter variants) |
| **Slay the Princess** | Endings gallery driving replay | Gallery with unlock persistence; v2 makes the count dynamic and adds an 11th ending |
| **Disco Elysium** | Failure states that are *funnier* than success | `Circle Back` and `The Meeting That Never Ends` are the aspiration; v2's rebalance makes them actually occur in careless play |

## 2. Bugs found & fixed

| # | Severity | Finding | Fix |
|---|---|---|---|
| B1 | **High** | Players choosing "stay home" Friday without being fired received the *Severance* ending — text about a firing that never happened | New 11th ending **Unplanned PTO** (`personal_day`); home path now branches on the `fired` flag |
| B2 | **High** | Fired players (escorted from the building Thursday morning) still attended office scenes Thursday afternoon — rooftop lunch via "the service stairs," Todd "by the vending machines" | Both scenes now render fired variants: the bench across from the building, and Todd phoning ("of course Todd has your number memorized") |
| B3 | Med | "Grab the piñata bat" appeared even when no piñata was ever negotiated; scene text hedged with "if you negotiated one" | Choice split into piñata/no-piñata variants with proper flag requirements; piñata line in scene text is now conditional |
| B4 | Med | Epilogue incoherence: a *turned* player was told Marcus "called you first"; Gerry shown zombified even when he demonstrably survived in Todd's bunker (`bunker_all`); Zoe's foosball slot never paid off | Epilogues now condition on player fate and the `bunker_all` flag |
| B5 | Med | Todd's bunker required relationship ≥3, but the maximum obtainable before the invite was 2 — **two endings were mathematically unreachable** (caught by the test suite in v1 development) | Believing Todd on a Monday is now worth +3 |
| B6 | Low | Typewriter timer never nulled after natural completion — Space keypresses were silently consumed after text finished | Timer nulled; skip is now a clean no-op when nothing is typing |
| B7 | Low | Player name injected into scene HTML unsanitized (self-XSS) | Name sanitized on entry |
| B8 | Low | Turned portrait variants drew a stray line across the forehead (two arcs sharing one canvas path); Avery's black glasses were invisible against black hair | Paths separated; Avery got gold frames |

## 3. Balance findings (simulation: 8,000 runs × 4 archetypes)

**v1 problem:** `fired_alive` triggered for **24–36% of every playstyle** (B1's balance twin); `zombie_manager`, `solo`, and `meeting` were **~0% for all archetypes** — three of eleven endings effectively didn't exist outside contrived play. Root causes: the infection formula double-weighted prep, the threshold was too forgiving, infection only applied on 1 of 4 Friday paths, and `solo`'s low-humanity requirement was impossible (the story's forced kindness beats give every player H≥6; even hardened prepper sims finish at H 10–17).

**v2 changes:** infection reweighted to `S×2 − H×2 − P` (connection is the shield; prep merely helps), threshold lowered, **infection now travels with you on the home path** (sealed bunker and shelter still protect — that's their point), and `solo` was redefined by what actually distinguishes a loner: high prep with **no strong bonds**, instead of low humanity.

**v2 distribution:**

| Archetype | Turned | Signature outcomes |
|---|---|---|
| Random | 11% | Healthy spread across 10 of 11 endings |
| Kind | 0% infected (25% choose the tragic-romantic ending knowingly) | sunrise / basement / together / personal_day |
| Stressed | **70%** | zombie_manager 35%, meeting 33% — burnout now has teeth |
| Prepper | 4% | basement/bunker dominate; solo 5% — the loner ending exists |

## 4. Story & character improvements

- **Dana parity (High):** Avery and Marcus each had a Tuesday supply-run scene; Dana didn't — her romance route was mechanically thinner. Added `t3d`: the HR emergency-preparedness closet ("Nobody ever reads the budget").
- **Shelter continuity:** telling the office about Frank's shelter (`shelter_public`) now visibly changes who's inside it on Friday, instead of being silently ignored.
- **Ending banners:** *The View From the Hill* no longer opens with the generic "The Bloom took you." — it reads "The Bloom took you both. Together, holding on." *Door, Held* and *Unplanned PTO* got the same treatment.
- **Known limitation (intentional):** only Marcus can become symptomatic, so *The View From the Hill* is exclusive to his route. This is his arc — the person who "can't be scared and swinging at the same time" — not a parity bug.

## 5. UX changes

- **The 5:01 PM beat** — v1 cut from final choice straight to the ending screen; v2 inserts a held title card (*FRIDAY — 5:01 PM — END OF DAY*) so the moment lands.
- **"Where You Stand"** — up to two relationship lines on each chapter recap ("Linda labeled a yogurt for you. FOR you."), giving social feedback without ever exposing numbers.
- **Chapter cards are click-to-dismiss**; keyboard hint footer added (hidden on touch devices); dynamic endings count everywhere.

## 6. Verification

`npm test`: story graph re-validated (50 scenes, ~1,580 transitions), **all 11 endings proven reachable** via 20,000 seeded random runs plus 11 hand-traced choice scripts, infection math unit-checked against the new formula, save round-trip and DOM-stub module checks green.

---

## 7. v3 addendum — audio direction

**Goal:** a score and sound design that holds up next to commercial narrative games, with zero licensing exposure.

**Licensing:** the cleanest "royalty-free" music is music that never existed as a recording. Every note in EOD is synthesized at runtime by six mood generators — there is no audio file anywhere in the project, so there is nothing to license, attribute, or take down. This also means the score adapts: it is composed *for* the scene the player is in, every time.

**Adaptive score.** Scenes are tagged with moods (`suspense`, `peaceful`, `comedy`, `romantic`, `mundane`, `finale`), with chapter-level defaults (Thursday defaults to suspense; Friday to finale). Mood changes crossfade over ~1.4s through a shared generated-impulse reverb, so Tuesday's lo-fi office keys can dissolve into the romance theme on the loading dock without a seam. Reference points: Life Is Strange's licensed-indie warmth (answered with lo-fi maj7 progressions), Firewatch's restraint (peaceful/suspense keep note density low), Undertale's leitmotif economy (moods, not tracks).

**Voice blips** follow the Undertale/Animal Crossing model: each character has a base pitch, waveform, and filter — Gerry at 165 Hz sawtooth, Frank a warm 145 Hz sine, Zoe a bright 415 Hz square — triggered every third typed character with ±5% jitter. Narration uses paper ticks instead. Blips route through their own bus and can be disabled independently, because this is the single most polarizing sound in the genre.

**Foley, not clutter.** Object sounds are placed per scene (phone buzz, printer, elevator ding, bat crack, vault door, the 5:01 rumble) and fire once on scene entry. Discipline rules: nothing above conversation-level in the mix, no sound on hover, page-turn (not click) on continue, and the consequence chime stays under half a second.

**Ambience** is a low bed, not a feature: filtered room tone with sparse randomized events (distant keyboards, a phone one desk over) every 6–12 seconds, swapped for wind and sub-rumble in chapter 5.

**Settings.** Separate music/effects/ambience mixers, voice toggle, four text speeds (slow → instant), controls reference, autosave indicator, Save & Quit, Restart. Persisted server-side alongside saves. Escape opens the menu; sliders give live audio feedback while dragging.

**Verification:** the smoke suite now validates that every mood tag and foley cue references a real scene and a real generator; the settings endpoint is exercised end-to-end.
