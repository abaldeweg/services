#!/bin/bash
set -euo pipefail

export DISPLAY=:1
export XDG_RUNTIME_DIR="/tmp/runtime-$(id -u)"
mkdir -p -m 700 "${XDG_RUNTIME_DIR}"

Xvfb "${DISPLAY}" -screen 0 "${RESOLUTION:-1920x1080x24}" -nolisten tcp &

for _ in $(seq 1 50); do
    [ -S "/tmp/.X11-unix/X${DISPLAY#:}" ] && break
    sleep 0.2
done

dbus-launch --exit-with-session startlxqt &

x11vnc -display "${DISPLAY}" -localhost -nopw -forever -shared -quiet &

websockify --web /usr/share/novnc/ 6080 localhost:5900 &

gimp &

wait -n
