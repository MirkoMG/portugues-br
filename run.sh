#!/bin/bash

# Quick start script - runs both frontend and backend

echo "🇧🇷 Starting Português BR..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start frontend
echo "Starting frontend on http://localhost:3000..."
npm run dev > /dev/null 2>&1 &
FRONTEND_PID=$!

# Check if backend venv exists and start backend
if [ -d "backend/venv" ]; then
    echo "Starting backend on http://localhost:8000..."
    cd backend
    source venv/bin/activate
    python main.py &
    BACKEND_PID=$!
    cd ..
fi

echo ""
echo "✅ Both services are starting!"
echo ""
echo "Access the app:"
echo "  🌐 Frontend: http://localhost:3000"
echo "  📖 API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for any input
read

# Cleanup
echo ""
echo "Stopping services..."
kill $FRONTEND_PID 2>/dev/null
kill $BACKEND_PID 2>/dev/null
echo "Done!"