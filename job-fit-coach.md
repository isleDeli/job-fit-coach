# Job Fit & Skill Gap Coach: Project Document

Dec 5, 2026 · @Delilah

## Summary

The product tells a job seeker which skills their target role demands, which of those their resume already proves, and which projects would close the gaps.

A user names a role (for example "Data Analyst, Chicago") and uploads a resume. The system collects 30 to 50 live postings for that role, ranks the skills employers ask for most, compares them with the resume, and returns three things:

- **Matches:** required skills the resume already shows, with the resume line that proves each one.
- **Gaps:** required skills the resume is missing or shows only weakly, ranked by how often postings ask for them.
- **Project ideas:** two or three portfolio projects, each designed to cover several gaps at once, with a scope, a tech list and a resume bullet the user can claim on completion.

The difference from existing resume scanners is the unit of comparison and the output. Scanners score one resume against one posting and stop at a keyword list. This product compares against the whole market for a role and ends with something to build.

## User flow

One analysis takes the user from a role name to a project plan in six steps.

1. **Name the target.** The user enters a job title, a location (or "remote") and a seniority level. As an alternative, they paste one to five specific postings they want to apply to.
2. **Add the resume.** The user uploads a PDF or DOCX, or pastes text. The parsed skills are shown back so the user can correct anything the parser missed.
3. **Wait for the market scan.** The system gathers postings and extracts skills. This takes roughly 30 to 90 seconds on a fresh role and is near-instant when the role was scanned recently.
4. **Read the skill profile.** A ranked list shows each skill, the share of postings that ask for it, and whether postings call it required or nice-to-have.
5. **Read the match and gap report.** Each skill is marked Strong, Partial or Missing against the resume, with the evidence line for matches and an overall fit score.
6. **Pick a project.** The user sees two or three project ideas, each tagged with the gaps it closes, and can ask for alternatives or a different difficulty level.

## Scope

Version 1 is a single-user web app that runs one analysis end to end; accounts, tracking and anything beyond tech-adjacent roles wait for later versions.

| Area | In version 1 | Later |
|---|---|---|
| Roles | Tech and data roles, where skills are concrete and project-shaped | Any profession |
| Job input | Role search through one data source, plus paste-a-posting | Several sources merged, saved searches |
| Resume input | PDF, DOCX, pasted text | LinkedIn profile, GitHub profile as extra evidence |
| Output | Skill profile, match and gap report, project ideas | Learning resources, resume rewrite suggestions, progress tracking as projects are finished |
| Users | No login; an analysis lives at a private link | Accounts, history, re-scan when the market shifts |
| Region | United States, English postings | Other countries and languages |

## Data sources

The recommendation is an Apify LinkedIn jobs actor as the primary source, the JSearch API as a fallback, and pasted postings as an always-available third path, all behind one adapter interface.

The one hard requirement is the full job description. Skills live in the body of a posting, so any source that returns only a snippet is unusable for this product.

| Source | Full description | Cost for 50 postings | Free allowance | Main limit |
|---|---|---|---|---|
| Apify: LinkedIn Jobs Scraper (valig) | Yes, text and HTML | About $0.02 ($0.28 to $0.40 per 1,000) | Apify free plan: $5 of usage a month, about 250 analyses | Community-maintained; can break when LinkedIn changes its pages |
| Apify: Indeed Scraper (misceres) | Yes, text and HTML | About $0.15 ($3.00 per 1,000) | Same $5 a month, about 33 analyses | Ten times the LinkedIn actor's price; maintained by Apify itself |
| JSearch API | Yes | About $0.01 on the $25 plan (5 requests of 10 jobs) | 200 requests a month, about 40 analyses | Slow: a median 6.3 s per request, since each is a live Google for Jobs query |
| Adzuna API | No, snippets only | Free | 250 calls a day, 2,500 a month | Ruled out: no full description, and commercial use is limited to a 14-day trial |
| Pasted posting or URL | Yes | Free | Unlimited | The user does the collecting; no market-wide view from one posting |

