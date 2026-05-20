# Scalable Backend with Kubernetes

## Project Overview

This project demonstrates a scalable backend application using:

- Node.js
- Express.js
- MongoDB Replica Set
- Docker
- Kubernetes
- HPA
- Ingress

---

## Architecture

Client
↓
Ingress
↓
Service
↓
Backend Deployment
↓
MongoDB Replica Set StatefulSet

---

## Features

- CRUD REST API
- MongoDB Replica Set
- Kubernetes Deployment
- Horizontal Pod Autoscaler
- Persistent Storage
- Ingress Controller
- Health Checks
- Auto Recovery

---

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Docker
- Kubernetes
- Minikube

---

## Run Locally

npm install
npm start

---

## Docker

docker build -t posts-api:v1 .

docker run -p 5000:5000 posts-api:v1

---

## Kubernetes Deployment

kubectl apply -f k8s/namespace.yaml

kubectl apply -f k8s/mongodb/

kubectl apply -f k8s/backend/

---

## API Endpoints

GET /posts

GET /posts/:id

POST /posts

PUT /posts/:id

DELETE /posts/:id

GET /health

---

## HPA

Min Replicas: 1

Max Replicas: 5

CPU Target: 70%

---

## High Availability

- MongoDB Replica Set
- StatefulSet
- Persistent Volumes
- Pod Auto Recovery

---

## Testing

### CRUD Test

curl http://localhost:5001/posts

### HPA Test

kubectl get hpa -n posts-app

### Failover Test

kubectl delete pod -l app=posts-api -n posts-app

---

## Author

Abdelrahman Saad