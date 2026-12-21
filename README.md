# CarCare: Docker, Kubernetes and Terraform

CarCare tracks vehicles and their service history. It has two Node.js 20 APIs,
two PostgreSQL 16 databases, a React frontend and an nginx gateway.

### Author: Stefan Josimovski (269046)

| Part | Topic | Status | Files |
|---|---|---|---|
| [1](#part-1-docker-and-docker-compose) | Docker and Docker Compose | Done (GHCR bonus pending) | `compose.yaml`, `*/Dockerfile` |
| [2](#part-2-kubernetes) | Kubernetes on kind | Not started | `k8s/` |
| [3](#part-3-terraform) | Terraform | Not started | `infra/` |

## Part 1: Docker and Docker Compose

### Run it

You need Docker Desktop.

```bash
cp .env.example .env         # first time only, then fill in the values
docker compose up --build
```

Open http://localhost:8080 and log in as `demo@carcare.dev` / `Password123!`.
Stop with `docker compose down`; `docker compose down -v` also deletes the data.

### Requirements

| # | Requirement | How it is done | Proof |
|---|---|---|---|
| 1 | App that counts visits in PostgreSQL | `GET /api/visits` in core-service adds 1 to the `VisitCounter` table in `core-db` | `curl localhost:8080/api/visits` returns `{"visits":7}` |
| 2 | Multi-stage build | Stage `build` installs packages and bundles the app into one `server.mjs`; stage `runtime` copies only that file, the Prisma client and the `node` binary ([core-service/Dockerfile](services/core-service/Dockerfile)) | `docker images` below |
| 2 | Small base image | `node:20-alpine` to build, `alpine:3.23` to run; web and gateway use `nginx-unprivileged:1.27-alpine` | |
| 2 | Non-root user | `USER node` in the APIs; nginx runs as `nginx` (uid 101) on port 8080 | `docker compose exec core-service whoami` prints `node` |
| 2 | HEALTHCHECK | Every Dockerfile: `wget /health` for the APIs, `/healthz` for the gateway, `/` for web | all containers `(healthy)` in `docker compose ps` below |
| 2 | Image under 200 MB | API images are 194 MB, web 75 MB, gateway 74 MB | `docker images` below |
| 3 | `.dockerignore` | Excludes `node_modules`, `dist`, the Windows Prisma client, `.env`, `.git`, `docs` ([.dockerignore](.dockerignore)) | |
| 4 | Compose with app and database | 8 services in [compose.yaml](compose.yaml) | `docker compose ps` below |
| 4 | Named volume | `auth-db-data` and `core-db-data` | restart test below |
| 4 | Custom network | `frontend` (gateway, web, APIs) and `backend` (APIs, migrate jobs, databases), with `backend` marked `internal` | from the gateway, `nc -zw2 core-db 5432` fails with `bad address 'core-db'` |
| 4 | `depends_on` with `service_healthy` | The database must be healthy before the migrate job runs, the migrate job must exit 0 before the API starts, and all APIs and web must be healthy before the gateway starts | |
| 5 | Passwords in `.env`, not in Git | compose.yaml only has `${POSTGRES_PASSWORD}`-style placeholders; `.env.example` is committed with variable names only | `git check-ignore -v .env` prints `.gitignore:12:*.env .env` |
| 6 | Data survives `down` and `up` | The visit count is stored in the `core-db-data` volume | count goes from 6 to 7, below |
| 7 | Bonus: image in GHCR with a version tag | Not done yet; needs the GitHub repository first | |

### Containers

```text
$ docker compose ps -a
NAME                     IMAGE                  STATUS
carcare-auth-db-1        postgres:16-alpine     Up 26 seconds (healthy)
carcare-auth-migrate-1   carcare-auth-migrate   Exited (0) 18 seconds ago
carcare-auth-service-1   carcare-auth-service   Up 18 seconds (healthy)
carcare-core-db-1        postgres:16-alpine     Up 25 seconds (healthy)
carcare-core-migrate-1   carcare-core-migrate   Exited (0) 18 seconds ago
carcare-core-service-1   carcare-core-service   Up 18 seconds (healthy)
carcare-gateway-1        carcare-gateway        Up 12 seconds (healthy)
carcare-web-1            carcare-web            Up 26 seconds (healthy)
```

The gateway (port 8080) sends `/api/auth/*` to auth-service, `/api/*` to
core-service and everything else to web. Each API has its own database. The two
migrate containers create the tables and demo data, then exit with code 0.

![Docker Desktop with all CarCare containers running](screenshots/docker-desktop-containers.png)

### Image sizes

```text
$ docker images
REPOSITORY             TAG         SIZE
carcare-core-service   latest      194MB
carcare-auth-service   latest      194MB
carcare-web            latest      74.8MB
carcare-gateway        latest      73.7MB
carcare-auth-migrate   latest      782MB
carcare-core-migrate   latest      782MB
postgres               16-alpine   420MB
```

The migrate images are the `build` stage, which holds the Prisma CLI and all
packages. They run once at start-up to prepare the databases; the images that
serve the app are the four under 200 MB.

### Data survives a restart

```text
$ curl http://localhost:8080/api/visits
{"visits":6}

$ docker compose down
 ...8 containers and 2 networks removed

$ docker volume ls --filter name=carcare
local     carcare_auth-db-data
local     carcare_core-db-data

$ docker compose up -d --wait
$ curl http://localhost:8080/api/visits
{"visits":7}
```

### Screenshot

The dashboard after logging in, served through the gateway:

![CarCare dashboard](screenshots/app-dashboard.png)

## Part 2: Kubernetes

Not started. Goal: run the app from Part 1 on a local kind cluster.

To do:

- kind cluster with the namespace `homework`
- Deployment with 3 replicas, resource requests and limits, readinessProbe and livenessProbe
- ClusterIP Service for the app; the database as a StatefulSet with a PersistentVolumeClaim
- ConfigMap for the settings and a Secret for the database password, loaded as environment variables
- access from outside with `kubectl port-forward` or an Ingress
- rolling update to a new image version (`kubectl rollout status`), then `kubectl rollout undo`
- delete a pod and explain what Kubernetes does
- bonus: HorizontalPodAutoscaler, or a NetworkPolicy that lets only the app reach the database

This section will hold the commands used, the output of
`kubectl get all -n homework` and `kubectl rollout history`, and a 5 to 6
sentence explanation of what happens when a pod is deleted. All manifests go
in `k8s/` and must apply with `kubectl apply -f k8s/`.

## Part 3: Terraform

Not started. Goal: create, change and destroy the infrastructure with Terraform.

To do:

- `versions.tf`, `main.tf`, `variables.tf` and `outputs.tf`, with Terraform and provider versions pinned
- kind cluster (`tehcyx/kind` provider) with 1 control-plane and 2 worker nodes
- namespace and the app installed with the `kubernetes` and `helm` providers
- variable `env` that only accepts `dev` or `prod`, plus `dev.tfvars` and `prod.tfvars` with different replica counts
- own module (`modules/app`) called from the main configuration
- `fmt`, `validate`, `plan`, `apply`; change the replicas and show that `plan` lists only that change; `destroy`
- `.gitignore` for `terraform.tfstate`, `*.tfstate.backup` and `.terraform/`
- bonus: GitHub Actions workflow that runs `fmt -check`, `validate` and `plan` on every pull request

This section will hold the `plan` output after the replica change and a 2 to 3
sentence explanation of why the state file is kept out of Git. The code goes
in `infra/`.