Prices and limits were read from the linked pages on December 5, 2026. The Apify free plan stops all runs until the next monthly cycle once the $5 is used (Apify pricing).

### Job postings, not profiles of people in the role

The product analyzes job postings only. Profiles of people who already hold the role are left out for three reasons.

- **Postings answer the user's question.** A posting states what an employer will screen for now. A profile shows what one person chose to list, often years after they were hired under different requirements.
- **Profiles are personal data.** Collecting named individuals' work histories brings privacy-law duties and is the kind of scraping LinkedIn pursues hardest. Postings are company-published adverts with no such weight.
- **Postings are structured for the task.** They separate required from preferred skills. Profile skill lists are self-reported, unranked and padded.

Profile data could later add a "how people got here" view, but it is not needed for matches, gaps or project ideas.

### The posting record

Every source must fill the six required fields below; an actor that cannot is rejected.

| Field | Need | Used for |
|---|---|---|
| Job id from the source | Required | Removing duplicates; cache key |
| Title | Required | Filtering out off-target results (a "Data Analyst" search returns "Data Analyst Manager") |
| Company name | Required | Removing the same job reposted by one company; capping any one employer's share of the sample |
| Full description, with its headings and bullets intact | Required | Skill extraction; the structure is what separates required from preferred |
| Posted date | Required | Keeping only postings from the last 30 days |
| Posting URL | Required | Linking the user back to the original |
| Location | Wanted | Confirming the search matched; remote versus on-site |
| Experience level | Wanted | Matching the user's seniority without asking the model to guess it |
| Employment type | Wanted | Dropping contract or internship roles when the user wants full-time |
| Salary | Optional | Shown in the report when present; most postings omit it |
| Recruiter name and profile link | Discard | Personal data with no use here; dropped before saving |

The search itself needs four inputs: keywords, location, a posted-within filter and a result limit. Title include and exclude filters are a strong plus, because they cut off-target results before they are paid for.

### How the LinkedIn actor fits

The valig LinkedIn Jobs Scraper is the primary data source. The app calls it with `keywords` (the role), `location`, `datePosted` set to the past month, `limit` and, where needed, `titleInclude` and `titleExclude`. In two runs of 25 postings each it filled every required field on every posting.

The fields split into three groups:

| Use | Fields | Note |
|---|---|---|
| Trusted | `id`, `title`, `companyName`, `location`, `postedDate`, `url`, `descriptionHtml` | Filled on 50 of 50 postings |
| Used when present | `salary` | Filled on 2 of 25 and 8 of 25; otherwise read from the description text |
| Ignored | `experienceLevel`, `contractType`, `workType`, `sector`, `applyUrl`, `description` | Wrong, empty or misplaced; details below |

Four details from its output shape the build:

- **Use `descriptionHtml`, not `description`.** The plain-text field runs lines together ("Role:Developing low latency..."), which erases the boundary between an "Essential skills" list and a "Beneficial skills" list. Convert the HTML to text with line breaks kept.
- **Not every heading is bold.** Some postings put "Must-Haves" or "Nice-to-Haves" on a plain line above a list. A short line directly before a list is treated as a heading.
- **Seniority is not searchable and not reliable in the output.** The actor has no experience-level input, and `experienceLevel` read "Not Applicable" on 16 of 25 software engineer postings and "Mid-Senior level" on two "Software Engineer I" postings. Seniority is read from the title and description, and each search requests about 80 postings to end with 50 usable ones.
- **Other metadata is unusable.** `contractType` read "Volunteer" on two paid full-time roles, `workType` holds the industry, and `sector` and `applyUrl` were empty every time. `postedDate` can be older than the "posted ago" text when a job is reposted; `postedDate` is the one stored.

These points come from real output: the Data Analyst test run and a Software Engineer run, both described under Test run results.

### Actor shortlist

