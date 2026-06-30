#!/bin/sh
set -e

echo "[entrypoint] ვუშვებ მიგრაციებს..."
prisma migrate deploy

echo "[entrypoint] სიმბოლოების seed..."
node scripts/seed.mjs || echo "[entrypoint] seed გამოტოვებულია"

echo "[entrypoint] ვუშვებ აპლიკაციას..."
exec node server.js
