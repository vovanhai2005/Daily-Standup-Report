import simpleGit from 'simple-git';
import path from 'path';
import fs from 'fs';
import moment from 'moment';
import { exec } from 'child_process';

export const generateGitUpdate = async (option = {}) => {
    try {
        const repoPath = option.repoPath || path.resolve('.');
        const days = option.days || 1;

        const git = simpleGit(repoPath);

        const isRepo = await git.checkIsRepo();
        if (!isRepo) {
            throw new Error('The specified path is not a Git repository.');
        }

        const since = moment().subtract(days, 'days').startOf('day').format('YYYY-MM-DD');
        const until = moment().format('YYYY-MM-DD');

        let author = null;
        try {
            const userConfig = await git.listConfig();
            
            console.log('Current Git user:', userConfig.all['user.email'] || 'Unknown');
        } catch (error) {
            console.warn('Could not retrieve Git user email from config.');
        }

        
        console.log(`Fetching git logs from ${since} to ${until}`);
        
        
        const logOptions = [
            '--name-status',
            '--date=local', 
            `--pretty=format:%h|%s|%an|%ae|%ad`
        ];

        if (since) {
            logOptions.push(`--since=${since} 00:00:00`);
        }

        if (until) {
            logOptions.push(`--until=${until} 23:59:59`);
        }

        if (author) {
            logOptions.push(`--author=${author}`);
        }
        
        console.log('Git log options:', logOptions.join(' '));
        
        
        const gitCommand = `git log --since="${since} 00:00:00" --until="${until} 23:59:59" --date=local --pretty=format:"%h|%s|%an|%ae|%ad"`;
        console.log(`Executing direct git command: ${gitCommand}`);
        
        const execPromise = (cmd, options) => {
            return new Promise((resolve, reject) => {
                exec(cmd, options, (error, stdout, stderr) => {
                    if (error) {
                        console.error(`Error executing command: ${error}`);
                        return reject(error);
                    }
                    if (stderr) {
                        console.warn(`Command stderr: ${stderr}`);
                    }
                    resolve(stdout.trim());
                });
            });
        };
        
        
        const directOutput = await execPromise(gitCommand, { cwd: repoPath });
        const directCommits = directOutput.split('\n').filter(line => line.trim() !== '');
        console.log(`Direct git command found ${directCommits.length} commits`);
        
        
        const commits = directCommits.map(line => {
            try {
                const [hash, message, authorName, authorEmail, ...dateParts] = line.split('|');
                const dateStr = dateParts.join('|'); 
                
                
                const parsedDate = moment(dateStr, [
                    "ddd MMM D HH:mm:ss YYYY",    
                    "ddd MMM DD HH:mm:ss YYYY",   
                ]);
                
                if (!parsedDate.isValid()) {
                    console.warn(`Warning: Could not parse date: "${dateStr}". Using current date instead.`);
                    return {
                        hash: hash || 'unknown',
                        message: message || 'No commit message',
                        author: authorName || 'Unknown',
                        email: authorEmail || '',
                        date: moment().format('YYYY-MM-DD HH:mm:ss'),
                        files: []
                    };
                }
                
                return {
                    hash: hash || 'unknown',
                    message: message || 'No commit message',
                    author: authorName || 'Unknown Author',
                    email: authorEmail || '',
                    date: parsedDate.format('YYYY-MM-DD HH:mm:ss'),
                    files: [] 
                };
            } catch (error) {
                console.warn(`Error processing commit line: "${line}"`, error);
                return {
                    hash: 'parse-error',
                    message: 'Failed to parse commit',
                    author: 'Unknown',
                    email: '',
                    date: moment().format('YYYY-MM-DD HH:mm:ss'),
                    files: []
                };
            }
        });
        
        

        const commitsByDate = {};
        console.log(`Processing ${commits.length} commits...`);
        
        commits.forEach(commit => {
            const date = commit.date.split(' ')[0];
            if (!commitsByDate[date]) {
                commitsByDate[date] = [];
            }
            commitsByDate[date].push(commit);
            console.log(`Commit: ${commit.hash} | ${commit.message} | Date: ${commit.date} | Parsed Date: ${date}`);
        });
        
        console.log(`Commits organized by date:`, Object.keys(commitsByDate));

        return {
            type: 'git',
            period: { since, until },
            summary: {
                totalCommits: commits.length,
                dates: Object.keys(commitsByDate).length,
                filesChanged: [...new Set(commits.flatMap(commit => commit.files.map(file => file.path)))].length
            },
            commits,
            commitsByDate
        };
        
    } catch (error) {
        console.error('Error generating Git update:', error);
        throw error;
    }
};