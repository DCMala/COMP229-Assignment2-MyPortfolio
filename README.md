# COMP229 Assignment 3 MyPortfolio

Centennial College · Web Application Development
Dylan Chibu Malala · 301533025

This assignment extends the Assignment 2 MERN portfolio. The profile, résumé, projects, and project images come from the original portfolio. Projects and education are now read from MongoDB, and signed-in accounts can view Contact records. Only Admin accounts can add, edit or delete records.

## Run locally on Windows

Use Node.js 22.12+ and npm. Start a MongoDB Community Server service on port 27017 or use an Atlas connection string for a dedicated demo database. With Atlas, add your IP to its access list and use a database user with write access to that database. In PowerShell from the project folder:

```powershell
npm ci
npm --prefix client ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Edit `.env`. Paste the generated value into `JWT_SECRET`. Set `ADMIN_PASSWORD` to a private demo password between 12 characters and 72 UTF-8 bytes. Keep `ADMIN_EMAIL` or set a dedicated address. Leave `MONGO_URI` as provided for a local server or replace it with your Atlas URI. The password and JWT secret belong only in the local `.env`. The seed refuses to promote an already registered User account.

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | Application database URI. Default example uses `portfolio_assignment3`. |
| `JWT_SECRET` | Secret for signing JWTs, minimum 32 bytes. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Fixed demo Admin login supplied to the seed script. |
| `ADMIN_NAME` | Optional display name. Defaults to Portfolio Admin. |
| `PORT` / `HOST` | Express defaults to port 3000 on 127.0.0.1. |
| `TEST_MONGO_URI` | Optional separate test MongoDB server. Defaults to local port 27017. |

```powershell
npm run seed:admin
npm run seed:portfolio
npm run build
npm start
```

Open http://127.0.0.1:3000. The Admin seed creates the account once, hashes the password with bcrypt and leaves an existing Admin's password intact. The portfolio seed inserts the original projects and qualifications when their titles are absent. Run it during setup. If run after an original title was edited or deleted, the corresponding original may be inserted again.

For development, stop the production process and run `npm run dev`. Express listens on the configured port and Vite prints the frontend URL, normally http://localhost:5173. You can also run `npm start` and `npm run client` in separate terminals. Vite proxies API traffic to Express.

## API and roles

| Method and route | Access |
| --- | --- |
| POST `/auth/signup`, POST `/auth/signin` | Public. Signup assigns User regardless of submitted role. |
| GET or POST `/auth/signout`, GET `/auth/me` | Signed-in account. Signout revokes the JWT in MongoDB until it expires. |
| GET `/api/projects`, GET `/api/qualifications` and their `/:id` variants | Public portfolio read access. |
| GET `/api/contacts` and `/api/contacts/:id` | Signed-in User or Admin. Use demonstration data in the contact collection. |
| POST `/api/{collection}`, PUT or DELETE `/api/{collection}/:id` | Admin only for contacts, qualifications, and projects. |
| DELETE `/api/{collection}` | Admin only, retained from Assignment 2. The UI deletes individual records. |

The frontend uses `/api/auth/*` aliases. Assignment 2 `/api/auth/register`, `/api/auth/login`, and POST `/api/auth/logout` remain available. Send the JWT using `Authorization: Bearer <token>`. JWTs last one hour. The frontend stores its token in tab-scoped session storage and verifies the session with the server on reload. Older database users without a role are treated as User. Contact records from Assignment 2 can omit phone and message.

## Verify and demonstrate

1. While signed out, open the Projects and Education pages and confirm the original records load. Open About Me to check the profile and résumé.
2. Sign up with a fresh demo address, then sign in. Check that Projects, Education, and Contact Me show read-only access and no mutation buttons.
3. Sign out and sign in with the seeded Admin. On each resource page, add a temporary record, edit it, refresh the page and verify the edit, then delete it. For a persistence check across Express restarts, stop Express after saving, start it again, and reload before deleting.
4. Run `npm test`, `npm run lint`, and `npm run build`. API tests use a randomly named disposable MongoDB database and drop it at the end. Use a local server or a dedicated test MongoDB user with permission to create and drop the temporary database.
5. To repeat the Chromium flow, use the seeded demo database and stop any running copy of Express. With Python 3 and Playwright installed, run these commands from the project folder. The script starts and restarts Express itself and saves screenshots if requested. It creates a fresh demo User on each run and removes its temporary portfolio records on success.

```powershell
py -m pip install playwright
py -m playwright install chromium
py test/browser.py --screenshots demo-screenshots
```

## Publish on a separate GitHub branch

Use the following PowerShell commands from the parent folder of the extracted ZIP. This makes a fresh clone and stages the extracted project on a new branch, including the removal of retired Assignment 2 files. The `git rm` command applies only to the fresh clone created here.

```powershell
$assignmentSource = (Resolve-Path .\COMP229-Assignment3-MyPortfolio).Path
git clone https://github.com/DCMala/COMP229-Assignment2-MyPortfolio.git COMP229-Assignment3-Publish
Set-Location .\COMP229-Assignment3-Publish
git switch -c assignment-3
git rm -r -- .
Get-ChildItem -LiteralPath $assignmentSource -Force | Where-Object {
  $_.Name -notin @('.git', '.env', 'node_modules')
} | Copy-Item -Destination . -Recurse -Force
git add -A
git status --short
git commit -m "Complete COMP229 Assignment 3 portfolio integration"
git push -u origin assignment-3
```

Use the clean extraction from the ZIP as the source. After pushing, verify the Assignment 3 branch on GitHub and submit its URL.

## Course reference alignment

| Reference | Where to see it in MyPortfolio |
| --- | --- |
| Week 8 React Forms, State Management, dotenv and gitignore | Controlled fields and validation in `AuthForm.jsx` and `Records.jsx`, session context, and a checked-in `.env.example` with local secrets ignored. |
| Week 9 API Consumption lab and integration slides | The React API helper calls Express from the form and record views. Vite proxies local requests. The backend uses Mongoose models and role middleware for data access. |
| Week 10 Testing and Deploying a Full-Stack | API integration tests and a Chromium walkthrough verify authentication, authorization, CRUD and persistence. The production build is served by Express on the same origin as the API. |

The assignment brief lists a GitHub source link among the submissions. If running the production build on a hosting service, use the same install and build commands as above, configure `MONGO_URI` and `JWT_SECRET` through the service's environment settings, and run `npm start` with `HOST=0.0.0.0` and the service's assigned `PORT`. Run the seed commands against the intended demo database before testing the hosted app.
