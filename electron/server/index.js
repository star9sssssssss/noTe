const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { journalsRouter } = require('./routes/journals');
const { notesRouter } = require('./routes/notes');
const { templatesRouter } = require('./routes/templates');
const { uploadRouter } = require('./routes/upload');
const { ensureDataDirs } = require('./utils/files');

function startServer(port) {
  return new Promise((resolve, reject) => {
    const app = express();
    const userDataPath = path.join(__dirname, '..', '..', 'user-data');

    // Ensure data directories exist
    ensureDataDirs(userDataPath);

    // Middleware
    app.use(cors());
    app.use(express.json({ limit: '50mb' }));
    app.use(express.urlencoded({ extended: true, limit: '50mb' }));

    // Attach userDataPath to request
    app.use((req, res, next) => {
      req.userDataPath = userDataPath;
      next();
    });

    // Routes
    app.use('/api/journals', journalsRouter);
    app.use('/api/notes', notesRouter);
    app.use('/api/templates', templatesRouter);
    app.use('/api/upload', uploadRouter);

    // Health check
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', version: '1.0.0' });
    });

    // Serve static assets (uploaded images)
    app.use('/assets', express.static(path.join(userDataPath, 'Assets')));

    const server = app.listen(port, '127.0.0.1', () => {
      resolve(server);
    });

    server.on('error', reject);
  });
}

module.exports = { startServer };
