import { fileURLToPath } from 'url';
import process from 'process';
import dotenv from 'dotenv';
import server from './src/server.js';
import { generateGitUpdate } from './src/services/gitService.js';
import { generateJiraUpdate } from './src/services/jiraService.js';
import { generateStandUp } from './src/services/standupGenerator.js';
import { geminiService } from './src/services/geminiService.js';

dotenv.config();

const generateJiraStandup = async (options = {}) => {
  try {
    console.log('Collecting Jira data for standup...');
    
    let jiraUpdate = null;
    try {
      jiraUpdate = await generateJiraUpdate(options);
    } catch (jiraError) {
      console.error('Error generating Jira update:', jiraError);
    }
    
    const standup = await generateStandUp({
      git: null,
      jira: jiraUpdate,
    });
    
    console.log('Jira standup generated and saved to', standup.filePath);
        
    console.log('\nStandup preview:\n----------------------------------------\n');
    console.log(standup.text);
    console.log('----------------------------------------\n');
        
    if (options.useGemini) {
      try {
        console.log('Starting Gemini enhancement of Jira standup report...');
        const enhancedStandup = await geminiService.enhanceStandup(standup);
        
        if (enhancedStandup.enhancedText) {
          console.log('\nGemini-Enhanced Jira Standup:\n----------------------------------------\n');
          console.log(enhancedStandup.enhancedText);
          console.log('----------------------------------------\n');
                    
          const suggestions = await geminiService.generateSuggestions(standup);
          if (suggestions && suggestions.length > 0) {
            console.log('\nGemini Suggestions for Future Jira Standups:\n----------------------------------------');
            suggestions.forEach((suggestion, index) => {
              console.log(`${index + 1}. ${suggestion}`);
            });
            console.log('----------------------------------------\n');
          }
          
          return enhancedStandup;
        }
      } catch (geminiError) {
        console.error('Gemini enhancement failed:', geminiError.message);
        console.log('Continuing with standard Jira standup report...');
      }
    }
    
    return standup;
  } catch (error) {
    console.error('Error generating Jira standup:', error);
    throw error;
  }
};

const generateGitStandup = async (options = {}) => {
  try {
    console.log('Collecting Git data for standup...');
    
    let gitUpdate = null;
    try {
      gitUpdate = await generateGitUpdate(options);
    } catch (gitError) {
      console.error('Error generating Git update:', gitError);
    }
    
    const standup = await generateStandUp({
      git: gitUpdate,
      jira: null,
    });
    
    console.log('Git standup generated and saved to', standup.filePath);
        
    console.log('\nStandup preview:\n----------------------------------------\n');
    console.log(standup.text);
    console.log('----------------------------------------\n');
        
    if (options.useGemini) {
      try {
        console.log('Starting Gemini enhancement of Git standup report...');
        const enhancedStandup = await geminiService.enhanceStandup(standup);
        
        if (enhancedStandup.enhancedText) {
          console.log('\nGemini-Enhanced Git Standup:\n----------------------------------------\n');
          console.log(enhancedStandup.enhancedText);
          console.log('----------------------------------------\n');
                    
          const suggestions = await geminiService.generateSuggestions(standup);
          if (suggestions && suggestions.length > 0) {
            console.log('\nGemini Suggestions for Future Git Standups:\n----------------------------------------');
            suggestions.forEach((suggestion, index) => {
              console.log(`${index + 1}. ${suggestion}`);
            });
            console.log('----------------------------------------\n');
          }
          
          return enhancedStandup;
        }
      } catch (geminiError) {
        console.error('Gemini enhancement failed:', geminiError.message);
        console.log('Continuing with standard Git standup report...');
      }
    }
    
    return standup;
  } catch (error) {
    console.error('Error generating Git standup:', error);
    throw error;
  }
};

