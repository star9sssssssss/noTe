const express = require('express');
const path = require('path');
const fs = require('fs');
const { listFiles, readFile, writeFile, deleteFile, sanitizeFilename } = require('../utils/files');
const router = express.Router();

const TYPE_DIR = 'Journals';

function getDir(userDataPath) {
  return path.join(userDataPath, TYPE_DIR);
}

// List all journals
router.get('/', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const files = listFiles(dir);
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: '获取日志列表失败：' + err.message });
  }
});

// Get a single journal
router.get('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const filePath = path.join(dir, `${req.params.name}.md`);
    const data = readFile(filePath);
    if (!data) {
      return res.status(404).json({ error: '日志不存在' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: '读取日志失败：' + err.message });
  }
});

// Create a new journal
router.post('/', (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const name = req.body.name || today;
    const safeName = sanitizeFilename(name);
    const dir = getDir(req.userDataPath);
    const filePath = path.join(dir, `${safeName}.md`);

    if (fs.existsSync(filePath)) {
      return res.status(409).json({ error: '日志已存在' });
    }

    let content = '';
    if (req.body.template) {
      content = req.body.template;
    } else {
      const dateStr = new Date().toISOString().split('T')[0];
      content = `---
date: ${dateStr}
tags: []
---

# ${name}

`;
    }

    writeFile(filePath, content);
    const data = readFile(filePath);
    res.status(201).json({ name: safeName, ...data });
  } catch (err) {
    res.status(500).json({ error: '创建日志失败：' + err.message });
  }
});

// Update a journal
router.put('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const safeName = sanitizeFilename(req.params.name || req.body.name);
    const filePath = path.join(dir, `${safeName}.md`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '日志不存在' });
    }

    writeFile(filePath, req.body.content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: '保存日志失败：' + err.message });
  }
});

// Delete a journal
router.delete('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const safeName = sanitizeFilename(req.params.name);
    const filePath = path.join(dir, `${safeName}.md`);

    deleteFile(filePath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: '删除日志失败：' + err.message });
  }
});

module.exports = { journalsRouter: router };
