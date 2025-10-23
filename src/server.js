import express from 'express';
import dotenv from 'dotenv';
import { generateGitUpdate } from './services/gitService.js';
import { generateJiraUpdate } from './services/jiraService.js';
import { generateStandUp } from './services/standupGenerator.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json( { message: "Daily StandUp Report for Git, Jira and MSTeams"});
});

app.get('/api/standup/git' , async (req, res) => {
    try {
        const options = {};
        if (req.query.repoPath) {
            options.repoPath = req.query.repoPath;
        }
        if (req.query.days) {
            options.days = parseInt(req.query.days, 10);
        }

        const gitUpdate = await generateGitUpdate(options);
        const standup = await generateStandUp({ git: gitUpdate });
        res.json({ standup });
    } catch (error) {
        console.error('Error generating Git standup report:', error);
        res.status(500).json({ error: 'Failed to generate Git standup report.' });
    }
});

app.get('/api/standup/jira' , async (req, res) => {
    try {
        const options = {};

        if (req.query.jiraBaseUrl) {
            options.jiraBaseUrl = req.query.jiraBaseUrl;
        }
        if (req.query.jiraUsername) {
            options.jiraUsername = req.query.jiraUsername;
        }
        if (req.query.jiraApiToken) {
            options.jiraApiToken = req.query.jiraApiToken;
        }
        if (req.query.days) {
            options.days = parseInt(req.query.days, 10);
        }

        const jiraUpdate = await generateJiraUpdate(options);
        const standup = await generateStandUp({ jira: jiraUpdate });
        res.json({ standup });
    } catch (error) {
        console.error('Error generating Jira standup report:', error);
        res.status(500).json({ error: 'Failed to generate Jira standup report.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

export default app;