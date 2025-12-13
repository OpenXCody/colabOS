#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/OpenXCody/colabOS.git"
INSTALL_DIR="/opt/colabOS"
USER_NAME="${SUDO_USER:-$USER}"

echo "[1/7] System update + base packages"
sudo apt-get update -y
sudo apt-get upgrade -y
sudo apt-get install -y ca-certificates curl git

echo "[2/7] Install Docker (if missing)"
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

echo "[3/7] Enable Docker service"
sudo systemctl enable docker
sudo systemctl start docker

echo "[4/7] Add user to docker group"
sudo usermod -aG docker "$USER_NAME" || true

echo "[5/7] Clone or update ColabOS repo"
if [ ! -d "$INSTALL_DIR/.git" ]; then
  sudo mkdir -p "$(dirname "$INSTALL_DIR")"
  sudo git clone "$REPO_URL" "$INSTALL_DIR"
  sudo chown -R "$USER_NAME:$USER_NAME" "$INSTALL_DIR"
else
  cd "$INSTALL_DIR"
  git pull --rebase
fi

cd "$INSTALL_DIR"

echo "[6/7] Create .env if missing"
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "Created .env from .env.example. Edit it before running production."
fi

echo "[7/7] Start stack"
docker compose up -d

echo ""
echo "Bootstrap complete."
echo "Next:"
echo "  1) Edit $INSTALL_DIR/.env (HA_TOKEN, TZ, etc)"
echo "  2) Enable kiosk service (raspberry-pi folder) if desired"
