# Root Cause Analyzer

A lightweight service for analyzing logs and identifying failure causes in CI/CD pipelines.

The goal of this project is simple: instead of manually digging through logs, send them to this service and get a quick breakdown of what went wrong and how to fix it.

---

## What it does

- Accepts logs or structured pipeline data
- Identifies likely root causes of failures
- Suggests possible fixes
- Returns a severity level and confidence score

It’s designed to plug into an existing pipeline, not replace it.

---

## How it works

Your pipeline (GitHub Actions, Jenkins, etc.) sends logs →  
This API processes them →  
Returns a structured response with the issue and fix

---

## Running locally

Install dependencies and start the server:

npm install  
node server.js  

Server will run at:

http://localhost:5000  

---

## Main endpoint

### POST /analyze/pipeline

This is the endpoint you integrate into your pipeline.

Example request:

{
  "stages": [
    { "name": "Build" },
    { "name": "Test", "error": "Database connection timeout" },
    { "name": "Deploy" }
  ]
}

Example response:

{
  "summary": "Repeated system failures detected",
  "issues": [
    {
      "root_cause": "Database connection timeout",
      "fix": "Check DB server or increase timeout"
    }
  ],
  "severity": "HIGH",
  "confidence": "90%"
}

---

## Other endpoints

POST /analyze  
Upload a log file directly

GET /analyze/github?url=...  
Analyze logs from a remote source

POST /analyze/webhook  
Handle GitHub webhook events

---

## How to integrate it into a pipeline

### Generic example

Add a step in your pipeline that sends data like this:

curl -X POST http://<host>:5000/analyze/pipeline \
-H "Content-Type: application/json" \
-d '{
  "stages": [
    {"name": "Build"},
    {"name": "Test", "error": "timeout"}
  ]
}'

---

### GitHub Actions example

Add this as a step:

curl -X POST ${{ secrets.RCA_URL }}/analyze/pipeline \
-H "Content-Type: application/json" \
-d '{"stages":[
  {"name":"Build"},
  {"name":"Test","error":"timeout"},
  {"name":"Deploy"}
]}'

---

### Jenkins example

Add a post-build step:

curl -X POST http://<host>:5000/analyze/pipeline \
-H "Content-Type: application/json" \
-d '{
  "stages": [
    {"name": "Build"},
    {"name": "Test", "error": "failure log"}
  ]
}'

---

## Project structure

client/        frontend UI  
routes/        API routes  
services/      analysis logic  
utils/         helpers (log parsing, etc.)  
data/          local data storage  
server.js      entry point  

---

## Notes

- This project is meant as an integration layer, not a full pipeline system  
- Works best when logs are structured or at least consistent  
- Make sure `.env`, `node_modules`, and `uploads/` are not committed  

---

## Status

Working prototype. Suitable for demos and integration experiments.