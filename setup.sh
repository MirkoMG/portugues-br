#!/bin/bash

# Português BR - Setup Script
# Run this to set up and start the application

echo "🇧🇷 Português BR - Setup Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

echo -e "${BLUE}Step 1: Checking prerequisites...${NC}"

# Check Node.js
if command_exists node; then
    echo -e "✓ Node.js: $(node --version)"
else
    echo -e "✗ Node.js not found. Please install from https://nodejs.org"
    exit 1
fi

# Check Python
if command_exists python3; then
    echo -e "✓ Python: $(python3 --version)"
else
    echo -e "✗ Python not found. Please install Python 3.10+"
    exit 1
fi

echo ""
echo -e "${BLUE}Step 2: Setting up frontend...${NC}"

# Install frontend dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing npm packages..."
    npm install
fi

echo ""
echo -e "${BLUE}Step 3: Checking backend...${NC}"

# Check if backend venv exists
if [ ! -d "backend/venv" ]; then
    echo "Creating Python virtual environment..."
    cd backend
    python3 -m venv venv
    echo "Activating and installing dependencies..."
    source venv/bin/activate
    if ! pip install -r requirements.txt; then
        echo "✗ Failed to install backend dependencies (see errors above)."
        deactivate
        cd ..
        rm -rf backend/venv  # so the next run retries the install
        exit 1
    fi
    cd ..
fi

echo ""
echo -e "${GREEN}✓ Setup complete!${NC}"
echo ""
echo "================================"
echo "How to run:"
echo "================================"
echo ""
echo -e "${YELLOW}Terminal 1 - Frontend:${NC}"
echo "  npm run dev"
echo "  Then open: http://localhost:3000"
echo ""
echo -e "${YELLOW}Terminal 2 - Backend (for audio):${NC}"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  python main.py"
echo "  Then open: http://localhost:8000/docs"
echo ""
echo -e "${GREEN}Enjoy learning Portuguese! 🇧🇷${NC}"
echo ""

# Ask if user wants to start now
read -p "Start frontend now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Starting frontend..."
    npm run dev &
    echo "Frontend starting in background..."
fi

read -p "Start backend now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Starting backend..."
    cd backend
    source venv/bin/activate
    python main.py &
    echo "Backend starting in background..."
fi

echo ""
echo "Check the URLs above to access the app!"