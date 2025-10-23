import server from './server.js';
const PORT = process.env.PORT || 3000;

// Log that the server is starting
console.log(`Starting Daily Standup Generator API server on port ${PORT}...`);

// The server is already listening in server.js, so this file just needs to be run
console.log('Server is now running. Use Ctrl+C to stop.');