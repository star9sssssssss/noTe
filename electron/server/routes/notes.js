const express = require('express');
const path = require('path');
const fs = require('fs');
const { listFiles, readFile, writeFile, deleteFile, sanitizeFilename } = require('../utils/files');
const router = express.Router();

const TYPE_DIR = 'Notes';

function getDir(userDataPath) {
  return path.join(userDataPath, TYPE_DIR);
}

// List all notes
router.get('/', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const files = listFiles(dir);
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: '获取笔记列表失败：' + err.message });
  }
});

// Get a single note
router.get('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const filePath = path.join(dir, `${req.params.name}.md`);
    const data = readFile(filePath);
    if (!data) {
      return res.status(404).json({ error: '笔记不存在' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: '读取笔记失败：' + err.message });
  }
});

// Create a new note
router.post('/', (req, res) => {
  try {
    const name = req.body.name || '未命名';
    const safeName = sanitizeFilename(name);
    const dir = getDir(req.userDataPath);
    const filePath = path.join(dir, `${safeName}.md`);

    if (fs.existsSync(filePath)) {
      return res.status(409).json({ error: '笔记已存在' });
    }

    let content = '';
    if (req.body.template) {
      content = req.body.template;
    } else {
      content = `---
title: ${name}
tags: []
created: ${new Date().toISOString()}
---

# ${name}

`;
    }

    writeFile(filePath, content);
    const data = readFile(filePath);
    res.status(201).json({ name: safeName, ...data });
  } catch (err) {
    res.status(500).json({ error: '创建笔记失败：' + err.message });
  }
});

// Update a note
router.put('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const safeName = sanitizeFilename(req.params.name || req.body.name);
    const filePath = path.join(dir, `${safeName}.md`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '笔记不存在' });
    }

    writeFile(filePath, req.body.content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: '保存笔记失败：' + err.message });
  }
});

// Delete a note
router.delete('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const safeName = sanitizeFilename(req.params.name);
    const filePath = path.join(dir, `${safeName}.md`);

    deleteFile(filePath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: '删除笔记失败：' + err.message });
  }
});

module.exports = { notesRouter: router };
