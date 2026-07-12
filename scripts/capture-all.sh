#!/bin/bash
node server.js &
SERVER_PID=$!

echo "Waiting for local Node server to start..."
while ! nc -z localhost 8082; do
  sleep 1
done
sleep 2

node scripts/capture.js

kill $SERVER_PID
