#!/bin/bash

DISPLAY_URL="${DISPLAY_URL:-http://localhost}"

export DISPLAY=:0

xset -dpms
xset s off
xset s noblank

unclutter -idle 0.5 -root &

sed -i 's/"exited_cleanly":false/"exited_cleanly":true/' \
    ~/.config/chromium/Default/Preferences 2>/dev/null || true
sed -i 's/"exit_type":"Crashed"/"exit_type":"Normal"/' \
    ~/.config/chromium/Default/Preferences 2>/dev/null || true

exec chromium-browser \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-restore-session-state \
    --kiosk \
    --incognito \
    --disable-translate \
    --disable-features=TranslateUI \
    --disable-sync \
    --disable-extensions \
    --autoplay-policy=no-user-gesture-required \
    --check-for-update-interval=31536000 \
    "$DISPLAY_URL"
