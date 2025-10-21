#!/usr/bin/env fish
#MISE description="Stop podman pod"

set -l pod_name "pocket-events-pod"

if podman pod exists $pod_name
    echo "Stopping pod $pod_name..."
    podman pod stop $pod_name
    echo "Pod stopped"
else
    echo "Pod $pod_name does not exist"
end
