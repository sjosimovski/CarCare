# auth-service/src: a map of this folder

This service handles accounts: registering, logging in and issuing login tokens.

## Start here

| File | What it does |
| ---- | ------------ |
| `server.ts` | Starts the program on port 4001. |
| `app.ts` | Builds the web server and adds the shared settings and routes. |

## The feature: `modules/auth/`

The one feature has the same four files:

| File | Job |
| ---- | --- |
| `auth.routes.ts` | Maps `POST /register` and `POST /login` to controller functions. |
| `auth.controller.ts` | Reads the request and sends the reply. |
| `auth.service.ts` | Checks passwords and issues tokens. |
| `auth.repository.ts` | The only file that talks to the database. |

## Shared helpers: `common/`

Code that more than one part uses:

| Folder | What's in it |
| ------ | ------------ |
| `common/config/` | Reads the `.env` settings and stops the program if one is missing. |
| `common/lib/` | Database connection, password hashing, tokens, logging. |
| `common/errors/` | Error types such as "not found". |
| `common/middleware/` | Checks that run before a route: the login check, input validation, error replies. |
| `common/types/` | Small TypeScript extras. |

## Generated code: `generated/`

Written by Prisma from `prisma/schema.prisma`. Don't edit it.

## Suggested reading order

1. `server.ts`, then `app.ts`.
2. `modules/auth/`, in the order routes → controller → service → repository.
3. `common/` only when a file needs it.
