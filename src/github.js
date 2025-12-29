import { Octokit } from 'octokit';

const getClient = (token) => new Octokit({ auth: token });

export async function getAllRepoFiles(owner, repo, token, path = '') {
    const octokit = getClient(token);
    let results = [];
    
    try {
        const { data } = await octokit.rest.repos.getContent({ owner, repo, path });
        const items = Array.isArray(data) ? data : [data];

        for (const item of items) {
            // Ignore docs, hidden files, and dependencies
            if (item.path.startsWith('docs') || item.name.startsWith('.') || item.name === 'node_modules') continue;

            if (item.type === 'dir') {
                const subFiles = await getAllRepoFiles(owner, repo, token, item.path);
                results = results.concat(subFiles);
            } else {
                results.push({ path: item.path, name: item.name, download_url: item.download_url });
            }
        }
        return results;
    } catch (error) {
        throw new Error(`GitHub Scan Error: ${error.message}`);
    }
}

export async function getFileContent(url) {
    const response = await fetch(url);
    return await response.text();
}

export async function pushToGithub(owner, repo, token, filePath, content) {
    const octokit = getClient(token);
    const destinationPath = `docs/${filePath}.md`;
    
    try {
        let sha;
        try {
            const { data } = await octokit.rest.repos.getContent({ owner, repo, path: destinationPath });
            sha = data.sha;
        } catch (e) {}

        await octokit.rest.repos.createOrUpdateFileContents({
            owner,
            repo,
            path: destinationPath,
            message: `🤖 AI Product: Documented ${filePath}`,
            content: Buffer.from(content).toString('base64'),
            sha
        });
        return true;
    } catch (error) {
        return false;
    }
}