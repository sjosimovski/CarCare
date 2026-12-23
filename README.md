# CarCare: Docker, Kubernetes and Terraform

CarCare tracks vehicles and their service history. It has two Node.js 20 APIs,
two PostgreSQL 16 databases, a React frontend and an nginx gateway.

### Author: Stefan Josimovski (269046)

| Part | Topic | Status | Files |
|---|---|---|---|
| [1](#part-1-docker-and-docker-compose) | Docker and Docker Compose | Done (GHCR image pending) | `compose.yaml`, `*/Dockerfile` |
| [2](#part-2-kubernetes) | Kubernetes on kind | Done | `k8s/` |
| [3](#part-3-terraform) | Terraform | Not started | `infra/` |

## Part 1: Docker and Docker Compose

### Starting the project

Requirements: Docker Desktop.

```bash
cp .env.example .env         # first time only, then fill in the values
docker compose up --build
```

The app is accessible at http://localhost:8080 (demo account
`demo@carcare.dev` / `Password123!`). `docker compose down` stops it;
`docker compose down -v` also deletes the data.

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
| 7 | Image in GHCR with a version tag | Not done yet; needs the GitHub repository first | |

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

The whole system from Part 1 runs on a local kind cluster, in the namespace
`homework`. The manifests are in [k8s/](k8s/).

### Starting the project

Requirements: Docker Desktop, kind and kubectl. Part 1 uses the same port
8080, so its containers are stopped first with `docker compose stop` (the data
stays in the volumes).

```bash
kind create cluster --name carcare

# Build the images, give them a version tag and copy them into the cluster
docker compose build
for s in auth-service core-service auth-migrate core-migrate web gateway; do
  docker tag carcare-$s:latest carcare/$s:v1
done
docker build -f services/core-service/Dockerfile --target runtime \
  --build-arg APP_VERSION=v2 -t carcare/core-service:v2 .
kind load docker-image --name carcare carcare/auth-service:v1 carcare/core-service:v1 \
  carcare/core-service:v2 carcare/auth-migrate:v1 carcare/core-migrate:v1 \
  carcare/web:v1 carcare/gateway:v1

cp k8s/secret.yaml.example k8s/secret.yaml   # first time only, then fill in the values
kubectl apply -f k8s/
kubectl port-forward svc/gateway 8080:8080 -n homework
```

The app is accessible at http://localhost:8080 (demo account
`demo@carcare.dev` / `Password123!`). `kind delete cluster --name carcare`
removes the cluster.

`kubectl` applies the files in alphabetical order, which is why their names
start with numbers: the namespace has to exist before anything goes into it.

| File | Creates |
|---|---|
| `00-namespace.yaml` | the namespace `homework` |
| `01-configmap.yaml` | `carcare-config`: ports, database names, token lifetimes |
| `secret.yaml` (git-ignored, copied from `secret.yaml.example`) | `carcare-secrets`: database user and password, JWT key |
| `10-auth-db.yaml`, `11-core-db.yaml` | a PostgreSQL StatefulSet with a 1 Gi PVC and a headless Service for each database |
| `20-auth-migrate.yaml`, `21-core-migrate.yaml` | Jobs that wait for their database, create the tables and demo data, and exit |
| `30-core-service.yaml` | core-service Deployment (3 replicas) and ClusterIP Service |
| `31-auth-service.yaml` | auth-service Deployment (2 replicas) and ClusterIP Service |
| `40-web.yaml`, `41-gateway.yaml` | a Deployment and a ClusterIP Service each |
| `50-networkpolicy.yaml` | which pods may connect to each database |

### Requirements

| # | Requirement | How it is done | Proof |
|---|---|---|---|
| 1 | kind cluster, namespace `homework` | `kind create cluster --name carcare`; [00-namespace.yaml](k8s/00-namespace.yaml) | `kubectl get all -n homework` below |
| 2 | Deployment with 3 replicas | core-service has `replicas: 3` ([30-core-service.yaml](k8s/30-core-service.yaml)) | `deployment.apps/core-service 3/3` |
| 2 | Requests and limits | Set on every container. core-service requests 50m CPU and 64Mi, with limits of 500m and 256Mi | |
| 2 | readinessProbe and livenessProbe | `GET /health` on the APIs, `/` on web, `/healthz` on the gateway, `pg_isready` on the databases | all pods `1/1 Running` below |
| 3 | ClusterIP Service | core-service, auth-service, web and gateway. The Service names are the same as the Compose services, so the gateway's `nginx.conf` works unchanged | |
| 3 | Database as a StatefulSet with a PVC | `auth-db` and `core-db`, each with a 1 Gi volume from `volumeClaimTemplates` | both PVCs `Bound` below |
| 4 | ConfigMap and Secret as environment variables | `envFrom` loads all of `carcare-config` and `carcare-secrets`. The database URL is put together with `$(POSTGRES_PASSWORD)`, so no committed manifest contains a password. `k8s/secret.yaml` is git-ignored; only the empty template is committed | `git check-ignore -v k8s/secret.yaml` prints `.gitignore:16:k8s/secret.yaml` |
| 5 | Access from outside | `kubectl port-forward svc/gateway 8080:8080 -n homework` | `curl` below |
| 6 | Rolling update and rollback | core-service from `v1` to `v2` and back. With `maxSurge: 1` and `maxUnavailable: 0`, 3 pods are ready at all times | rollout output below |
| 7 | Delete a pod | One core-service pod deleted while requests were running | pod output and explanation below |
| 8 | NetworkPolicy | Each database accepts connections only from its own API and migrate Job | test table below |

### Applying the manifests

Tested on an empty namespace (`kubectl delete namespace homework` first). One
`kubectl apply` creates everything without errors:

```text
$ kubectl apply -f k8s/
namespace/homework created
configmap/carcare-config created
service/auth-db created
statefulset.apps/auth-db created
service/core-db created
statefulset.apps/core-db created
job.batch/auth-migrate created
job.batch/core-migrate created
deployment.apps/core-service created
service/core-service created
deployment.apps/auth-service created
service/auth-service created
deployment.apps/web created
service/web created
deployment.apps/gateway created
service/gateway created
networkpolicy.networking.k8s.io/core-db-allow-core-only created
networkpolicy.networking.k8s.io/auth-db-allow-auth-only created
secret/carcare-secrets created
```

About 20 seconds later both Jobs were `Complete`, all Deployments and
StatefulSets were ready, and no pod had restarted. The visit counter started
at 1, the demo user could log in, and core-service returned the demo vehicles
for that login.

### Everything in the namespace

```text
$ kubectl get all -n homework
NAME                                READY   STATUS      RESTARTS   AGE
pod/auth-db-0                       1/1     Running     0          40m
pod/auth-migrate-hmcbm              0/1     Completed   0          27m
pod/auth-service-54876dc46d-j7l64   1/1     Running     0          23m
pod/auth-service-54876dc46d-ld2bp   1/1     Running     0          23m
pod/core-db-0                       1/1     Running     0          40m
pod/core-migrate-z5km4              0/1     Completed   0          27m
pod/core-service-79c7f94f7f-dnkvr   1/1     Running     0          9m20s
pod/core-service-79c7f94f7f-v6r8g   1/1     Running     0          9m26s
pod/core-service-79c7f94f7f-xssqh   1/1     Running     0          6m18s
pod/gateway-8585598485-bqmf2        1/1     Running     0          16m
pod/web-54987f56c-m6wk6             1/1     Running     0          16m

NAME                   TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)    AGE
service/auth-db        ClusterIP   None            <none>        5432/TCP   40m
service/auth-service   ClusterIP   10.96.125.236   <none>        4001/TCP   23m
service/core-db        ClusterIP   None            <none>        5432/TCP   40m
service/core-service   ClusterIP   10.96.251.92    <none>        4002/TCP   23m
service/gateway        ClusterIP   10.96.159.90    <none>        8080/TCP   16m
service/web            ClusterIP   10.96.110.82    <none>        8080/TCP   16m

NAME                           READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/auth-service   2/2     2            2           23m
deployment.apps/core-service   3/3     3            3           23m
deployment.apps/gateway        1/1     1            1           16m
deployment.apps/web            1/1     1            1           16m

NAME                                      DESIRED   CURRENT   READY   AGE
replicaset.apps/auth-service-54876dc46d   2         2         2       23m
replicaset.apps/core-service-79c7f94f7f   3         3         3       23m
replicaset.apps/core-service-86788c9bbd   0         0         0       10m
replicaset.apps/gateway-8585598485        1         1         1       16m
replicaset.apps/web-54987f56c             1         1         1       16m

NAME                       READY   AGE
statefulset.apps/auth-db   1/1     40m
statefulset.apps/core-db   1/1     40m

NAME                     STATUS     COMPLETIONS   DURATION   AGE
job.batch/auth-migrate   Complete   1/1           6s         27m
job.batch/core-migrate   Complete   1/1           6s         27m

$ kubectl get pvc -n homework
NAME             STATUS   VOLUME                                     CAPACITY   ACCESS MODES   STORAGECLASS
data-auth-db-0   Bound    pvc-66500e50-3495-45a3-a143-ee21cc4dd747   1Gi        RWO            standard
data-core-db-0   Bound    pvc-27f6ac03-14f4-4080-861a-6a7d0d19a867   1Gi        RWO            standard
```

`core-service-86788c9bbd` is the ReplicaSet of `v2`, scaled down to 0 after
the rollback. Kubernetes keeps it so the update can be repeated.

### Access from outside

```text
$ kubectl port-forward svc/gateway 8080:8080 -n homework
Forwarding from 127.0.0.1:8080 -> 8080
Forwarding from [::1]:8080 -> 8080

$ curl http://localhost:8080/api/visits
{"visits":222}
```

### Rolling update and rollback

`/health` returns the version from the image's `APP_VERSION` build setting, so
it shows which image is running. During the update and during the undo, a loop
called `/api/visits` every 0.2 seconds, and none of the calls failed.

```text
$ kubectl exec -n homework auth-db-0 -- wget -qO- http://core-service:4002/health
{"status":"ok","service":"core-service","version":"v1"}

$ kubectl annotate deploy/core-service -n homework kubernetes.io/change-cause="v1: first version"
$ kubectl set image deploy/core-service core-service=carcare/core-service:v2 -n homework
$ kubectl annotate deploy/core-service -n homework kubernetes.io/change-cause="v2: version shown in /health" --overwrite
$ kubectl rollout status deploy/core-service -n homework
Waiting for deployment "core-service" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "core-service" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "core-service" rollout to finish: 1 old replicas are pending termination...
deployment "core-service" successfully rolled out
(83 requests during the update, 0 failed)

$ kubectl exec -n homework auth-db-0 -- wget -qO- http://core-service:4002/health
{"status":"ok","service":"core-service","version":"v2"}

$ kubectl rollout history deploy/core-service -n homework
REVISION  CHANGE-CAUSE
1         v1: first version
2         v2: version shown in /health

$ kubectl rollout undo deploy/core-service -n homework
deployment.apps/core-service rolled back
$ kubectl rollout status deploy/core-service -n homework
deployment "core-service" successfully rolled out
(83 requests during the undo, 0 failed)

$ kubectl exec -n homework auth-db-0 -- wget -qO- http://core-service:4002/health
{"status":"ok","service":"core-service","version":"v1"}

$ kubectl rollout history deploy/core-service -n homework
REVISION  CHANGE-CAUSE
2         v2: version shown in /health
3         v1: first version
```

The undo becomes revision 3 because Kubernetes saves the old template again as
a new revision. Revisions 1 and 3 are the same, so only 3 is listed.

### Deleting a pod

```text
$ kubectl delete pod core-service-79c7f94f7f-4zh99 -n homework

$ kubectl get pods -n homework -l app=core-service -w
core-service-79c7f94f7f-4zh99   1/1   Terminating         0   3m14s
core-service-79c7f94f7f-xssqh   0/1   Pending             0   0s
core-service-79c7f94f7f-xssqh   0/1   ContainerCreating   0   0s
core-service-79c7f94f7f-xssqh   0/1   Running             0   1s
core-service-79c7f94f7f-xssqh   1/1   Running             0   6s
(49 requests while this happened, 0 failed)
```

When a core-service pod is deleted, Kubernetes marks it as Terminating and
takes it out of the Service, so new requests stop going to it. In the same
second, the Deployment's ReplicaSet counts 2 pods where it should have 3 and
creates a replacement with a new name and a new IP address. The scheduler puts
the new pod on the node, the container starts from the image that is already
there, and the pod gets traffic once its readinessProbe passes, which took 6
seconds here. The other two replicas answer every request in the meantime, so
users notice nothing: 49 of 49 requests succeeded in our test. No data is lost,
because core-service keeps nothing in the pod and the visit counter lives in
PostgreSQL on a PersistentVolume. Kubernetes keeps comparing the desired state
(3 replicas) with the actual one and fixes any difference by itself, which is
why deleting a pod never stops the app.

### NetworkPolicy

[50-networkpolicy.yaml](k8s/50-networkpolicy.yaml) allows `core-db` to accept
connections only from pods labelled `core-service` or `core-migrate`, and
`auth-db` only from `auth-service` or `auth-migrate`. Before the policy, every
pod could reach both databases. Tested with `nc -z -w 2 <db> 5432` from each
pod (kind's network plugin, kindnet, enforces NetworkPolicy):

| From | core-db:5432 | auth-db:5432 |
|---|---|---|
| gateway | blocked | blocked |
| web | blocked | blocked |
| core-service | open | blocked |
| auth-service | blocked | open |
| test pod labelled `app: core-migrate` | open | blocked |

The website, the login and `/api/visits` still work with the policy in place.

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
- GitHub Actions workflow that runs `fmt -check`, `validate` and `plan` on every pull request

This section will hold the `plan` output after the replica change and a 2 to 3
sentence explanation of why the state file is kept out of Git. The code goes
in `infra/`.
