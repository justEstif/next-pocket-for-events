#!/usr/bin/env fish
#MISE description="Start PostgreSQL and MinIO in podman pod"

set -l pod_name "pocket-events-pod"
set -l pg_volume "postgres_data"
set -l minio_volume "minio_data"

# Check if pod already exists
if podman pod exists $pod_name
    echo "Pod $pod_name already exists, starting containers..."
    podman pod start $pod_name
else
    echo "Creating pod $pod_name..."
    podman pod create \
        --name $pod_name \
        -p 5432:5432 \
        -p 9000:9000 \
        -p 9001:9001

    echo "Creating volumes..."
    podman volume create $pg_volume 2>/dev/null || true
    podman volume create $minio_volume 2>/dev/null || true

    echo "Starting PostgreSQL..."
    podman run -d \
        --pod $pod_name \
        --name pocket-postgres \
        -e POSTGRES_DB=pocket_events \
        -e POSTGRES_USER=user \
        -e POSTGRES_PASSWORD=password \
        -v $pg_volume:/var/lib/postgresql/data \
        postgres:16-alpine

    echo "Starting MinIO..."
    podman run -d \
        --pod $pod_name \
        --name pocket-minio \
        -e MINIO_ROOT_USER=minioadmin \
        -e MINIO_ROOT_PASSWORD=minioadmin \
        -v $minio_volume:/data \
        minio/minio:latest \
        server /data --console-address ":9001"

    echo "Services starting..."
    sleep 3
end

echo "Pod $pod_name is running"
