#!/bin/bash
set -e
echo "🏟 Sports Overlap Finder — Build Script"
echo "========================================"

echo "→ Installing dependencies..."
npm install

echo "→ Detecting platform..."
if [[ "$OSTYPE" == "darwin"* ]]; then
  echo "→ Building macOS DMG..."
  npm run dist:mac
  echo ""
  echo "✅ Done! Find your DMG in: dist/"
  open dist/ 2>/dev/null || true
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
  echo "→ Building Windows EXE..."
  npm run dist:win
  echo ""
  echo "✅ Done! Find your installer in: dist/"
else
  echo "→ Building for current platform..."
  npm run dist
  echo ""
  echo "✅ Done! Find your installer in: dist/"
fi
