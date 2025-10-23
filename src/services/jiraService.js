import moment from 'moment';
import axios, { all } from 'axios';
import path from 'path';
import fs from 'fs';

export const generateJiraUpdate = async (option = {}) => {
    try {
        const jiraBaseUrl = option.jiraBaseUrl || process.env.JIRA_BASE_URL;
        const jiraUsername = option.jiraUsername || process.env.JIRA_USERNAME;
        const jiraApiToken = option.jiraApiToken || process.env.JIRA_API_TOKEN;
        const days = option.days || 1;

        if (!jiraBaseUrl || !jiraUsername || !jiraApiToken) {
            throw new Error('Jira configuration is missing. Please set JIRA_BASE_URL, JIRA_USERNAME, and JIRA_API_TOKEN in environment variables.');
        }

        const since = moment().subtract(days, 'days').startOf('day').format('YYYY-MM-DD');
        const until = moment().format('YYYY-MM-DD');

        const auth = {
            username: jiraUsername,
            password: jiraApiToken
        }

        // API call to fetch data
        const baseUrl = jiraBaseUrl.endsWith('/') ? jiraBaseUrl.slice(0, -1) : jiraBaseUrl;
        console.log(`Connecting to Jira instance: ${baseUrl} using v2 API`);
        
        let assignedIssuesResponse, updatedIssuesResponse;
        
        try {
            assignedIssuesResponse = await axios.get(
                `${baseUrl}/rest/api/2/search/jql`,
                {
                    auth,
                    params: {
                        jql: `assignee = currentUser() AND updated >= "${since}" ORDER BY updated DESC`,
                        fields: 'summary,status,priority,issuetype,updated,project'
                    }
                }
            );
            console.log(`Found ${assignedIssuesResponse.data.issues?.length || 0} assigned issues`);

            // Get updated issues by user
            updatedIssuesResponse = await axios.get(
                `${baseUrl}/rest/api/2/search/jql`,
                {
                    auth,
                    params: {
                        jql: `updatedBy = currentUser() AND updated >= "${since}" ORDER BY updated DESC`,
                        fields: 'summary,status,priority,issuetype,updated,project'
                    }
                }
            );
            console.log(`Found ${updatedIssuesResponse.data.issues?.length || 0} updated issues`);
        } catch (error) {
            console.error(`Error accessing Jira API v2: ${error.message}`);
            throw error;
        }

        const assignedIssue = assignedIssuesResponse.data.issues.map(issue => 
            processJiraIssues(issue, jiraBaseUrl)
        );
        const updatedIssue = updatedIssuesResponse.data.issues.map(issue => 
            processJiraIssues(issue, jiraBaseUrl)
        );

        const allIssueKeys = new Set();
        const uniqueAssignedIssues = [];
        const uniqueUpdatedIssues = [];

        assignedIssue.forEach(issue => {
           allIssueKeys.add(issue.key);
           uniqueAssignedIssues.push(issue);
        });

        updatedIssue.forEach(issue => {
            if (!allIssueKeys.has(issue.key)) {
                allIssueKeys.add(issue.key);
                uniqueUpdatedIssues.push(issue);
            }
        });

        const issuesByStatus = {};
        [...uniqueAssignedIssues, ...uniqueUpdatedIssues].forEach(issue => {
        if (!issuesByStatus[issue.status]) {
            issuesByStatus[issue.status] = [];
        }
        issuesByStatus[issue.status].push(issue);
        });
        
        return {
            type: 'jira',
            period: { since, until },
            summary: {
                totalIssues: allIssueKeys.size,
                assigned: uniqueAssignedIssues.length,
                updated: uniqueUpdatedIssues.length
            },
            assigned: uniqueAssignedIssues,
            updated: uniqueUpdatedIssues,
            byStatus: issuesByStatus
        };  
    } catch (error) {
        console.error("Error generating Jira update:", error);
        throw error;
    }
};

export const processJiraIssues = (issue, baseUrlParam = process.env.JIRA_BASE_URL) => {
    let url = '#' + issue.key;
    if (baseUrlParam) {
        const baseUrl = String(baseUrlParam); // Ensure baseUrl is a string
        const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
        url = `${cleanBaseUrl}/browse/${issue.key}`;
    }

    return {
        key: issue.key,
        summary: issue.fields.summary,
        status: issue.fields.status.name,
        priority: issue.fields.priority?.name || 'Unknown',
        type: issue.fields.issuetype?.name || 'Unknown',
        project: issue.fields.project?.name || 'Unknown',
        updated: issue.fields.updated,
        url
    };
};