Five actors go into the test run: four for LinkedIn and one for Indeed as a second source. The ranking below comes from Apify Store listings read on December 5, 2026; the test run results follow the table.

| Rank | Actor | Cost for 50 postings | Monthly users | Rating | Strength | Open question |
|---|---|---|---|---|---|---|
| 1 | valig/linkedin-jobs-scraper | $0.02 | 10,879 | 4.0 (29) | Description as text and HTML; title include and exclude filters | No experience-level search filter |
| 2 | curious_coder/linkedin-jobs-scraper | $0.10 | 11,925 | 4.5 (145) | Most used and most reviewed; text and HTML; seniority and employment type in output | Five times the price of rank 1; no title or experience filters |
| 3 | cheap_scraper/linkedin-job-scraper | $0.04 | 5,035 | 4.4 (42) | Best filters: experience level, title include and exclude, built-in duplicate removal; publishes its output schema | Description is plain text only; line breaks must be checked |
| 4 | kaix/linkedin-jobs-scraper | under $0.01 | 453 | 5.0 (1) | Cheapest; text and HTML; experience-level filter | New and lightly used; reliability unknown |
| Second source | valig/indeed-jobs-scraper | under $0.01 | 6,760 | 4.7 (18) | Adds Indeed coverage at almost no cost | Only five inputs; output fields not yet seen |

Costs use free-plan prices and include the per-run start fee.

Three actors were looked at and dropped. `fantastic-jobs/advanced-linkedin-job-search-api` is rated 2.95 and costs $0.26 per 50. `openclawai/job-board-scraper` covers several boards in one run but costs $0.25 per 50. `bebity/linkedin-jobs-scraper` matches rank 1 on fields at nearly four times the price.

The test is the same search on each actor: "Data Analyst", Chicago, posted in the past month, 25 results. Each result set is scored on required fields filled, description structure kept, share of off-target titles, duplicates, run time and actual charge.

### Test run results

valig/linkedin-jobs-scraper stays the primary source: it returned 25 on-target postings with every required field for $0.011. All five actors ran once on December 5, 2026 with the test search; the five runs cost $0.10 in total.

| Actor | Returned (asked 25) | Titles with "data analyst" or "analytics" | Description | Run time | Charge | Verdict |
|---|---|---|---|---|---|---|
| valig/linkedin-jobs-scraper | 25 (24 unique) | 25 | HTML with lists in all 25; plain text has no line breaks | 38 s | $0.011 | Primary |
| curious_coder/linkedin-jobs-scraper | 22 | 22 | HTML with lists, and plain text with line breaks | 32 s | $0.050 | Backup: 19 of its 22 postings are the same ones valig returned, at 4.5 times the price |
| cheap_scraper/linkedin-job-scraper | 25 | 14 | Plain text only, line breaks kept | 13 s | $0.038 | Not primary: 11 of 25 were other analyst roles (business, sales, digital) |
| kaix/linkedin-jobs-scraper | 12 | 12 | HTML with lists; plain text has no line breaks | 11 s | $0.002 | Dropped: returned under half the postings asked for |
| valig/indeed-jobs-scraper | 25 | 11 | HTML with lists in 24; plain text with line breaks | 6 s | $0.004 | Second source |

Every actor filled job id, title, company, full description, posted date, URL and location on every posting. Descriptions ran from about 1,600 to 11,900 characters, so none returned a snippet.

Four findings change the build:

- **Seniority cannot come from the scraper.** Three LinkedIn actors report "Not Applicable" for about 90% of postings, and kaix disagrees with them on the same jobs (it labels a "Sr. Data Analyst" posting "Entry level"). Seniority is read from the title and description in the skill-extraction step.
- **Deduplicate by job id.** valig returned one posting twice.
- **valig's industry lands in the wrong field.** `workType` holds the industry ("Law Practice", "Higher Education") and `sector` is empty. Neither field is required.
- **Indeed needs a title filter and adds salary.** It matches titles loosely, and its date filter stops at 14 days. It returned a salary range on 22 of 25 postings; valig's LinkedIn run returned one on 2 of 25. Six of those ranges have no dollar figure in the posting text, so they may be Indeed estimates.

