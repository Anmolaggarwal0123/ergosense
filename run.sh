#!/bin/bash
echo "Starting ErgoSense (RULA & REBA Assessment Server)..."
cd "$(dirname "$0")"

# Check python environment
if ! command -v uvicorn &> /dev/null
then
    echo "Installing dependencies..."
    pip3 install -r requirements.txt
fi

echo "Launching FastAPI server at http://localhost:8000 ..."
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