const generateCompleteStandup = async (options = {}) => {
  try {
    console.log('Collecting Git and Jira data for standup...');
    
    let gitUpdate = null;
    try {
      gitUpdate = await generateGitUpdate(options);
    } catch (gitError) {
      console.error('Error generating Git update:', gitError);
    }
    
    let jiraUpdate = null;
    try {
      jiraUpdate = await generateJiraUpdate(options);
    } catch (jiraError) {
      console.error('Error generating Jira update:', jiraError);
    }
    
    const standup = await generateStandUp({
      git: gitUpdate,
      jira: jiraUpdate,
    });
    
    console.log('Standup generated and saved to', standup.filePath);
        
    console.log('\nStandup preview:\n----------------------------------------\n');
    console.log(standup.text);
    console.log('----------------------------------------\n');
        
    if (options.useGemini) {
      try {
        console.log('Starting Gemini enhancement of complete standup report...');
        const enhancedStandup = await geminiService.enhanceStandup(standup);
        
        if (enhancedStandup.enhancedText) {
          console.log('\nGemini-Enhanced Complete Standup:\n----------------------------------------\n');
          console.log(enhancedStandup.enhancedText);
          console.log('----------------------------------------\n');
                    
          const suggestions = await geminiService.generateSuggestions(standup);
          if (suggestions && suggestions.length > 0) {
            console.log('\nGemini Suggestions for Future Standups:\n----------------------------------------');
            suggestions.forEach((suggestion, index) => {
              console.log(`${index + 1}. ${suggestion}`);
            });
            console.log('----------------------------------------\n');
          }
          
          return enhancedStandup;
        }
      } catch (geminiError) {
        console.error('Gemini enhancement failed:', geminiError.message);
        console.log('Continuing with standard standup report...');
      }
    }
    
    return standup;
  } catch (error) {
    console.error('Error generating complete standup:', error);
    throw error;
  }
};

export {
  generateCompleteStandup,
  generateGitStandup,
  generateJiraStandup,
  generateGitUpdate,
  generateJiraUpdate,
  generateStandUp
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const options = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg.startsWith('--days=')) {
      const days = parseInt(arg.split('=')[1], 10);
      if (isNaN(days) || days < 1) {
        console.error('Days must be a positive number');
        process.exit(1);
      }
      options.days = days;
      continue;
    }
    
    if (arg.startsWith('--repo=')) {
      options.repoPath = arg.split('=')[1];
      continue;
    }

    if (arg === '--jira-only') {
      options.jiraOnly = true;
      continue;
    }

    if (arg === '--git-only') {
      options.gitOnly = true;
      continue;
    }
    
    if (arg === '--use-gemini') {
      options.useGemini = true;
      continue;
    }
    
    if (arg === '--help' || arg === '-h') {
      console.log(`
Git and Jira Standup Generator

Usage:
  node index.js [options]
  
Options:
  --days=<num>          Number of days to look back (default: 1)
  --repo=<path>         Path to Git repository (default: current directory)
  --jira-only           Generate standup with only Jira data
  --git-only            Generate standup with only Git data
  --use-gemini          Use Google's Gemini Flash 2.0 to enhance the standup report
  --help, -h            Show this help message
  
Jira configuration is read from environment variables:
  JIRA_BASE_URL         Your Jira instance URL
  JIRA_USERNAME         Your Jira username (usually email)
  JIRA_API_TOKEN        Your Jira API token
  
AI configuration:
  GEMINI_API_KEY        Your Google Gemini API key (required for --use-gemini)
      `);
      process.exit(0);
    }
    
    console.error(`Unknown argument: ${arg}`);
    console.error('Use --help for usage information');
    process.exit(1);
  }

  let generatePromise;
  
  if (options.jiraOnly) {
    console.log('Generating Jira-only standup report...');
    generatePromise = generateJiraStandup(options);
  } else if (options.gitOnly) {
    console.log('Generating Git-only standup report...');
    generatePromise = generateGitStandup(options);
  } else {
    console.log('Generating complete standup report with Git and Jira data...');
    generatePromise = generateCompleteStandup(options);
  }
  
  generatePromise
    .then(standup => {
      console.log(`\nStandup saved to: ${standup.filePath}`);
    })
    .catch(error => {
      console.error('Error:', error.message);
      process.exit(1);
    });
}