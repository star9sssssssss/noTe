const express = require('express');
const path = require('path');
const fs = require('fs');
const { listFiles, readFile, writeFile, deleteFile, sanitizeFilename } = require('../utils/files');
const router = express.Router();

function getDir(userDataPath) {
  return path.join(userDataPath, 'Templates');
}

// List all templates
router.get('/', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const files = listFiles(dir);
    const templates = files.map((f) => ({
      id: f.name,
      name: f.frontMatter.name || f.name,
      fileName: f.fileName,
      path: f.path,
      modified: f.modified,
    }));
    res.json(templates);
  } catch (err) {
    res.status(500).json({ error: '获取模板列表失败：' + err.message });
  }
});

// Get template content
router.get('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const rawName = req.params.name;
    // Handle both with and without .md extension
    const fileName = rawName.endsWith('.md') ? rawName : `${rawName}.md`;
    const filePath = path.join(dir, fileName);
    const data = readFile(filePath);
    if (!data) {
      return res.status(404).json({ error: '模板不存在' });
    }
    res.json({ content: data.raw, frontMatter: data.frontMatter });
  } catch (err) {
    res.status(500).json({ error: '获取模板失败：' + err.message });
  }
});

// Create a new template
router.post('/', (req, res) => {
  try {
    const { name, content } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: '模板名称不能为空' });
    }
    const safeName = sanitizeFilename(name);
    const dir = getDir(req.userDataPath);
    const filePath = path.join(dir, `${safeName}.md`);

    if (fs.existsSync(filePath)) {
      return res.status(409).json({ error: '模板已存在' });
    }

    const tmplContent = content || `---
type: template
name: ${name}
---

# ${name}

`;
    writeFile(filePath, tmplContent);
    const data = readFile(filePath);
    res.status(201).json({ id: safeName, name: data.frontMatter.name || safeName, content: data.raw });
  } catch (err) {
    res.status(500).json({ error: '创建模板失败：' + err.message });
  }
});

// Update a template
router.put('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const safeName = sanitizeFilename(req.params.name);
    const filePath = path.join(dir, `${safeName}.md`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '模板不存在' });
    }

    writeFile(filePath, req.body.content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: '更新模板失败：' + err.message });
  }
});

// Delete a template
router.delete('/:name', (req, res) => {
  try {
    const dir = getDir(req.userDataPath);
    const safeName = sanitizeFilename(req.params.name);
    const filePath = path.join(dir, `${safeName}.md`);

    deleteFile(filePath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: '删除模板失败：' + err.message });
  }
});

module.exports = { templatesRouter: router };