cheap_scraper is the only actor that returned years-of-experience (21 of 25) and salary (18 of 25) from LinkedIn, and it has a title-include filter that was not used in this test. A later read of 50 of its postings found errors in both fields, described below.

This is one search run once per actor, so kaix's short count could be a one-off. Two further runs on other roles and cities follow.

### Runs on other roles and cities

Two more result sets were read by hand on December 5, 2026. They used different searches, so they show how each actor behaves on new roles, not a like-for-like ranking. Run time and charge were not recorded.

| Actor | Search | Returned | On-target titles | Duplicates | Recruiter data |
|---|---|---|---|---|---|
| valig/linkedin-jobs-scraper | "Software Engineer", San Francisco area, past month | 25 (24 unique) | 25 of 25 | 1 exact repeat | None |
| cheap_scraper/linkedin-job-scraper | "data scientist", Toronto | 39 | About 20 exact; 9 ML or applied scientist; 10 analyst, actuarial or consulting | None | Name and profile link on 3 of 50 across both searches |
| cheap_scraper/linkedin-job-scraper | "AI Engineer", Montreal | 11 | 1 of 11 | None | See above |

valig held up on a second role: every required field filled, every title on target, HTML structure kept, no personal data. These runs add six findings:

- **Senior roles dominate.** Of valig's 25 software engineer postings, 15 were Senior or Staff, 4 entry level and 6 unlevelled. A user aiming at a junior role needs the profile built from postings at their level.
- **One employer can post the same job several times.** Four companies had two postings each in the valig set, one pair with identical requirements under different job ids. Counted as separate postings, they inflate that employer's skills.
- **Most of a description is not about skills.** Company blurbs, benefits and equal-opportunity statements make up a large share of the text.
- **Not every result is a job.** The Montreal set included a paid research panel and a "proactive recruitment" notice.
- **Canadian searches return French.** Five postings were French only and two bilingual; one employer posted the same job twice, once in each language, under different ids.
- **A posting can contain instructions.** One told applicants to send a request to a web address. Posting text is handled as data and is never followed.

