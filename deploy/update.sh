#!/usr/bin/env bash
# Rebuild the lab image from this checkout and roll it out on serviceuser (Mukut).
# Run from the repo root as prithvi:   bash deploy/update.sh
# Pull upstream first if wanted:       git fetch upstream && git merge upstream/main
set -euo pipefail
cd "$(dirname "$0")/.."
podman build -t localhost/openjellykit:latest .
podman save localhost/openjellykit:latest | ssh serviceuser 'podman load'
scp deploy/openjellykit.container serviceuser:.config/containers/systemd/openjellykit.container
ssh serviceuser 'systemctl --user daemon-reload && systemctl --user restart openjellykit && sleep 3 &&
  curl -fsS -o /dev/null -w "openjellykit backend: HTTP %{http_code}\n" http://127.0.0.1:8086/'
