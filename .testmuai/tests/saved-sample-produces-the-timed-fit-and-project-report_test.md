---
assurance:
  id: t-2
  base: sha256:4293a2d5c02146e525958e2656dd36a48a4a6244a9ff525ed734a11ae10fdec1
---
# Saved sample produces the timed fit and project report

> Analyze the supplied resume against the existing sample of 25 Chicago Data Analyst postings without a live scrape, yielding the documented report.

## Step 1

At http://localhost:8501, open Job Fit Coach; under Search live postings enter Job title Data Analyst and Location Chicago, select Use saved sample (skip the scraper), and enter this text in ...or paste the text: Jordan Lee. Data Analyst. Skills: SQL, Excel, Python. Experience: Analyst at Acme Retail, 2023 to now. Built weekly sales dashboards in Excel and wrote SQL queries against the orders database to track revenue by region, cutting report time from 4 hours to 30 minutes.

## Step 2 @verifies ac-1, ac-5, ac-6

From the prepared saved-sample Search live postings form, run Analyze and observe completion, then assert the report appears within two minutes and its Fit score is shown as a percentage.

## Step 3 @verifies ac-2, ac-7, ac-8

In the completed saved-sample report, inspect Skills employers ask for, then assert the skills table is present, its Your resume column is present, and every status displayed in that column is Strong, Partial or Missing.

## Step 4 @verifies ac-9, ac-10

In the completed saved-sample report, inspect Projects to close the gaps, then assert at least two project cards appear and every card includes a Resume bullet when done line.
