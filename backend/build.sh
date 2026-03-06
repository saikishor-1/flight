#!/usr/bin/env bash
# exit on error
set -o errexit

# Install Python dependencies
pip install -r requirements.txt

# Build the frontend (using the provided backend path)
cd ../frontend
npm install
npm run build
cd ../backend

# Run migrations
python manage.py migrate

# Collect static files
python manage.py collectstatic --noinput
