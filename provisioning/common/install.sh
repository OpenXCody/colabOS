#!/bin/bash
set -e

REPO_URL="${REPO_URL:-https://github.com/your-org/colabos.git}"
INSTALL_DIR="${INSTALL_DIR:-/opt/colabos}"

echo "=== ColabOS Installation Script ==="

if ! command -v docker &> /dev/null; then
    echo "Installing Docker..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker "$USER"
    echo "Docker installed. You may need to log out and back in for group changes."
fi

if ! docker compose version &> /dev/null; then
    echo "Installing Docker Compose plugin..."
    sudo apt-get update
    sudo apt-get install -y docker-compose-plugin
fi

echo "Creating installation directory..."
sudo mkdir -p "$INSTALL_DIR"
sudo chown "$USER:$USER" "$INSTALL_DIR"

if [ -d "$INSTALL_DIR/.git" ]; then
    echo "Updating existing installation..."
    cd "$INSTALL_DIR"
    git pull
else
    echo "Cloning repository..."
    git clone "$REPO_URL" "$INSTALL_DIR"
    cd "$INSTALL_DIR"
fi

if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo "Creating .env from .env.example..."
        cp .env.example .env
        echo "Please edit .env with your configuration before starting."
    else
        echo "Warning: No .env.example found. Creating minimal .env..."
        cat > .env << 'EOF'
HA_TOKEN=your_home_assistant_long_lived_access_token
SESSION_SECRET=change_this_to_a_random_string
EOF
    fi
fi

echo "Starting ColabOS stack..."
docker compose up -d

echo ""
echo "=== Installation Complete ==="
echo "ColabOS is running at http://localhost"
echo "Home Assistant is available at http://localhost/ha/"
echo ""
echo "To view logs: docker compose logs -f"
echo "To stop: docker compose down"