cheap_scraper remains the backup LinkedIn actor. Using it means three clean-up steps valig does not need: drop the recruiter name and profile link, strip the "Show more Show less" suffix from each description, and remove the tracking parameter from each job URL. Its `yearsOfExperience` and `salaryInfo` fields were wrong often enough (a company's "20+ years" history read as experience, benefit amounts read as salary) that they are not used.

### Why Apify first

- **Cost:** two cents per analysis on the LinkedIn actor, and the free plan covers development and early users.
- **Fit:** an actor takes a job title and location and returns structured records with description, company, location, posting date and URL. No parsing of raw HTML is needed.
- **Async by design:** a run is started through the API and Apify calls a webhook when the dataset is ready, which matches a background-job architecture.

### Why a fallback matters

Scraper actors fail without warning when the target site changes. The collector calls sources through one interface (`search(role, location, limit) -> Posting[]`), so switching from the Apify actor to JSearch is a configuration change, not a rewrite. Pasted postings use the same `Posting` shape and skip the collector.

### Terms of service

LinkedIn and Indeed prohibit automated collection in their terms, and the actors work by reading public pages without logging in. For a personal or portfolio project at low volume this is a common and low-risk practice. For a commercial launch, the safer base is a licensed API, which is the second reason the adapter interface exists. Three rules reduce exposure in either case:

- Store postings for analysis only; never republish full posting text.
- Show users derived skills and a link back to the original posting.
- Cache per role and cap postings per analysis at 50, so request volume stays small.

## Architecture

A web app talks to one backend, and the backend owns three jobs: collecting postings, parsing the resume, and running the analysis.

The browser never calls Apify or the model directly; API keys stay on the server. The analysis pipeline is the core of the product and the only part with real design risk.

### How one analysis runs

1. The web app posts the role, location and resume to the backend, which creates an analysis record with status `collecting` and returns its id.
2. The job collector checks the cache. If a role profile for the same title, location and seniority is under 7 days old, steps 3 and 4 are skipped.
3. Otherwise the collector starts an Apify actor run and stores the run id. Apify calls a backend webhook when the run finishes.
4. The webhook handler fetches the dataset, drops duplicates and postings with descriptions under 200 characters, and saves the rest.
5. The resume parser runs in parallel with steps 2 to 4, so it is finished before postings arrive.
6. The pipeline extracts skills from each posting, builds the role profile, matches it to the resume and generates project ideas. Status moves through `extracting`, `matching` and `done`.
7. The web app polls the status every two seconds and renders each part of the report as it becomes available.

### Recommended stack

| Layer | Choice | Reason |
|---|---|---|
| Front end | Next.js with TypeScript | Full control of the interface, sign-in and saved history; replaces the hackathon's Streamlit screen |
| Backend API | Python with FastAPI, wrapping `pipeline.py` | The pipeline written for the hackathon is reused as it is; the Apify and Anthropic clients are both first-class in Python |
| Database | Postgres on Supabase, with pgvector | Relational records plus embedding search for skill matching in one place; free tier; file storage and auth are there when accounts arrive |
| Background work | Apify webhook plus a job table polled by a worker in the backend | No extra queue service to run in version 1 |
| Job data | apify-client behind a `JobSource` interface | Sources can be swapped without touching the pipeline |
| Model | Claude API with structured outputs: Haiku 5.5 for per-posting extraction, Sonnet 5.5 for matching and project ideas | Extraction is high-volume and simple; project ideas need stronger reasoning |
| Resume parsing | PDF sent to Claude as a document; DOCX converted to text first | Handles multi-column layouts that text extractors scramble |
| Hosting | Vercel for the front end; a container host such as Render or Fly.io for the backend | Each is the low-effort option for its half; long steps run in the worker, not in the request |

This is the stack for the full version. The hackathon build uses the same Python pipeline behind a Streamlit screen, with no database, worker or separate front end; the steps between the two are under [One-hour hackathon build](#one-hour-hackathon-build).

## Analysis pipeline

The pipeline prepares the postings, then runs five stages. Each step writes a stored, inspectable result so a bad output can be traced to the step that produced it.

### Posting preparation

These steps run in code on every result set before any model call. Each comes from a problem seen in the test runs.

1. **Deduplicate by job id.** The scraper can return the same posting twice.
2. **Convert `descriptionHtml` to text with structure kept.** Headings and list items stay on their own lines, and a short line directly before a list is marked as a heading.
3. **Strip boilerplate.** Sections headed as company description, benefits, compensation or equal-opportunity statements are removed before extraction. This also cuts model cost.
4. **Merge near-duplicates from one employer.** Postings from the same company whose requirement text is almost identical count once. This also covers the same job posted in two languages.
5. **Cap each employer.** After merging, one company contributes at most three postings to a profile.

Posting text is passed to the model as data inside a marked block, and the prompt tells the model to ignore any instructions found in it.

### The five stages

1. **Classify and extract skills per posting.** One model call per posting returns JSON with three parts.
   - *Relevance:* whether the posting is a real job for the target role; research panels, talent-pool notices and off-target titles are set aside and not counted.
   - *Seniority:* entry, mid, senior or staff, read from the title and the years asked for, because the scraper's own field is unreliable.
   - *Skills:* each item has the skill name in English whatever the posting's language, a category (language, framework, tool, cloud, method, domain, soft skill), a level (required or preferred) and the sentence it came from.

   Calls run in parallel, about 50 per analysis.
2. **Normalize.** "Postgres", "PostgreSQL" and "Postgres DB" must count as one skill. Each extracted name is embedded and matched to the nearest entry in a canonical skill table; names with no close match are added as new entries. The table starts with a few hundred hand-checked tech skills and grows with use.
3. **Build the role profile.** Only postings marked relevant and at the user's target seniority are counted; if fewer than 20 remain, the next level up is added and the report says so. For each canonical skill, compute the share of postings that mention it and the share that mark it required. The weight is `0.7 × required share + 0.3 × preferred share`. Skills in fewer than 10% of postings are dropped as noise. The top 25 form the profile.
4. **Match the resume.** The resume parser has already produced skills with evidence lines. Each profile skill gets one of three grades:
   - **Strong:** the resume shows the skill used in a project or job, with a concrete result.
   - **Partial:** the skill is listed, or a close relative is shown (for example MySQL when postings ask for PostgreSQL).
   - **Missing:** no evidence.

   The fit score is the weighted share of the profile that is covered, counting Strong as 1 and Partial as 0.5.
5. **Generate project ideas.** The model receives the Missing and Partial skills with their weights, the user's Strong skills, and the role. It returns two or three projects. Each has a one-paragraph brief, the gaps it closes, a tech list, three to five milestones, an estimated effort in weeks, and the resume bullet the user could write afterward. The prompt requires each project to cover at least three gaps and to build on a skill the user already has.

### Quality checks

Two things decide whether users trust the report, and both get a test set before launch.

- **Extraction accuracy:** 30 postings labeled by hand, compared with model output. Target: at least 90% of hand-labeled required skills found, and under 10% invented.
- **Match honesty:** 10 resumes with known skills. A skill listed only in a "Skills" line must grade Partial, never Strong. Every Strong grade must quote a real resume line.

A third test set covers the classification step: 50 postings from the test runs labeled by hand for relevance and seniority. Target: at least 90% agreement on each.

## Data model

Seven tables hold everything; postings and role profiles are shared across users, while resumes and analyses belong to one user.

| Table | Key fields | Notes |
|---|---|---|
| `role_queries` | id, title, location, seniority, source, fetched_at | One row per market scan; the cache key is title + location + seniority |
| `postings` | id, role_query_id, source, source_job_id, title, company, location, description, url, posted_at | Unique on source + source_job_id to prevent duplicates |
| `skills` | id, canonical_name, category, aliases, embedding | The canonical skill table used for normalization |
| `posting_skills` | posting_id, skill_id, level, source_sentence | Output of stage 1 and 2 |
| `role_profiles` | role_query_id, skill_id, required_share, preferred_share, weight, rank | Output of stage 3; reused for every user who asks for the same role |
| `resumes` | id, owner_token, file_path, parsed_text, parsed_skills (JSON with evidence lines), created_at | Deleted on request or after 30 days |
| `analyses` | id, resume_id, role_query_id, status, fit_score, matches (JSON), gaps (JSON), projects (JSON), created_at | One row per report; the private link points here |

## Cost, privacy and risks

Job data costs about two cents per fresh analysis; model usage is the larger cost, and caching role profiles is what keeps both low.

### Cost per analysis

- **Job data:** about $0.02 for 50 LinkedIn postings through Apify, and nothing when the role profile is cached.
- **Model, market side:** about 50 extraction calls of roughly 1,200 input tokens each, on the small model. This cost is shared: it is paid once per role per week, not once per user.
- **Model, user side:** one resume parse, one matching call and one project-idea call on the larger model, roughly 10,000 input and 3,000 output tokens in total. This is paid on every analysis.

The dollar figure for model usage is an open item: price it against the current Anthropic rate card once the prompts exist and token counts are measured.

### Privacy

A resume holds a name, phone number, address and work history, so it is the most sensitive data in the system.

- Strip contact details before the resume text is sent to the model; the analysis needs skills and experience, not identity.
- Store resume files in a private bucket, reachable only through the backend.
- Delete resumes and their analyses after 30 days, and give the user a delete button that works immediately.
- State plainly on the upload screen what is stored, for how long, and that the text is processed by a third-party model.

### Risks

| Risk | Likelihood | Response |
|---|---|---|
| The Apify actor breaks or changes its output | High over a year | `JobSource` adapter with JSearch as fallback; validate every record against the `Posting` schema |
| Extracted skills are noisy ("communication", "team player" crowd out real skills) | High | Category field lets the report separate technical from soft skills; quality test set from the pipeline section |
| The match overstates the resume | Medium | Strong grade requires a quoted evidence line; user can correct parsed skills |
| Project ideas are generic ("build a to-do app") | Medium | Prompt requires three or more gaps per project and a domain tied to the target role; user can regenerate |
| A site objects to scraping | Low at this volume | Rules in the data sources section; licensed API path is ready |
| Free-plan credits run out mid-month | Medium once there are users | Cache hit rate is tracked from day one; a spend cap in Apify prevents surprise bills |

The test runs added four risks that are specific to the scraped data:

| Risk | Likelihood | Response |
|---|---|---|
| Senior postings dominate the profile shown to a junior user | High | Seniority is classified per posting and the profile is built at the user's level |
| One employer with several postings skews the skill counts | High | Near-duplicates are merged and each employer is capped at three postings |
| Off-target or non-job results are counted | Medium on valig, high on the backup actor | Relevance is classified per posting; title include and exclude filters are set on the search |
| A posting contains text written to steer an AI reader | Low, seen once in 75 postings | Posting text is passed as data and instructions in it are ignored |

## One-hour hackathon build

The hackathon version is a small Python app that goes from a role and a resume to a gap report in a single screen. It has two files: `pipeline.py` holds the scraper call, the preparation steps, the resume parsing and the model call as plain functions, and `app.py` is the Streamlit screen that calls them. No Streamlit code goes in `pipeline.py`, which is what lets the pipeline outlive the interface. The build keeps the core of the product and drops everything that exists to serve many users.

### What is in

- **One screen.** A role box, a location box, a paste box for a single posting, and a resume upload (PDF or pasted text).
- **One scraper run.** valig/linkedin-jobs-scraper for 25 postings from the past month, called through the Apify Python client, which waits for the run to finish (about 40 seconds in the test run). Paste mode skips this and analyses the pasted posting alone.
- **Two preparation steps.** Deduplicate by job id, and convert `descriptionHtml` to text with line breaks kept.
- **One model call.** All postings and the resume go to Claude Fable 5.1 (`claude-fable-5-1`) at medium effort in one request. The posting text is marked as data. The reply is JSON with three parts: the top 15 skills with the number of postings that ask for each, a Strong, Partial or Missing grade per skill with the resume line that supports it, and two or three project ideas that each cover at least three gaps.
- **One report.** A skills table with the grades, and a card for each project idea.

### What is cut

| Cut from the full design | Effect on the demo |
|---|---|
| Database, cache and accounts | Nothing is saved; each run starts fresh |
| Background worker and webhook | The screen shows a spinner for about a minute |
| Per-posting extraction and embedding-based normalization | The model merges skill names itself; counts are approximate |
| Seniority filter, employer cap, boilerplate stripping | Senior postings and repeat employers can skew the profile |
| Fallback job source | If the scraper fails, the saved sample is used |
| Test sets | Accuracy is checked by eye |

### Schedule

| Minutes | Work | Done when |
|---|---|---|
| 0 to 10 | Create the project, install Streamlit and the Apify, Anthropic and PDF libraries, load both keys from a local `.env` file | A blank Streamlit page runs |
| 10 to 25 | Call the actor, deduplicate, convert the HTML, save the result to a JSON file | 24 or more postings print for a test role |
| 25 to 45 | Write the prompt and the single model call; parse the JSON reply | A gap report prints for a real resume |
| 45 to 55 | Lay out the skills table and project cards | The report reads well on screen |
| 55 to 60 | Rehearse the demo once from start to finish | One clean run, live or from the saved file |

### Before the clock starts

- An Apify API token and an Anthropic API key are in hand and stored in the `.env` file, which is never committed or shared.
- A resume file is ready to upload.
- The demo role is chosen, and one scraper result for it is saved to disk. If the live run is slow or fails on stage, the app loads the saved file.

### Growing past the hackathon

The pipeline is kept at every step; only the interface around it is replaced.

| Step | What changes | What stays |
|---|---|---|
| 1. Hackathon | `app.py` and `pipeline.py`, nothing saved | |
| 2. Personal tool | A small database (SQLite or Supabase) saves reports and caches role profiles for 7 days; the preparation steps and per-posting extraction from the Analysis pipeline section are added to `pipeline.py` | `app.py`, the scraper call, the prompts |
| 3. Product | `pipeline.py` is wrapped in a FastAPI service with a background job for the scraper run; a Next.js front end replaces `app.py`; accounts are added | All of `pipeline.py` |

Streamlit is the part with a ceiling. It reruns the script on every click and keeps each session in server memory, which suits one user and a demo audience but not sign-in, saved history or many people at once.

## Build roadmap

Six milestones take the project from a command-line proof to a shareable web app; the first two contain all the product risk and need no user interface.

| # | Milestone | What gets built | Done when |
|---|---|---|---|
| 1 | Data proof | A script that runs the Apify actor for one role and saves 50 postings as JSON | 50 postings with full descriptions on disk for three different roles |
| 2 | Pipeline proof | Extraction, normalization and role profile as scripts over the saved JSON | The top 15 skills for "Data Analyst" look right to a human, and extraction passes the 30-posting test set |
| 3 | Resume and match | Resume parser, match grading, fit score | A real resume produces a gap list its owner agrees with |
| 4 | Project ideas | Project generation prompt and output schema | Each idea covers three or more listed gaps and none is a generic tutorial project |
| 5 | Web app | Database, API routes, webhook, the six screens from the user flow | A stranger completes an analysis from a link with no help |
| 6 | Hardening | Caching, fallback source, privacy controls, error states, spend cap | A second request for the same role returns in under 10 seconds, and a forced actor failure still yields a report |

Milestones 1 to 4 can live in one small repository of scripts. If the output at milestone 4 is not useful, the web app is not worth building, and that is known before any interface work is done.

## Open decisions

Six items are decided. One is still open: the model cost per analysis, which is measured once the app runs.

- [x] **Purpose of the project.** Decided: a hackathon demo that must be built in one hour, and a personal tool afterward. The first build is a single-user cut of version 1, with no accounts and no public users.
- [x] **Primary job source.** Decided: valig/linkedin-jobs-scraper on Apify. cheap_scraper is the backup LinkedIn actor and JSearch the fallback outside Apify.
- [x] **Stack.** Decided: Python throughout. Streamlit is the interface for the hackathon build and the personal tool; the full version keeps the Python pipeline behind a FastAPI service and adds a Next.js front end.
- [x] **Role coverage in version 1.** Decided: tech and data roles only.
- [x] **Input mode at launch.** Decided: paste-a-posting is in from the start, alongside role search.
- [x] **Accounts.** Decided: private link only for now, with no sign-in.
- [ ] **Model cost per analysis.** The hackathon build uses Claude Fable 5.1 at medium effort for its single call. Record the token counts from the first real run and price them against the current rate card. The full version's split between a small model for extraction and a larger one for matching is revisited with those numbers.

## Sources

- Apify: LinkedIn Jobs Scraper by valig
- Apify: Indeed Scraper by misceres
- Apify pricing
- OpenWeb Ninja: Best Job Posting APIs in 2026 (JSearch and Adzuna limits; written by JSearch's vendor)
- Headcount Labs: Free job posting APIs in 2026 (Apify free plan and Adzuna terms; written by a competing vendor)
