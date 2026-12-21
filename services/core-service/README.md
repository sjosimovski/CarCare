# core-service

Owns the domain data: **vehicles**, **service records**, and the **dashboard**
aggregations. It never checks passwords — it only *verifies* the JWT that
auth-service issued (using the shared `JWT_SECRET`) and reads the user id from
it.

## Endpoints (all require `Authorization: Bearer <accessToken>`)

| Method | Path                         | Purpose                         |
| ------ | ---------------------------- | ------------------------------- |
| GET    | /api/vehicles                | list my vehicles                |
| POST   | /api/vehicles                | create a vehicle                |
| GET    | /api/vehicles/:id            | one vehicle                     |
| PUT    | /api/vehicles/:id            | update                          |
| DELETE | /api/vehicles/:id            | delete (cascades to records)    |
| GET    | /api/service-records         | list/filter/paginate history    |
| POST   | /api/service-records         | add a service record            |
| GET    | /api/service-records/:id     | one record                      |
| PUT    | /api/service-records/:id     | update                          |
| DELETE | /api/service-records/:id     | delete                          |
| GET    | /api/dashboard/summary       | totals + chart data (SQL agg.)  |
| GET    | /api/visits                  | public visit counter (+1)       |

## The ownership rule
Every query is scoped by the `userId` from the verified token. A resource that
exists but belongs to someone else returns **404** (not 403), so ids cannot be
probed. See [vehicles.repository.ts](src/modules/vehicles/vehicles.repository.ts)
and the tests in
[tests/unit/vehicles.service.test.ts](tests/unit/vehicles.service.test.ts).

## Layered structure
Same as auth-service: `routes → controller → service → repository`, with Prisma
confined to the repository layer.

## Local development
```bash
npm install
npx prisma db push
npm run db:seed
npm run dev        # http://localhost:4002
npm test
```
