#!/bin/bash
set -euo pipefail

deadline=$((SECONDS + 120))
echo "Waiting for the TestPilot Python debugger on 127.0.0.1:5678."
while (( SECONDS < deadline )); do
  # A socket probe would connect to the debug adapter before VS Code does.
  listeners="$(/usr/sbin/lsof -nP -a -iTCP:5678 -sTCP:LISTEN -Fn || true)"
  if grep -qx 'n127.0.0.1:5678' <<< "$listeners"; then
    exit 0
  fi
  sleep 0.25
done

echo "No Python debugger listener after 120 seconds. Check that the selected Python phase started and the run is still active." >&2
exit 1
