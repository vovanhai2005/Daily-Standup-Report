#!/bin/bash

# test_standup_generation.sh
# Script to test the standup generation process immediately
# Created: October 21, 2025

echo "Running standup generation script for testing purposes..."
/home/vohai/challenge-repo-20251018-035955/generate_daily_standup.sh

echo ""
echo "Checking for generated reports..."
REPORT_DIR="/home/vohai/challenge-repo-20251018-035955/data"
TODAY=$(date +"%Y-%m-%d")

echo "Looking for reports dated: $TODAY"

if [ -f "$REPORT_DIR/standup-$TODAY.md" ]; then
  echo "✅ Standard standup report found: $REPORT_DIR/standup-$TODAY.md"
else
  echo "❌ Standard standup report NOT found!"
fi

if [ -f "$REPORT_DIR/standup-$TODAY-enhanced.md" ]; then
  echo "✅ AI-enhanced standup report found: $REPORT_DIR/standup-$TODAY-enhanced.md"
else
  echo "❌ AI-enhanced standup report NOT found!"
fi

echo ""
echo "Log file can be found at: /home/vohai/challenge-repo-20251018-035955/logs/standup_generation_$(date +\%Y\%m\%d).log"