import express from 'express';
import fs from 'fs';
import moment from 'moment';
import path from 'path';

export const generateStandUp = async (source = {}) => {
    try {
        console.log('Starting standup generation with source data:', 
            source && source.git ? 
            `Git data with ${source.git.commits ? source.git.commits.length : 0} commits` : 
            'No git data provided');
            
        const { git , jira } = source;
        const now = moment();
        const yesterday = moment().subtract(1, 'days').format('YYYY-MM-DD');
        const today = now.format('YYYY-MM-DD');
        
        console.log(`Standup date range: Yesterday=${yesterday}, Today=${today}`);

        const standup = {
            date: today,
            timestamp: now.format(),
            git: {
                yesterday: {
                    summary: 'Git Activity - Yesterday:',
                    items: []
                },
                today: {
                    summary: 'Git Activity - Today:',
                    items: []
                }
            },
            jira: {
                done: {
                    summary: 'Jira Issues - Completed:',
                    items: []
                },
                inProgress: {
                    summary: 'Jira Issues - In Progress:',
                    items: []
                },
                toDo: {
                    summary: 'Jira Issues - To Do:',
                    items: []
                },
                inReview: {
                    summary: 'Jira Issues - In Review:',
                    items: []
                }
            },
            blockers: {
                summary: 'Blockers/Challenges:',
                items: []
            }
        };

        // Git
        if (git) {
            // Yesterday Git's commits
            if (git.commitsByDate && git.commitsByDate[yesterday]) {
                const yesterdaysCommits = git.commitsByDate[yesterday];
                standup.git.yesterday.items.push(`Completed ${yesterdaysCommits.length} Git commits:`);

                const commitMessages = {};
                yesterdaysCommits.forEach(commit => {
                    if (commit && commit.message) {
                        const shortMessage = commit.message.split('\n')[0];
                        if (!commitMessages[shortMessage]) {
                            standup.git.yesterday.items.push(`- ${shortMessage}`);
                            commitMessages[shortMessage] = true;
                        }
                    }
                });
            }

            // Today Git's commits
            if (git.commitsByDate && git.commitsByDate[today]) {
                const todaysCommits = git.commitsByDate[today];
                standup.git.today.items.push(`Working on ${todaysCommits.length} Git commits:`);

                const commitMessages = {};
                todaysCommits.forEach(commit => {
                    if (commit && commit.message) {
                        const shortMessage = commit.message.split('\n')[0];
                        if (!commitMessages[shortMessage]) {
                            standup.git.today.items.push(`- ${shortMessage}`);
                            commitMessages[shortMessage] = true;
                        }
                    }
                });
            }
        }

        // Jira
        if (jira) {
            // Done issues
            if (jira.byStatus && jira.byStatus['Done']) {
                standup.jira.done.items.push('Completed issues:');
                jira.byStatus['Done'].forEach(issue => {
                    standup.jira.done.items.push(`- ${issue.key}: ${issue.summary}`);
                });
            }

            // In progress issues
            if (jira.byStatus && jira.byStatus['In Progress']) {
                standup.jira.inProgress.items.push('Working on:');
                jira.byStatus['In Progress'].forEach(issue => {
                    standup.jira.inProgress.items.push(`- ${issue.key}: ${issue.summary}`);
                });
            }

            // To Do issues (as planned)
            if (jira.byStatus && jira.byStatus['To Do']) {
                standup.jira.toDo.items.push('Planning to start:');
                jira.byStatus['To Do'].forEach(issue => {
                    standup.jira.toDo.items.push(`- ${issue.key}: ${issue.summary}`);
                });
            }

            // Issues in review
            if (jira.byStatus && jira.byStatus['In Review']) {
                standup.jira.inReview.items.push('Waiting on reviews:');
                jira.byStatus['In Review'].forEach(issue => {
                    standup.jira.inReview.items.push(`- ${issue.key}: ${issue.summary}`);
                });
            }   
        }

        // Standup Generator

        let standupText = `# Daily Standup Update - ${standup.date}\n\n`;

        // Git Activity Section
        if (standup.git.yesterday.items.length > 0 || standup.git.today.items.length > 0) {
            standupText += `## Git Activity\n\n`;
            
            // Yesterday's Git Commits
            standupText += `### Yesterday's Git Commits:\n`;
            if (standup.git.yesterday.items.length > 0) {
                standupText += standup.git.yesterday.items.join('\n') + '\n\n';
            } else {
                standupText += 'No Git commits from yesterday.\n\n';
            }

            // Today's Git Commits
            standupText += `### Today's Git Commits:\n`;
            if (standup.git.today.items.length > 0) {
                standupText += standup.git.today.items.join('\n') + '\n\n';
            } else {
                standupText += 'No Git commits for today yet.\n\n';
            }
        }

        // Jira Updates Section
        if (standup.jira.done.items.length > 0 || 
            standup.jira.inProgress.items.length > 0 || 
            standup.jira.toDo.items.length > 0 || 
            standup.jira.inReview.items.length > 0) {
            
            standupText += `## Jira Updates\n\n`;
            
            // Completed Issues
            if (standup.jira.done.items.length > 0) {
                standupText += `### Completed Issues:\n`;
                standupText += standup.jira.done.items.join('\n') + '\n\n';
            }

            // In Progress Issues
            if (standup.jira.inProgress.items.length > 0) {
                standupText += `### In Progress Issues:\n`;
                standupText += standup.jira.inProgress.items.join('\n') + '\n\n';
            }

            // To Do Issues
            if (standup.jira.toDo.items.length > 0) {
                standupText += `### To Do Issues:\n`;
                standupText += standup.jira.toDo.items.join('\n') + '\n\n';
            }

            // In Review Issues
            if (standup.jira.inReview.items.length > 0) {
                standupText += `### In Review Issues:\n`;
                standupText += standup.jira.inReview.items.join('\n') + '\n\n';
            }
        }

        // Blockers or Challenges
        if (standup.blockers.items.length > 0) {
            standupText += `## Blockers/Challenges:\n`;
            standupText += standup.blockers.items.join('\n') + '\n\n';
        }
        
        // Save to file in the data directory
        const fileName = `standup-${standup.date}.md`;
        const dataDir = path.join(process.cwd(), 'data');
        
        // Ensure data directory exists
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
            console.log(`Created data directory at ${dataDir}`);
        }
        
        const filePath = path.join(dataDir, fileName);
        
        try {
            fs.writeFileSync(filePath, standupText);
            console.log(`Standup file saved to ${filePath}`);
        } catch (error) {
            console.error(`Failed to save standup file: ${error.message}`);
            console.error('Error details:', error);
        }
        
        return {
            ...standup,
            text: standupText,
            fileName,
            filePath
        };
    } catch (error) {
        console.error('Error generating StandUp report:', error);
        throw error;
    }
};