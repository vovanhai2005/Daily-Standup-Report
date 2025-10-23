# Standup Generator Quick Start Guide

This guide provides a quick reference for using the Standup Report Generator.

## Setup in 5 Minutes

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Create a `.env` file:
   ```
   GIT_USER_EMAIL=your-email@example.com
   JIRA_BASE_URL=https://your-domain.atlassian.net
   JIRA_USERNAME=your-email@example.com
   JIRA_API_TOKEN=your-jira-api-token
   GEMINI_API_KEY=your-gemini-api-key
   ```

3. **Make scripts executable**
   ```bash
   chmod +x generate_daily_standup.sh
   chmod +x test_standup_generation.sh
   ```

4. **Test the setup**
   ```bash
   ./test_standup_generation.sh
   ```

5. **Set up automation**
   ```bash
   crontab standup_cron
   ```

## Common Commands

### Generate Reports Manually

- **Complete standup report**:
  ```bash
  node index.js
  ```

- **Git-only report**:
  ```bash
  node index.js --git-only
  ```

- **Jira-only report**:
  ```bash
  node index.js --jira-only
  ```

- **AI-enhanced report**:
  ```bash
  node index.js --use-gemini
  ```

### Automation

- **Test automation**:
  ```bash
  ./test_standup_generation.sh
  ```

- **View cron jobs**:
  ```bash
  crontab -l
  ```

- **Check logs**:
  ```bash
  cat logs/standup_generation_$(date +%Y%m%d).log
  ```

## Output Files

- **Standard reports**: `data/standup-YYYY-MM-DD.md`
- **AI-enhanced reports**: `data/standup-YYYY-MM-DD-enhanced.md`
- **Log files**: `logs/standup_generation_YYYYMMDD.log`

For detailed documentation, see [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md).