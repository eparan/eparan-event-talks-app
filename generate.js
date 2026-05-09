const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'talks.json');
const templatePath = path.join(__dirname, '..', 'src', 'template.html');
const cssPath = path.join(__dirname, '..', 'src', 'style.css');
const jsPath = path.join(__dirname, '..', 'src', 'script.js');
const outputPath = path.join(__dirname, '..', 'dist', 'index.html');

async function generateSite() {
    try {
        // 1. Read all necessary files
        const talksData = JSON.parse(await fs.promises.readFile(dataPath, 'utf8'));
        let htmlTemplate = await fs.promises.readFile(templatePath, 'utf8');
        const cssContent = await fs.promises.readFile(cssPath, 'utf8');
        const jsContent = await fs.promises.readFile(jsPath, 'utf8');

        // 2. Inject CSS
        htmlTemplate = htmlTemplate.replace(
            '<style id="injected-css"></style>',
            `<style>${cssContent}</style>`
        );

        // 3. Inject JavaScript with talk data
        const injectedTalkDataScript = `<script id="injected-talk-data">window.talkData = ${JSON.stringify(talksData)};</script>`;
        htmlTemplate = htmlTemplate.replace(
            '<script id="injected-talk-data"></script>',
            injectedTalkDataScript
        );
        htmlTemplate = htmlTemplate.replace(
            '<script id="injected-javascript"></script>',
            `<script>${jsContent}</script>`
        );

        // 4. Ensure the dist directory exists
        const distDir = path.dirname(outputPath);
        if (!fs.existsSync(distDir)) {
            await fs.promises.mkdir(distDir, { recursive: true });
        }

        // 5. Write the final HTML to the dist directory
        await fs.promises.writeFile(outputPath, htmlTemplate, 'utf8');

        console.log(`Successfully generated ${outputPath}`);
    } catch (error) {
        console.error('Error generating site:', error);
        process.exit(1);
    }
}

generateSite();
