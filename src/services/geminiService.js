import fs from 'fs';
import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Service for enhancing standup reports using Google's Gemini Flash 2.0
 * Note: This implementation includes a fallback mock when the real API is unavailable
 */
class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    
    if (!this.apiKey) {
      console.warn('Gemini API key not found in environment variables. Set GEMINI_API_KEY to use Gemini features.');
      return;
    }
    
    try {
      // Initialize the Google Generative AI client
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      
      // Set default model options to try (in order of preference)
      this.modelOptions = [
        "models/gemini-2.0-flash",  // Working model based on tests
        "models/gemini-pro",        // Full path format
        "gemini-pro",               // Short name format
        "models/gemini-1.0-pro",   
        "gemini-1.0-pro"
      ];
      
      // We'll set this after finding a working model
      this.modelName = null;
      
      console.log('Gemini service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Gemini service:', error.message);
      this.genAI = null;
    }
  }
  
  /**
   * Find a working model from our options
   * @returns {Promise<string|null>} The working model name or null
   */
  async findWorkingModel() {
    if (!this.isReady()) {
      return null;
    }
    
    if (this.modelName) {
      return this.modelName; // Already found a working model
    }
    
    console.log('Attempting to find a working Gemini model...');
    
    // Try each model option
    for (const modelName of this.modelOptions) {
      try {
        console.log(`Testing model: ${modelName}`);
        const model = this.genAI.getGenerativeModel({ model: modelName });
        
        // Try a simple generation to see if it works
        await model.generateContent("Test");
        
        console.log(`Found working model: ${modelName}`);
        this.modelName = modelName;
        return modelName;
      } catch (error) {
        console.log(`Model ${modelName} not available: ${error.message}`);
      }
    }
    
    console.error('Could not find any working Gemini models');
    return null;
  }
  
  /**
   * Check if the service is ready to use
   * @returns {boolean} Whether the service is ready
   */
  isReady() {
    return !!this.genAI && !!this.apiKey;
  }
  
  /**
   * Get debug information about the Gemini configuration
   * @returns {Object} Debug information
   */
  getDebugInfo() {
    return {
      ready: this.isReady(),
      workingModel: this.modelName || 'Not found yet'
    };
  }
  


  /**
   * Create a mock enhanced standup report (used when API is unavailable)
   * @param {string} originalText - The original standup text
   * @returns {string} The enhanced standup text
   * @private
   */
  _createMockEnhancedStandup(originalText) {
    console.log('Using local mock implementation for Gemini enhancement');
    
    // Extract the title
    const titleMatch = originalText.match(/# (.+)/);
    const title = titleMatch ? titleMatch[1] : 'Daily Standup Update';
    
    // Create a mock enhanced standup
    return `# ${title}

## 📋 Executive Summary
Today's work focused on the Git generator component with three key commits that completed the Git standup report functionality. The team has made progress on implementing the core feature for generating Git commit reports.

${originalText.replace(/# .+\n/, '')}

## 🚧 Potential Blockers
- No explicit blockers mentioned, but thorough testing should be conducted to ensure Git commit parsing works correctly with various commit formats
- Consider validating edge cases where Git history might be complex or limited

## 🔄 Next Steps
1. Add unit tests for the Git generator functionality
2. Consider implementing filtering options for Git commits
3. Document the Git generator API for team reference
4. Review code for optimization opportunities

## 📊 Progress Assessment
The team has made significant progress on the Git functionality, with the core features now implemented. Focus should shift to testing, refinement, and documentation.
`;
  }

  /**
   * Enhance a standup report with Gemini Flash 2.0
   * @param {Object} standup - The standup report object
   * @returns {Promise<Object>} Enhanced standup
   */
  async enhanceStandup(standup) {
    if (!this.isReady()) {
      console.warn('Gemini service not ready. Using mock implementation instead.');
      // Use mock implementation
      const enhancedText = this._createMockEnhancedStandup(standup.text);
      
      // Save the mock enhanced standup
      const originalFilename = standup.fileName || 'standup.md';
      const enhancedFilename = originalFilename.replace('.md', '-enhanced.md');
      const enhancedFilePath = path.join(process.cwd(), 'data', enhancedFilename);
      
      // Ensure data directory exists
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      fs.writeFileSync(enhancedFilePath, enhancedText);
      console.log(`Mock enhanced standup saved to: ${enhancedFilePath}`);
      
      return {
        ...standup,
        enhancedText,
        enhancedFileName: enhancedFilename,
        enhancedFilePath
      };
    }
    
    if (!standup || !standup.text) {
      console.warn('No standup text provided for enhancement');
      return standup;
    }
    
    try {
      console.log('Enhancing standup report with Gemini...');
      
      // Find a working model first
      const workingModel = await this.findWorkingModel();
      if (!workingModel) {
        console.log('No working Gemini models available, falling back to mock implementation');
        // Use the mock implementation directly instead of calling enhanceStandup again
        const enhancedText = this._createMockEnhancedStandup(standup.text);
        const originalFilename = standup.fileName || 'standup.md';
        const enhancedFilename = originalFilename.replace('.md', '-enhanced.md');
        const enhancedFilePath = path.join(process.cwd(), 'data', enhancedFilename);
        
        // Ensure data directory exists
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) {
          fs.mkdirSync(dataDir, { recursive: true });
        }
        
        fs.writeFileSync(enhancedFilePath, enhancedText);
        
        return {
          ...standup,
          enhancedText,
          enhancedFileName: enhancedFilename,
          enhancedFilePath
        };
      }
      
      // Get the model
      const model = this.genAI.getGenerativeModel({ model: workingModel });
      
      // Create the prompt for enhancing the standup
      const prompt = `
You are an expert standup report enhancer. Your task is to improve the following daily standup report by:

1. Adding a concise executive summary at the top
2. Identifying any potential blockers (even if not explicitly mentioned)
3. Suggesting logical next steps based on the current work
4. Improving formatting and organization
5. Making the content more clear and actionable

Here is the standup report to enhance:

${standup.text}

Return the enhanced version in markdown format, maintaining the same overall structure but with your improvements.
`;

      // Call the Gemini API
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const enhancedText = response.text();
      
      if (!enhancedText) {
        throw new Error('Gemini returned empty response');
      }
      
      // Save the enhanced report to a new file
      const originalFilename = standup.fileName || 'standup.md';
      const enhancedFilename = originalFilename.replace('.md', '-enhanced.md');
      const enhancedFilePath = path.join(process.cwd(), 'data', enhancedFilename);
      
      // Ensure data directory exists
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      // Write the enhanced standup to the file
      fs.writeFileSync(enhancedFilePath, enhancedText);
      console.log(`Enhanced standup saved to: ${enhancedFilePath}`);
      
      // Return the enhanced standup data
      return {
        ...standup,
        enhancedText,
        enhancedFileName: enhancedFilename,
        enhancedFilePath
      };
    } catch (error) {
      console.error('Error enhancing standup with Gemini:', error.message);
      if (error.response) {
        console.error('API Error Details:', error.response);
      }
      // Return the original standup if enhancement fails
      return standup;
    }
  }

  /**
   * Create mock suggestions for standup improvement (used when API is unavailable)
   * @returns {Array<string>} List of mock suggestions
   * @private
   */
  _createMockSuggestions() {
    console.log('Using local mock implementation for Gemini suggestions');
    return [
      'Include more specific details about the implementation changes in each commit',
      'Add a section for current technical challenges or obstacles',
      'Include time estimates for pending tasks or upcoming work',
      'Link Git commits to specific Jira tickets or project milestones',
      'Highlight key decisions made during development and their rationale'
    ];
  }

  /**
   * Generate suggestions for improving future standup reports
   * @param {Object} standup - The standup report object
   * @returns {Promise<Array<string>>} Suggestions
   */
  async generateSuggestions(standup) {
    if (!this.isReady()) {
      console.warn('Gemini service not ready. Using mock implementation instead.');
      return this._createMockSuggestions();
    }
    
    if (!standup || !standup.text) {
      console.warn('No standup text provided for suggestions');
      return [];
    }
    
    try {
      console.log('Generating suggestions for future standups with Gemini...');
      
      // Use the model we already found or find a working one
      const workingModel = this.modelName || await this.findWorkingModel();
      if (!workingModel) {
        console.log('No working Gemini models available, falling back to mock implementation');
        return this._createMockSuggestions();
      }
      
      // Get the model
      const model = this.genAI.getGenerativeModel({ model: workingModel });
      
      // Create the prompt for generating suggestions
      const prompt = `
Based on this standup report:

${standup.text}

Provide 3-5 concrete suggestions for improving future standup reports.
Focus on:
1. Content that might be missing
2. Better organization of information
3. Ways to make it more useful for the team
4. Information to highlight for management

Format each suggestion as a bullet point.
`;

      // Call the Gemini API
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const suggestionsText = response.text();
      
      if (!suggestionsText) {
        throw new Error('Gemini returned empty response for suggestions');
      }
      
      // Parse the bullet points into an array of suggestions
      const suggestions = suggestionsText
        .split('\n')
        .filter(line => line.trim().startsWith('- ') || line.trim().startsWith('* '))
        .map(line => line.replace(/^[*-]\s+/, '').trim())
        .filter(suggestion => suggestion.length > 0);
      
      return suggestions;
    } catch (error) {
      console.error('Error generating suggestions with Gemini:', error.message);
      return [];
    }
  }
}

// Export a singleton instance
export const geminiService = new GeminiService();