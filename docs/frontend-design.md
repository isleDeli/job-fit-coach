# Front end design: "Become them"

Dec 5, 2026 · first build done: `web/index.html` and `server.py` (desktop only) · Dec 29, 2026: phone layout added

## The idea in one line

The target role is a person: the ideal future you. The hero shows that person, the badge on their lanyard is their ID card, and diving into the laptop in their hand shows you the path from who you are now to who they are.

This adapts the Noctara "Laptop Dive" brief. The structure, motion and type system stay; the fashion portfolio content is replaced by the tool's own data.

## How the brief maps to the tool

| Noctara brief | Job Fit Coach |
|---|---|
| The woman in the studio | **The persona**: the ideal you in the target role, holding a laptop |
| Wordmark "NOCTARA" | The **role**, e.g. "DATA ANALYST", "ENGINEER", "SCIENTIST" |
| Handwriting "fashion-design" | The **modifier**: seniority and city, e.g. "senior · chicago" |
| Designer ID badge | The **Future You card**: blank until the analysis runs, then filled with the fit score |
| Scroll into the work | **Scroll into your path** |
| Laptop screen videos | The **report**, rendered as live HTML on the laptop screen |
| Three portfolio cases | **Case 1** = where you stand (skills); **cases 2 to 4** = one per project idea |
| Ticket card | Case title and key facts (fit score, or project effort and gaps closed) |
| Description column | What this case means for you, in one or two sentences |
| "my studio" back to hero | "the ideal you" back to the persona |

## Screens and states

The page never scrolls, as in the brief. There are four states.

### State 0: Who do you want to be? (first load)

- The stage is the empty charcoal studio with no persona yet.
- Wordmark: **"WHO?"** in the same gradient, filling the width.
- Handwriting: "do you want to be".
- In the centre sits a white **intake ticket**, styled like the case ticket (punch holes, Anton title, dotted rows):
  - Title: "BECOME"
  - Fields as dotted rows: Name (first name, optional), Role (text), Years of experience (a number; the level is worked out from it and shown beside it), City (text or "remote"), Show me as (woman / man / no preference)
  - Resume: a drop zone that says "drop your resume (PDF)" with a small "or paste text" link that opens a text area
  - A toggle for "use one posting instead", which opens a paste box for a single posting
  - Button: "become them →"
- The badge hangs top right as an empty sleeve: a blank card, no text.

### State 1: Meet them (persona forms, analysis running)

When you submit, the intake ticket folds up and away, and the persona arrives:

- The wordmark rewrites to the role, rising out of its baseline as in the brief's entrance.
- The handwriting writes on "senior · chicago".
- The persona photo fades in behind the wordmark, the cutout fades in over it.
- The badge drops in on its strap and settles, then the card **fills in line by line as the pipeline runs**. This is the loading screen, so the one to two minute wait reads as the persona being built:

  | Row | Fills when | Value |
  |---|---|---|
  | NAME | immediately | the person's first name |
  | CITY | immediately | CHICAGO |
  | MARKET | postings collected | 25 POSTINGS |
  | TOP SKILL | analysis done | SQL |
  | YOU | analysis done | 62% THERE |

- Card header: "FUTURE YOU" / "CARD", year "2026", role line under it. The role line already carries the role, so the first row is the person's **name** instead. If no name was given, the NAME row is left out and the card has four rows.
- The scroll hint reads "building your path…" with the drip animation, then switches to "scroll into your path" when the report is ready. Scrolling is disabled until then.

### State 2: The dive

Exactly the brief's dive: hero out, transition clip with the eased speed curve, laptop turns square and fills the view. No change to the motion.

**Without a clip: the code zoom.** The dive clips are not made yet, so the default dive is built from the still photos and a clip, when one exists for a persona, replaces it:

- After the hero-out, the hero layer (photo, wordmark, cutout, handwriting) scales about 2.6× around the laptop in the persona's hand (frame units: centre 942, 411; width 344) so it lands on the screen rectangle, blurring and fading out near the end. It takes 1150 ms with `cubic-bezier(.65,0,.35,1)`.
- Over the same time the case plate fades in from 62% scale with soft edges and grows to full size, then the screen flashes on as in the brief.
- The laptop does not visibly rotate to face the camera; the blur and cross-fade hide the change of angle.
- Reduced motion keeps the brief's plain dissolve: the hero fades to the case plate over 500 ms.

Both versions can be tried live in section 4 of `docs/preview.html`.

