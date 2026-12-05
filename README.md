# BriefReady

Turn a vague client request into a clear project brief. BriefReady shows what is confirmed, what is unclear and what is missing, and quotes the client's own words as evidence.

Live app: https://hackpilot-opal.vercel.app
Repository: https://github.com/lismarose2356-ai/hackpilot

## How it works
1. Paste the client's request exactly as received.
2. Assess: 11 requirement areas are labelled Confirmed, Unclear or Missing.
3. Resolve: answer open items and agree on details.
4. Snapshot: rename the project, assign owners, then copy as text or print to PDF.

## Key features
- Evidence Lens: the original request with the exact phrases each field relies on highlighted
- Readiness score and risk level (scope, delivery, dependency, communication)
- Plain-language questions to send to the client
- Copy as text and Print / PDF
- Nothing is stored: no login, no database

## Tech
Next.js, React, TypeScript and Tailwind CSS, deployed on Vercel.
An AI model extracts the requirements. A rule-based fallback runs if the model is unavailable.

## Run locally
pnpm install
pnpm dev
Then open http://localhost:3000

## Team
Semicolon Missing: Lisma Rose M, Government College of Technology, Coimbatore
