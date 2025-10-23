#!/bin/bash

# generate_daily_standup.sh
# Automated script to generate daily standup reports (regular and AI-enhanced)
# Created: October 21, 2025

# Set up environment
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR" || exit 1
export PATH="$PATH:/usr/local/bin"

# Load environment variables from .env file
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

# Log file setup
LOG_DIR="$SCRIPT_DIR/logs"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/standup_generation_$(date +\%Y\%m\%d).log"

# Function to log messages
log_message() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Start log
log_message "Starting daily standup report generation..."

# Generate regular standup report
log_message "Generating standard standup report..."
node index.js >> "$LOG_FILE" 2>&1
STANDARD_STATUS=$?

if [ $STANDARD_STATUS -eq 0 ]; then
  log_message "Standard standup report generated successfully."
else
  log_message "ERROR: Failed to generate standard standup report. Check log for details."
fi

# Generate AI-enhanced standup report
log_message "Generating AI-enhanced standup report using Gemini..."
node index.js --use-gemini >> "$LOG_FILE" 2>&1
AI_STATUS=$?

if [ $AI_STATUS -eq 0 ]; then
  log_message "AI-enhanced standup report generated successfully."
else
  log_message "ERROR: Failed to generate AI-enhanced standup report. Check log for details."
fi

# Generate report for Git only (optional)
log_message "Generating Git-only AI-enhanced standup report..."
node index.js --git-only --use-gemini >> "$LOG_FILE" 2>&1
GIT_STATUS=$?

if [ $GIT_STATUS -eq 0 ]; then
  log_message "Git-only AI-enhanced standup report generated successfully."
else
  log_message "ERROR: Failed to generate Git-only AI-enhanced standup report. Check log for details."
fi

# Generate report for Jira only (optional)
log_message "Generating Jira-only AI-enhanced standup report..."
node index.js --jira-only --use-gemini >> "$LOG_FILE" 2>&1
JIRA_STATUS=$?

if [ $JIRA_STATUS -eq 0 ]; then
  log_message "Jira-only AI-enhanced standup report generated successfully."
else
  log_message "ERROR: Failed to generate Jira-only AI-enhanced standup report. Check log for details."
fi

# Get today's date for file paths
TODAY=$(date +"%Y-%m-%d")
STANDARD_REPORT="$SCRIPT_DIR/data/standup-$TODAY.md"
ENHANCED_REPORT="$SCRIPT_DIR/data/standup-$TODAY-enhanced.md"

# Completion summary
log_message "Daily standup report generation completed."
log_message "Reports saved to:"
log_message "  - Standard report: $STANDARD_REPORT"
log_message "  - AI-enhanced report: $ENHANCED_REPORT"

# Exit with appropriate status code
if [ $STANDARD_STATUS -eq 0 ] && [ $AI_STATUS -eq 0 ]; then
  exit 0
else
  exit 1
fi