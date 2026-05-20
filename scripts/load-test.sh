#!/bin/bash
# Generate CPU load to trigger HPA (run while port-forward or via Ingress URL)
BASE_URL="${1:-http://localhost:3000}"

echo "Load testing $BASE_URL (Ctrl+C to stop)"
while true; do
  for i in $(seq 1 50); do
    curl -s "$BASE_URL/posts" > /dev/null &
    curl -s "$BASE_URL/health" > /dev/null &
  done
  wait
done
