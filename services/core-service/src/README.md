# core-service/src: a map of this folder

This service handles vehicles, service records and the dashboard.

## Start here

| File | What it does |
| ---- | ------------ |
| `server.ts` | Starts the program on port 4002. |
| `app.ts` | Builds the web server and adds the shared settings and routes. |
| `routes.ts` | Lists the features and the URL each one lives at. |

## The features: `modules/`

Each feature has its own folder, with the same four files:

| File | Job |
| ---- | --- |
| `*.routes.ts` | Maps a URL like `GET /vehicles` to a controller function. |
| `*.controller.ts` | Reads the request and sends the reply. |
| `*.service.ts` | Applies the rules, such as returning "not found". |
| `*.repository.ts` | The only file that talks to the database. |

Features: `vehicles/`, `service-records/`, `dashboard/`.

## Shared helpers: `common/`

Code that more than one feature uses:

| Folder | What's in it |
| ------ | ------------ |
| `common/config/` | Reads the `.env` settings and stops the program if one is missing. |
| `common/lib/` | Database connection, token checking, logging. |
| `common/errors/` | Error types such as "not found". |
| `common/middleware/` | Checks that run before a feature: the login check, input validation, error replies. |
| `common/types/` | Small TypeScript extras. |

## Generated code: `generated/`

Written by Prisma from `prisma/schema.prisma`. Don't edit it.

## Suggested reading order

1. `server.ts`, then `app.ts`.
2. One feature in `modules/`, such as `vehicles/`, in the order routes → controller → service → repository.
3. `common/` only when a feature needs it.