### State 3: The path (case mode)

The laptop screen shows HTML content instead of videos. It uses a dark screen style: black background, white Inter Tight text, the same glass sheen.

**Case 01: Where you stand**
- Screen: a big fit score ("62%"), then the 15 skills as rows. Each row has the skill name, a thin bar for the share of postings that ask for it, and a grade chip: filled dot = Strong, half dot = Partial, ring = Missing. Strong rows show the evidence line from your resume in small grey text.
- Ticket: title "WHERE YOU STAND"; rows "62% THERE", "6 STRONG · 4 PARTIAL · 5 MISSING", "25 POSTINGS".
- Description: key `// you, now`; text "— what the ideal you has that you already share, and what they have that you don't yet."

**Cases 02 to 04: one per project**
- Screen: the brief, the milestones as a numbered checklist, the tech as small pills, and at the bottom a highlighted "resume bullet when done" card.
- Ticket: title = project title in Anton (shortened to fit one line, full title on the screen); rows "~6 WEEKS", "CLOSES 3 GAPS", "BUILDS ON SQL".
- Description: key `// step 1`, `// step 2`, `// step 3`; text = the gaps this closes, e.g. "— closes Python, A/B testing and Tableau. Finish it and you are three skills closer."
- Counter: "02 / 04".

Prev and next buttons, wheel, swipe, keys and clicking the screen work as in the brief. Next on the last case wraps to case 01.

## Level: from years of experience to the search

The intake asks how many years of experience the person has. The level is derived from it, shown beside the field, written in the handwriting ("senior · chicago") and used to filter the postings.

| Years | Level | LinkedIn experience filter (`f_E`) | Title words excluded |
|---|---|---|---|
| 0 to 2 | entry | 2 (Entry level) | senior, sr, lead, principal, staff, manager, director |
| 3 to 5 | mid | 3, 4 (Associate, Mid-Senior) | intern, junior, principal, staff, director |
| 6 to 9 | senior | 4 (Mid-Senior) | intern, junior, entry, associate |
| 10 or more | staff | 4, 5 (Mid-Senior, Director) | intern, junior, entry, associate |

The filter works in three layers, because LinkedIn has no separate "mid" and "senior":

1. **LinkedIn's own filter**, passed to the Apify actor (`valig/linkedin-jobs-scraper`) through its `urlParam` input. The actor's description says it supports experience level, and `urlParam` passes extra search parameters; the exact format `urlParam` expects is **not confirmed** and needs one test run.
2. **Title words**, through the actor's `titleExclude` input, which is documented. This works even if layer 1 does not.
3. **Claude**, in the existing analysis call: it is told the person's years and level and ignores postings that ask for clearly more or fewer years. This is the only layer that can tell mid from senior.

`fetch_postings` gains a `level` argument and `analyze` gains `years`; both default to today's behaviour, so the Streamlit app keeps working.

## Nav tags

