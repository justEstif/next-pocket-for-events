#!/usr/bin/env fish
#MISE description="Remove podman pod and containers"

set -l pod_name "pocket-events-pod"

if podman pod exists $pod_name
    echo "Removing pod $pod_name..."
    podman pod rm -f $pod_name
    echo "Pod removed"
else
    echo "Pod $pod_name does not exist"
end
