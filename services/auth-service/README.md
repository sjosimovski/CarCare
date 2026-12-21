# auth-service

Owns **users and passwords**. It is the only service that can issue JWTs.

## Responsibilities
- Register a new account (`POST /api/auth/register`)
- Log in (`POST /api/auth/login`)
- Rotate tokens (`POST /api/auth/refresh`)
- Log out / revoke a refresh token (`POST /api/auth/logout`)
- Return the current profile (`GET /api/auth/me`)

It does **not** know anything about vehicles or service records.

## Layered structure (every request flows top to bottom)
```
HTTP request
  → auth.routes.ts        maps URL → handler, attaches middleware
    → validate / authenticate middleware
      → auth.controller.ts   reads request, calls service, sends response
        → auth.service.ts    business rules (hashing, token issuing, checks)
          → auth.repository.ts   the ONLY file that talks to the database
```
Each layer is explained in comments at the top of its file.

## Local development (without Docker)
You need a PostgreSQL reachable at `AUTH_DATABASE_URL`, set in the project's one
`.env` file at the repository root (copy it from `.env.example`).
```bash
npm install
npx prisma db push      # create tables from schema.prisma
npm run db:seed         # add the demo user
npm run dev             # start with auto-reload on http://localhost:4001
npm test                # run the unit tests
```

## Database
See [prisma/schema.prisma](prisma/schema.prisma): just `User` and
`RefreshToken`. Passwords and refresh tokens are stored **hashed**, never in
plain text.
