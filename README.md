# Become: Job Fit Coach

Name the role you want and add your resume. Become compares the resume with current LinkedIn postings for that role, shows which skills you already prove and which are missing, and suggests two or three portfolio projects that close the gaps.

## How it works

1. **Collect:** the [valig/linkedin-jobs-scraper](https://apify.com/valig/linkedin-jobs-scraper) actor on Apify fetches up to 25 postings from the past month. You can also paste a single posting.
2. **Read:** Claude Haiku 5.5 lists the skills each posting asks for and groups different names for the same skill.
3. **Count:** the code counts how many postings ask for each skill and keeps the top 15.
4. **Coach:** Claude Opus 5.6 grades the resume against those skills (Strong, Partial or Missing), quoting the resume line behind each grade, and writes the project ideas.

The fit score is the share of those skills the resume covers, weighted by how many postings ask for each one. Partial counts as half. Scores can vary by a few points between runs.

In our tests a search took 30 to 45 seconds and cost about $0.08 in Claude usage, plus Apify's charge for a live search. Repeating a live search for the same role, city and level within 24 hours reuses its postings.

## What you need

- An [Anthropic API key](https://platform.claude.com/)
- An [Apify API token](https://console.apify.com/)
- Node 24

Copy `.env.example` to `.env` and fill in both values. Git ignores `.env`; never commit it.

## Run it on your computer

```bash
npm install
npm run build
npx netlify-cli dev --offline --dir dist
```

Open the address it prints. Choose **live search** the first time, because there are no saved postings yet. `demo/sample_resume.pdf` is a fictional resume you can try.

## Deploy to Netlify

1. Create a Netlify project from this repo. `netlify.toml` already has the build settings.
2. Add `ANTHROPIC_API_KEY` and `APIFY_TOKEN` to the project's environment variables.
3. Under **Identity** in the project, choose **Enable Identity**. Until you do, nobody can sign in or run an analysis.
4. Under Identity's registration settings, choose who can join: **Invite only** (you invite each person) or **Open** (anyone can create an account).
5. Deploy again so the functions pick up the keys.

Leave email confirmation on, so people can't get extra searches by making up addresses.

## Sign-in and daily limits

Everyone signs in before running an analysis on Netlify. Every analysis spends your Anthropic and Apify credits, so there are two daily limits. To change them, set these environment variables and deploy again:

| Variable | Default | What it limits |
|---|---|---|
| `DAILY_LIMIT_PER_PERSON` | 3 | Analyses one person can run in a day |
| `DAILY_LIMIT_TOTAL` | 25 | Analyses everyone together can run in a day |

Days change at midnight UTC. A failed analysis is given back to the person but still counts toward the total, because it may have cost money. At about $0.08 a search, the default total is about $2 a day, or $60 in a month where every search is used, plus Apify.

Each search is also limited in size, so one search can't cost far more than usual: 20,000 characters for a pasted resume or job posting, and 10 pages, 4 MB and 60,000 tokens for a PDF. Anything bigger is turned away with a message and doesn't use up a search. These are set in `netlify/lib/size.ts`.

Netlify Identity doesn't run on your own computer, so `netlify dev` skips sign-in, and it has no limits unless you set the variables. The Python version has neither, so don't put it on a public server as it is.

## Python version

The same analysis also runs in Python, with the same page (FastAPI) or a simpler Streamlit screen:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn server:app --port 8000
.venv/bin/streamlit run app.py
```

The last two commands are alternatives; run one of them.

## Privacy

- On Netlify, a resume is deleted from storage when its analysis starts. The report is deleted once the page receives it. Anything left behind is removed by the first new submission made after it is an hour old.
- The resume goes to Anthropic for the analysis. Claude Opus 5.6 requires 30-day data retention there.
- Netlify Identity stores account emails and passwords; the app never stores them. The app counts searches by account ID and deletes those counts after the day ends, when the next search is submitted.
- The name you type stays in the browser.
- Collected postings are saved for reuse: in Netlify Blobs, or in `data/` for the Python version. Git ignores `data/`.

## Where things are

| Path | What it is |
|---|---|
| `web/index.html` | The page |
| `netlify/functions/` | Submit a job, run it in the background, collect the report |
| `web/auth.js` | The sign-in card |
| `netlify/lib/access.ts` | Sign-in check and daily limits |
| `netlify/lib/size.ts` | Size limits for each search |
| `netlify/lib/pipeline.ts` | Scraping, counting and prompts |
| `pipeline.py` | The same pipeline in Python; keep the prompts in step |
| `server.py`, `app.py` | FastAPI server and Streamlit screen |
| `docs/` | Design notes |