| Tag | Text | Does |
|---|---|---|
| t1 | the ideal you | back to the persona (the brief's "my studio") |
| t2 | your path | dive into case mode (the brief's "portfolio"); disabled until the report is ready |
| t3 | postings | later: a small sheet listing the postings used, with links. Not in the first build; the tag is shown but inactive |
| t4 | new target | back to State 0 with the form pre-filled |

Centre logo in case mode: the role, e.g. "SENIOR DATA ANALYST", at the brief's weight and tracking.

## The persona matches the person and the role

The persona is the future *you*, so it should look like the person using the tool. A photo cannot be generated per search in the time a demo allows, so the design picks one of four ready personas from two answers: how the person asked to be shown, and whether the target role is a data role.

| Show me as | Data roles (analyst, scientist, architect) | Every other role (engineer, designer, generic) |
|---|---|---|
| woman | **A**: Noctara, charcoal | **C**: Miravel, marigold |
| man | **D**: Valmonte, burgundy | **B**: Haldoren, green |
| no preference | A for analyst and scientist, D for architect | C for engineer, B for everything else |

- **Ask, never guess.** "Show me as" is a field on the intake ticket. The tool does not infer gender from the name or the resume: a guess can be wrong in a way that is hurtful, and the person can simply say.
- **"No preference" is a real option**, for people who would rather not say or who do not want to be shown as a woman or a man. It falls back to choosing by role alone, as the design did before.
- **The choice is only used to pick the photo.** It is not sent to the pipeline and does not affect the analysis.
- **The same role can look different for two people.** A woman and a man who both target Senior Data Analyst get the same wordmark, handwriting and report, in different studios with different personas.

The studio colours and tokens follow the persona, not the role. The role still sets the wordmark, through **role families** chosen by keywords:

| Family | Matches roles containing | Wordmark |
|---|---|---|
| analyst | analyst, analytics, BI | ANALYST |
| scientist | scientist, machine learning, ML, AI | SCIENTIST |
| architect | architect, architecture, data modeling | ARCHITECT |
| engineer | engineer, developer, software, backend, frontend | ENGINEER |
| designer | designer, UX, UI, product design | DESIGNER |
| generic | anything else | the first word of the role, up to 10 letters |

Rows are checked top to bottom and the first match wins, so "Data Architect" and "Software Architect" both land on architect.

Each persona needs a hero plate, a pixel-aligned cutout and the case plate (the laptop square to camera); a dive clip is optional. The badge PNG is shared.

- **Seniority shows in the styling**, not separate photos: the handwriting says the level, and the badge card's role line carries it.
- **The wordmark is always one word**, so `textLength` stretching never squashes a long title. The full title goes in the handwriting, the badge and the centre logo.

For the hackathon, all four personas have photos, so every combination in the table above works. A dedicated persona per family (scientist, designer) can come later.

### Persona assets in hand

Four personas come from four briefs, each regenerated as a Black person; prompts and rules are in `persona-prompts.md`.

| Persona | Studio | Shown for | Example role | Photos |
|---|---|---|---|---|
| A: woman, long loose curls, lace blouse, corded phone (Noctara) | charcoal to smoke grey | woman, data roles | Senior Data Analyst | done |
| B: young man, low fade, leather jacket and tie, brick phone (Haldoren) | deep green to mint | man, every other role | Product Manager | done |
| C: woman, long locs, butter-yellow suit, phone (Miravel) | marigold to pale butter | woman, every other role | Senior Software Engineer | done |
| D: man, long braids, burgundy suit, brick phone (Valmonte) | burgundy to warm cream | man, data roles | Senior Data Architect | done |

Every persona holds a phone to the ear in the right hand and the open laptop in the left, so the four read as one set and the dive works the same way for each.

Each persona brings its own colour tokens and stage gradient from its brief, so the page re-themes with the persona. Personas A and B take theirs from the Noctara and Haldoren briefs; C and D use these, from the Miravel and Valmonte briefs:

| Persona | `--stage-900` | `--stage-800` | `--accent` | Ink on the light floor | Stage gradient |
|---|---|---|---|---|---|
| C (marigold) | `#bd8d29` | `#d19a26` | `#fbeec0` | `#4a3206` for hint, description, nav and logo | `#be8e2a` → `#deb142` → `#f0cc66` → `#f9e6ab` → `#f9ecc7` |
| D (burgundy) | `#4a0d18` | `#821f2d` | `#f0d6c6` | white for hint, description and logo; `#3a0a14` for prev/next | `#4f0f1a` → `#852831` → `#b45355` → `#daa493` → `#ead3c1` |

The marigold stage is light from top to bottom, so persona C uses dark ink everywhere the others use white. The geometry (frame, screen rectangle, fitting maths) is the same in all four briefs, so one code path serves every persona. The badge photo crop differs slightly per persona: `-216px -23px` for C and `-203px -21px` for D.

## Visual system

Kept from the brief unchanged: the 1440×810 scene frame and its fitting maths, the edge-fade masks, the colour tokens, the stage gradient, Inter Tight / Anton / Caveat Brush, nav tag styling, ticket, buttons, entrance, dive, case switching, mobile layout and reduced motion.

Added:

- `--strong:#d9f99d` (lime), `--partial:#fde68a` (amber), `--missing:transparent` with a white ring. These are used only on the laptop screen, which is black, so they read clearly.
- Screen type: Inter Tight 500 at 15 frame units for rows, 700 for skill names, 900 at 120 units for the fit score.
- The screen content scrolls inside the laptop if it overflows. This is the one scrollable area; the wheel scrolls it while the pointer is over the screen and switches cases elsewhere.

## Architecture

Streamlit cannot do a full-screen page that captures every scroll and plays this motion, so the new front end is a separate page with a small Python server:

- `web/index.html` holds the brief's single file, with inline CSS and JS and no build step.
- `server.py` is FastAPI. It serves `index.html` and exposes `POST /api/analyze` (role, level, city, mode, posting text, resume file or text, use saved sample). The name and the "show me as" answer stay in the browser: the page uses them for the badge and the persona, and the server never receives them. It calls the existing `pipeline.py` unchanged.
- First build: one request, one JSON response. Later, to fill the badge in real steps, the server can stream progress as server-sent events: `collecting`, `collected` (with the count), `analyzing`, `done` (with the report).
- `app.py` (Streamlit) stays as it is. The first front end is also saved as the git tag `v1-original`.

This matches step 3 of "Growing past the hackathon" in the project document: the pipeline is kept and only the interface around it changes, except that the front end is plain HTML instead of Next.js.

## Copy

- Nav: "the ideal you", "your path", "postings", "new target"
- State 0: "WHO?", "do you want to be", "BECOME", "Name", "Role", "Years of experience", "City", "Show me as", "woman", "man", "no preference", "drop your resume (PDF)", "or paste text", "use one posting instead", "become them →"
- Hints: "building your path…", "scroll into your path"
- Badge: "FUTURE YOU", "CARD", "NAME", "CITY", "MARKET", "TOP SKILL", "YOU"
- Case buttons: "previous step", "next step"
- Errors appear in the hint line in the same style, e.g. "add a resume to begin"

Title: `Become — Job Fit Coach`.

## Decisions for the first build (Dec 5, 2026)

- **Desktop only.** No phone or tablet layout yet. (Added Dec 29, 2026: on phones and portrait tablets the badge becomes a card and the laptop screen becomes a full panel. See `.phone` in `web/index.html`.)
- **The dive is the code zoom.** Video clips come after the hackathon.
- **All four personas**, matched by "show me as" and role.
- **Case mode is in.** The postings sheet is out.
- **Audience: the tool is for its author for now**, so four Black personas is the intended set.
- **The page loads the `.webp` copies** (added Dec 29, 2026); the `.png` files are the originals.
- **Every image is local**, in `assets/personas/`: four plates, four cutouts, four laptop photos (`*-case.png`), the badge, and start and end frames for future clips. Nothing loads from Higgsfield.
- **Level comes from years of experience** and filters the search (see "Level" above).
- **Server: FastAPI plus one HTML file.** For the first build the page sends one request and gets the whole report back as JSON, with no streamed progress; the badge fills its first rows at once and the rest when the answer arrives. The saved sample is the demo default, with a live search as an option. Streamlit stays untouched as the fallback.
- **The personas keep their brief names**: Noctara, Haldoren, Miravel and Valmonte. Mockups show those names on the badge where the user's own name will go.

## Open decisions

1. **Image weight.** The folder is 42 MB of PNG. Convert to WebP before sharing the page with anyone on a slow connection.

## Key things to do

Added Dec 5, 2026. In the order they were listed, not yet prioritised.

1. **Fix the time it takes to load the data.** A live run waits on the Apify search and then the Claude analysis before anything appears. Options, cheapest first: keep the saved sample as the default, cache results per role, city and level, fetch fewer postings, and stream progress (the SSE step noted under "Architecture") so the badge fills while the rest loads.
2. **Show the business path.** Wording as given; what this screen or section contains still needs defining.
3. **Post and launch the business profile on LinkedIn.**
4. **Create the open source page on LinkedIn.**
5. **Build a job finder.** Use the person's profile (resume, role, years of experience, city) with a job search API to return matching jobs. This could bring back the postings sheet that was left out of the first build.
6. **Ideas to expand.** A running list; nothing recorded yet.
7. **Create the project on GitHub.** This folder already points at a GitHub repository (`isleDeli/job-fit-coach`), holding the first hackathon commit. Still to do: commit and push the new work (`assets/`, `docs/`, `server.py`, `web/`, the `pipeline.py` changes), keep `.env` (the Apify and Anthropic keys) out of it, and decide whether "Become" stays in that repository or gets its own. The LinkedIn open source page in item 4 links to this repository, so this comes first.
8. **Identify the blind spots in the project.** Review what has not been checked or thought through: untested paths, assumptions about the data, cost per run, privacy of resumes, and anything the demo hides. Write the findings down here.
9. **Look at the competitors and identify their weak spots.** List the tools that already do job-fit scoring, resume matching or skill-gap coaching, try each one, and write down where it falls short (price, generic advice, no live postings, no level filter, weak design, privacy). Use those gaps to decide what this tool should do better.
10. **Make the "still building" button bigger.** The loading indicator shown while the report is being built (the "building your path…" hint in the design) is too small to notice; increase its size.
