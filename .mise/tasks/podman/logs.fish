#!/usr/bin/env fish
#MISE description="View podman pod logs"

set -l pod_name "pocket-events-pod"

if podman pod exists $pod_name
    echo "Logs for pod $pod_name:"
    podman pod logs $pod_name -f
else
    echo "Pod $pod_name does not exist"
end
