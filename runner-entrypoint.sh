#!/bin/sh
set -eu
multica config set server_url http://backend:8080
multica config set app_url http://localhost:3300
if ! dsh --profile multica --probe >/dev/null 2>&1; then
  dsh plugin --profile multica add /opt/multica-ai-dsh-runtime-0.2.0-private.1.tgz
fi
if [ "${1:-}" = "daemon" ]; then
  exec multica daemon start --foreground --no-auto-update --no-auto-reload --device-name multica-local-docker --workspaces-root /workspaces --max-concurrent-tasks 2
fi
exec "$@"
