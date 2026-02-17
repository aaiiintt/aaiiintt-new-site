#!/bin/bash

# Wrapper script to run the Python experiment generator
# Usage: ./tools/new.sh <experiment-name>

if [ -z "$1" ]; then
    echo "Usage: ./tools/new.sh <experiment-name>"
    exit 1
fi

# Ensure we are in the project root
SCRIPT_DIR=$(dirname "$0")

# Activate venv and run script
source "$SCRIPT_DIR/experiment-generator/.venv/bin/activate"
python3 "$SCRIPT_DIR/experiment-generator/new_experiment.py" "$1"
