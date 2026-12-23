# Anvayaa One
Monorepo: `apps/web` (Next.js, TypeScript), `apps/api` (Node, Express), `packages/shared` (types). Database: MongoDB.

## Run locally (Node 20+)
    npm install
    cp apps/api/.env.example apps/api/.env      # set MONGODB_URI and a long random API_KEY
    cp apps/web/.env.example apps/web/.env.local
    npm run seed        # sample data; use a new, non-production database
    npm run dev:web     # http://localhost:3000
    npm run dev:api     # http://localhost:4000/health
Commit the `package-lock.json` created by the first install.

## Push to GitHub
Create an empty **private** repository, then:

    git init && git add . && git commit -m "Initial commit"
    git branch -M main
    git remote add origin <your-repo-url>
    git push -u origin main

## Deploy on Vercel
Import the repository twice, as two projects:

| Project | Root Directory | Environment variables |
|---|---|---|
| web | `apps/web` | `SITE_PASSWORD` (user name is `anvayaa`) |
| api | `apps/api` | `MONGODB_URI`, `MONGODB_DB`, `API_KEY` |

Use MongoDB Atlas, with a database user limited to this database.

## Not done yet
- The landing page shows built-in sample data and does not call the API.
- Add company sign-in, role-based access and lookup logging before loading real customer or health data.
