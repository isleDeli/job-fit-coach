---
assurance:
  id: t-1
  base: sha256:aa9dddb6107a284d7776127f63e972a59dcf83e1f9b82cc16ea24f34028186fb
---
# Missing resume blocks analysis with the specified error

> In Search live postings with Data Analyst title and both resume inputs empty, Analyze shows the specified error without a report.

## Step 1

At http://localhost:8501, open the Job Fit Coach screen and select Search live postings; set Job title to Data Analyst and leave both the resume PDF upload and the resume text box empty.

## Step 2 @verifies ac-3, ac-4

On the Job Fit Coach screen with both resume inputs empty, run Analyze, then assert the error reads "Upload a resume PDF or paste the resume text." and no analysis report appears below the inputs.
