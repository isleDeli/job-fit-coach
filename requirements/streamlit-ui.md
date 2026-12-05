# Job Fit Coach: Streamlit screen

The app runs locally at http://localhost:8501. It has one screen: inputs on the left (target role) and right (resume), an Analyze button, and a report below.

A saved sample of 25 "Data Analyst" / "Chicago" postings already exists, so tests use "Use saved sample (skip the scraper)" and never run a live scrape.

Sample resume text for tests:

> Jordan Lee. Data Analyst. Skills: SQL, Excel, Python. Experience: Analyst at Acme Retail, 2023 to now. Built weekly sales dashboards in Excel and wrote SQL queries against the orders database to track revenue by region, cutting report time from 4 hours to 30 minutes.

## Feature 1: Search with the saved sample

With "Search live postings" selected, the user enters Job title "Data Analyst" and Location "Chicago", ticks "Use saved sample (skip the scraper)", pastes the sample resume text into the "...or paste the text" box, and clicks Analyze.

The analysis takes up to two minutes. When it finishes, the report shows:
- a "Fit score" value as a percentage,
- a "Skills employers ask for" table with a "Your resume" column showing Strong, Partial or Missing,
- a "Projects to close the gaps" section with at least two project cards, each with a "Resume bullet when done" line.

## Feature 2: Paste one posting

The user selects "Paste one posting", enters Job title "Data Analyst", pastes a job posting into "Paste the job posting", pastes the sample resume text, and clicks Analyze.

Sample posting: "Data Analyst at Northwind. Required: SQL, Python, Tableau, A/B testing. Nice to have: dbt, Snowflake. You will build dashboards and analyse experiments for the product team."

When it finishes, the report shows a Fit score, the skills table and at least one project card.

## Feature 3: Missing resume

With "Search live postings" selected and Job title "Data Analyst" filled in, the user leaves both the resume upload and the resume text box empty and clicks Analyze.

The app shows the error "Upload a resume PDF or paste the resume text." and no report appears.
