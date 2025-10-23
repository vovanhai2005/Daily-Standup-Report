# Standup Report Generator

## Overview

This project is an automated standup report generator that collects information from Git commit history and Jira tasks to create comprehensive daily standup reports. The system features both standard reports and AI-enhanced reports powered by Google's Gemini Flash 2.0 model. The reports are designed to help teams track progress, identify blockers, and plan future work.

## Demo Video

🎬 **Watch the demo video**: [Standup Generator Demo](https://drive.google.com/file/d/1LUrbomQrIdPiXDNXmrq5evwZeJMszmzb/view?usp=sharing)

## Table of Contents

- [Detailed Functions](#detailed-functions)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Key Features](#key-features)
- [Configuration](#configuration)
- [Automated Reporting](#automated-reporting)
- [AI Enhancement](#ai-enhancement)
- [Troubleshooting](#troubleshooting)

## Detailed Functions

• 📊 **Git Data Collection** with filtering by author and date range

• 🎫 **Jira Data Collection** with ticket status categorization

• 📝 **Report Generation** in clean Markdown format with timestamps

• 🤖 **AI Enhancement** with Gemini Flash 2.0 for smarter standups

• ⏰ **Automation** via cron jobs for daily report generation


## Installation

### Prerequisites

- Node.js (v16 or higher)
- Git
- Access to a Jira instance
- Google Gemini API key (for AI-enhanced reports)

### Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/thuantvmindxcom/challenge-repo-20251018-035955.git
   cd challenge-repo-20251018-035955
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory with the following content:
   ```
   # Server configuration
   PORT=3000

   # Git configuration
   GIT_USER_EMAIL=your-email@example.com

   # Jira configuration
   JIRA_BASE_URL=https://your-domain.atlassian.net
   JIRA_USERNAME=your-email@example.com
   JIRA_API_TOKEN=your-jira-api-token

   # AI configuration
   GEMINI_API_KEY=your-gemini-api-key
   ```

4. **Make sure scripts are executable**:
   ```bash
   chmod +x generate_daily_standup.sh
   chmod +x test_standup_generation.sh
   ```

## Usage

### Generate a Standup Report Manually

To generate a standup report manually, you can use the following commands:

#### Standard Standup Report
```bash
node index.js
```

#### Git-only Standup Report
```bash
node index.js --git-only
```

#### Jira-only Standup Report
```bash
node index.js --jira-only
```

#### AI-Enhanced Reports

Add the `--use-gemini` flag to any of the above commands:

```bash
node index.js --use-gemini
node index.js --git-only --use-gemini
node index.js --jira-only --use-gemini
```

### Test the Automated Report Generation

To test the full automated report generation process:

```bash
./test_standup_generation.sh
```

### Schedule Automatic Generation

The project includes a cron job configuration that runs the report generation automatically:

1. Primary run: Daily at 00:50
2. Backup run: Daily at 09:00

To install or update the cron job:

```bash
crontab standup_cron
```

To check the current cron job configuration:

```bash
crontab -l
```

## Project Structure

The project is organized as follows:

| File/Directory | Description |
|---------------|-------------|
| `index.js` | Main entry point for the application. Handles command line arguments and coordinates between different services. |
| `src/server.js` | Sets up an Express server to handle API requests. |
| `src/services/gitService.js` | Service for interacting with Git repositories and fetching commit information. |
| `src/services/jiraService.js` | Service for fetching and processing Jira issue data. |
| `src/services/standupGenerator.js` | Core logic for generating standup reports from Git and Jira data. |
| `src/services/geminiService.js` | Service for enhancing standup reports using Google's Gemini AI model. |
| `generate_daily_standup.sh` | Shell script for automated generation of all standup report types. |
| `test_standup_generation.sh` | Script to test the automation process and verify outputs. |
| `standup_cron` | Cron job configuration for scheduled report generation. |
| `data/` | Directory where generated standup reports are stored. |
| `logs/` | Directory for log files from automated report generation. |
| `.env` | Environment variables configuration file. |
| `package.json` | Node.js project configuration and dependencies. |

## Key Features

### 1. Git Integration

- Fetches commit history for specified time periods
- Groups commits by date
- Formats commit information for readability

### 2. Jira Integration

- Connects to Jira API to fetch issue data
- Categorizes issues by status (Completed, In Progress, To Do)
- Extracts relevant issue details

### 3. Standup Report Generation

- Combines Git and Jira data into a comprehensive standup report
- Formats output in clean Markdown format
- Saves reports to timestamped files

### 4. AI Enhancement

- Processes standup reports with Google's Gemini Flash 2.0 model
- Adds executive summaries
- Identifies potential blockers not explicitly mentioned
- Suggests next steps based on current work
- Improves formatting and organization
- Provides suggestions for future standup reports

### 5. Automation

- Scheduled report generation via cron jobs
- Comprehensive logging
- Multiple report formats (standard, Git-only, Jira-only)
- Both standard and AI-enhanced versions

## Configuration

### Command Line Options

| Option | Description |
|--------|-------------|
| `--days=<num>` | Number of days to look back for data (default: 1) |
| `--repo=<path>` | Path to Git repository (default: current directory) |
| `--jira-only` | Generate standup with only Jira data |
| `--git-only` | Generate standup with only Git data |
| `--use-gemini` | Use Google's Gemini Flash 2.0 to enhance the standup report |
| `--help`, `-h` | Show help message |

### Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Port for the Express server |
| `GIT_USER_EMAIL` | Email of the Git user to filter commits by |
| `JIRA_BASE_URL` | URL of the Jira instance |
| `JIRA_USERNAME` | Jira username (usually email) |
| `JIRA_API_TOKEN` | Jira API token for authentication |
| `GEMINI_API_KEY` | Google Gemini API key for AI enhancement |

## Automated Reporting

The automated reporting system uses shell scripts and cron jobs to generate standup reports at scheduled times.

### `generate_daily_standup.sh`

This script:
1. Sets up the environment
2. Generates standard standup report
3. Generates AI-enhanced complete standup report
4. Generates AI-enhanced Git-only standup report
5. Generates AI-enhanced Jira-only standup report
6. Logs all activities and results

### Scheduled Execution

The cron job is configured to run:
- Primary run at 00:50 every day
- Backup run at 09:00 every day

### Report Locations

- Standard reports: `data/standup-YYYY-MM-DD.md`
- AI-Enhanced reports: `data/standup-YYYY-MM-DD-enhanced.md`
- Log files: `logs/standup_generation_YYYYMMDD.log`

## AI Enhancement

The project uses Google's Gemini Flash 2.0 model to enhance standup reports. The AI enhancement adds:

1. **Executive Summary**: A concise overview of recent progress
2. **Potential Blockers**: Identification of possible issues that may impede progress
3. **Next Steps**: Suggestions for logical next actions based on current work
4. **Improved Organization**: Better structure and formatting
5. **Future Suggestions**: Recommendations for improving future standup reports

### How It Works

The `geminiService.js` file provides two main functions:

1. `enhanceStandup()`: Takes a standup report and generates an improved version
2. `generateSuggestions()`: Provides specific recommendations for future standup reports

The service automatically tries different Gemini model variants to find a working one and includes a fallback mechanism if the API is unavailable.

## Troubleshooting

### Common Issues

1. **Missing Reports**:
   - Check log files in the `logs/` directory
   - Verify environment variables in `.env`
   - Ensure the server has internet access for API calls

2. **API Authentication Errors**:
   - Verify Jira credentials in `.env`
   - Check Gemini API key validity

3. **Empty or Incomplete Reports**:
   - Confirm Git repository path is correct
   - Check Jira project configuration
   - Verify date range parameters

### Logs

All automated runs generate detailed logs in the `logs/` directory with timestamps and status information. Review these logs when troubleshooting issues.

## Conclusion

This standup report generator streamlines daily reporting by automating the collection and presentation of Git and Jira data. The AI enhancement provides additional insights and recommendations that make standups more informative and actionable.

The automated scheduling ensures consistent report generation, and the flexible configuration allows for customization to fit different team needs.
