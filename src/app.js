import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { getAllRepoFiles, getFileContent, pushToGithub } from './github.js';
import { generateUniversalDoc } from './generator.js';
import { config } from './config.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

app.set('view engine', 'ejs');
app.use(express.json());

app.get('/', (req, res) => res.render('index'));

app.post('/run-agent', async (req, res) => {
    const { owner, repo, token } = req.body;
    if (!owner || !repo || !token) return res.status(400).json({ error: "Missing inputs" });

    try {
        io.emit('log', `Connected! Scanning ${owner}/${repo}...`);
        const allFiles = await getAllRepoFiles(owner, repo, token, '');
        const total = allFiles.length;

        for (let i = 0; i < total; i++) {
            const file = allFiles[i];
            const percent = Math.round(((i + 1) / total) * 100);

            io.emit('log', `Processing: ${file.path}`);
            io.emit('progress', { percent, message: `Analyzing ${file.name}...` });

            const content = await getFileContent(file.download_url);
            const documentation = await generateUniversalDoc(file.path, content);
            await pushToGithub(owner, repo, token, file.path, documentation);

            await new Promise(res => setTimeout(res, 1000)); 
        }

        io.emit('log', '🏆 Documentation Finished!');
        io.emit('progress', { percent: 100, message: 'Finished!' });
        res.json({ success: true });
    } catch (err) {
        io.emit('log', `❌ Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

httpServer.listen(config.port, () => console.log(`🚀 Product live at http://localhost:${config.port}`));