# COMP229 Assignment 4 — MyPortfolio

Student: Dylan Chibu Malala (301533025).

The application is based on the revised `COMP229-Assignment3-MyPortfolio.zip` dated November 20, 2026. CampusConnect is not used.

## Verification

Use Node 22.14+ and MongoDB 7+. Run `npm ci` and `npm --prefix client ci`, then:

- `npm run lint`
- `npm run test:unit` — 13 unit tests of AuthForm and the API client.
- `npm run test:api` — six HTTP/database integration tests in an isolated randomly named database. Never set TEST_MONGO_URI to production.
- `npm run build`
- `npm run seed:admin` and `npm run seed:portfolio` with an isolated test database and disposable credentials.
- `npm start`, then `npm run test:e2e` with CYPRESS_ADMIN_EMAIL and CYPRESS_ADMIN_PASSWORD.

Cypress captures a real MP4 video and screenshots under `evidence/`. AI-assisted Cypress specifications are in `cypress/e2e/portfolio.cy.js`. These specifications were authored with AI; they are not claimed as output from the Chrome AI Cypress extension. A genuine Chrome Recorder export still requires a browser with DevTools Recorder access. Do not label the test-run video as a Chrome Recorder export.

## Performance changes

Route-level lazy loading defers secondary pages. WebP versions reduce the four image files from 1,173,454 bytes to 87,412 bytes. Project thumbnails load lazily and reserve space. Hashed assets have immutable caching; HTML revalidates and authenticated responses use no-store. Compression was already enabled in Assignment 3 and is retained.

## Render and MongoDB Atlas

`render.yaml` defines a free Node web service which builds the Vite client and serves both the client and Express API from the same origin. Configure a MongoDB Atlas URI as a secret MONGO_URI. No real production secret belongs in GitHub or this file. HOST is 0.0.0.0 and Render supplies PORT. `/healthz` returns 200 only when MongoDB is connected.

Create a separate Atlas database user restricted to the portfolio database and restrict network access to the hosting service's documented outbound addresses. Use a dedicated cloud database; local MongoDB and CI MongoDB are test services and do not satisfy cloud database deployment.

The Render Blueprint uses `autoDeployTrigger: checksPass`, so a main-branch commit deploys after CI passes. Capture the deployed homepage before the demonstration update. Create a branch, add the visible paragraph, let CI pass, merge the PR, wait for Render to deploy that exact main commit, refresh the production URL and capture the after view.

## Submission status

Use only verified production URLs and genuine evidence. Pending sign-in, unexecuted tests and missing recording evidence must be stated accurately until those steps are completed. This source README is not a substitute for the final Word screenshot document.
