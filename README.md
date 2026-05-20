# Posts API — DevOps Kubernetes Task

Scalable backend with **Posts CRUD API**, **Docker**, **Kubernetes** (Deployment, HPA, Ingress), and **MongoDB Replica Set** (3-node StatefulSet).

## Architecture

```
Internet → Ingress → Service (ClusterIP) → Posts API (Deployment, HPA 1–5)
                                              ↓
                                    MongoDB StatefulSet (rs0, 3 pods)
```

## API Endpoints

| Method | Endpoint       | Description        |
|--------|----------------|--------------------|
| GET    | `/health`      | Health check       |
| GET    | `/posts`       | List all posts     |
| GET    | `/posts/:id`   | Get one post       |
| POST   | `/posts`       | Create post        |
| PUT    | `/posts/:id`   | Update post        |
| DELETE | `/posts/:id`   | Delete post        |

**Create post body:**
```json
{ "title": "My post", "content": "Hello world" }
```

## Local development

```bash
npm install
# Start MongoDB locally (or use docker run mongo:7)
export MONGO_URI="mongodb://localhost:27017/posts?directConnection=true"
npm start
```

## Docker

```bash
# Build
docker build -t YOUR_DOCKERHUB_USERNAME/posts-api:latest .

# Push to Docker Hub
docker login
docker push YOUR_DOCKERHUB_USERNAME/posts-api:latest
```

Update `k8s/backend/deployment.yaml` — replace `YOUR_DOCKERHUB_USERNAME` with your Docker Hub username.

## Cloud deployment (GCP or AWS)

### Prerequisites

- Kubernetes cluster (GKE, EKS, or local Minikube for practice)
- `kubectl` configured
- NGINX Ingress Controller installed
- Metrics Server (required for HPA)

**Install NGINX Ingress (example):**
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.11.1/deploy/static/provider/cloud/deploy.yaml
```

**Install Metrics Server:**
```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### Deploy

```bash
# 1. Namespace
kubectl apply -f k8s/namespace.yaml

# 2. MongoDB (StatefulSet + headless service + init job)
kubectl apply -f k8s/mongodb/
kubectl wait --for=condition=ready pod -l app=mongodb -n posts-app --timeout=300s
kubectl apply -f k8s/mongodb/init-job.yaml
kubectl wait --for=condition=complete job/mongodb-init-rs -n posts-app --timeout=120s

# 3. Backend
kubectl apply -f k8s/backend/

# 4. Verify
kubectl get all -n posts-app
kubectl get hpa -n posts-app
```

### Access via Ingress

Add to `/etc/hosts` (replace with your Ingress external IP):
```
<INGRESS_IP>  posts-api.local
```

```bash
kubectl get ingress -n posts-app
curl http://posts-api.local/health
curl http://posts-api.local/posts
```

## Validation (required demo)

### 1. API accessible via Ingress
```bash
curl http://posts-api.local/health
curl -X POST http://posts-api.local/posts -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"From ingress"}'
```

### 2. Auto-scaling (HPA, CPU 70%)
```bash
# Terminal 1: watch pods
kubectl get pods -n posts-app -l app=posts-api -w

# Terminal 2: load test (port-forward if no Ingress)
kubectl port-forward svc/posts-api 3000:80 -n posts-app
chmod +x scripts/load-test.sh
./scripts/load-test.sh http://localhost:3000

# Check HPA
kubectl get hpa posts-api-hpa -n posts-app -w
```
Pods should scale from 1 up toward 5 under load.

### 3. High availability — delete backend pod
```bash
kubectl delete pod -n posts-app -l app=posts-api --field-selector=status.phase=Running --force --grace-period=0
# Pick one pod name manually if needed:
# kubectl delete pod <posts-api-pod-name> -n posts-app
curl http://posts-api.local/health   # API still works
```

### 4. MongoDB — delete pod, no data loss
```bash
# Create data
curl -X POST http://posts-api.local/posts -H "Content-Type: application/json" \
  -d '{"title":"Persist","content":"Should survive"}'

# Delete one MongoDB pod
kubectl delete pod mongodb-0 -n posts-app

# Wait for pod to recover, then verify data
curl http://posts-api.local/posts
```

## Video checklist (Arabic or English)

Record a video that includes:

1. **Architecture** — diagram or explanation (Ingress → API → MongoDB replica set)
2. **Running demo** — create/list posts via Ingress URL
3. **Auto-scaling** — show `kubectl get hpa` and pods increasing under load
4. **Failover** — delete backend pod and MongoDB pod; show API still works and data persists

## Project structure

```
.
├── Dockerfile
├── package.json
├── src/index.js          # Posts CRUD API
├── k8s/
│   ├── namespace.yaml
│   ├── mongodb/          # StatefulSet (3 replicas), headless service, init job
│   └── backend/          # Deployment, Service, Ingress, HPA, ConfigMap
├── scripts/load-test.sh
└── README.md
```

## Acceptance criteria mapping

| Requirement              | Implementation                          |
|--------------------------|-----------------------------------------|
| CRUD API (Posts)         | `src/index.js`                          |
| Docker + Docker Hub      | `Dockerfile`                            |
| Cloud (GCP/AWS)          | Deploy to GKE or EKS                    |
| Deployment min/max       | HPA `minReplicas: 1`, `maxReplicas: 5`  |
| HPA CPU 70%              | `k8s/backend/hpa.yaml`                  |
| MongoDB Replica Set ×3   | `k8s/mongodb/statefulset.yaml`          |
| ClusterIP + Ingress      | `service.yaml`, `ingress.yaml`          |
