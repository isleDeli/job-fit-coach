---
assurance:
  id: t-3
  base: sha256:b8a7ce200ae1a09d6731245e91eb0f3c91e60d31f55e4a6082c0d7854138e99b
---
# Pasted posting produces fit skills and a project

> Analyze a supplied resume against the documented pasted Data Analyst posting and receive its report.

## Step 1

At http://localhost:8501, open Job Fit Coach; select Paste one posting, enter Job title Data Analyst, paste "Data Analyst at Northwind. Required: SQL, Python, Tableau, A/B testing. Nice to have: dbt, Snowflake. You will build dashboards and analyse experiments for the product team." into Paste the job posting, and enter this resume text: Jordan Lee. Data Analyst. Skills: SQL, Excel, Python. Experience: Analyst at Acme Retail, 2023 to now. Built weekly sales dashboards in Excel and wrote SQL queries against the orders database to track revenue by region, cutting report time from 4 hours to 30 minutes.

## Step 2 @verifies ac-1

On the prepared Paste one posting form, run Analyze until the report finishes, then assert the completed report shows a Fit score.

## Step 3 @verifies ac-2

In the completed pasted-posting report, inspect the skills section, then assert a skills table is shown.

## Step 4 @verifies ac-11

In the completed pasted-posting report, inspect the projects section, then assert at least one project card is shown.
