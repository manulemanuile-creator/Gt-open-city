import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

const distDir = path.resolve(__dirname, 'dist');
const publicDir = path.resolve(__dirname, 'public');

// Serve static assets from dist first (production bundle)
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

// Serve public directory (mini-city.html, downloads, assets)
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

// Direct route for downloadable standalone file
app.get('/downloads/index.html', (req, res) => {
  const file = path.resolve(publicDir, 'downloads/index.html');
  if (fs.existsSync(file)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.sendFile(file);
  }
  const alt = path.resolve(distDir, 'downloads/index.html');
  if (fs.existsSync(alt)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.sendFile(alt);
  }
  res.status(404).send('File not found');
});

// Direct route for mini-city.html
app.get('/mini-city.html', (req, res) => {
  const file = path.resolve(publicDir, 'mini-city.html');
  if (fs.existsSync(file)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.sendFile(file);
  }
  const alt = path.resolve(distDir, 'mini-city.html');
  if (fs.existsSync(alt)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.sendFile(alt);
  }
  res.status(404).send('Mini city not found');
});

// Single Page Application catch-all
app.get('*', (req, res) => {
  const indexHtml = path.resolve(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  const rootIndex = path.resolve(__dirname, 'index.html');
  if (fs.existsSync(rootIndex)) {
    return res.sendFile(rootIndex);
  }
  res.send('Mini Open City server is running. Build with npm run build first.');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on port ${port}`);
});
