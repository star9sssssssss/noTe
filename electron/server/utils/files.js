const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

let electronShell = null;
try {
  electronShell = require('electron').shell;
} catch (e) {
  // Not running in Electron
}

function ensureDataDirs(basePath) {
  const dirs = ['Journals', 'Notes', 'Templates', 'Assets'];
  dirs.forEach((dir) => {
    const fullPath = path.join(basePath, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });

  // Create default templates if they don't exist
  const templatesDir = path.join(basePath, 'Templates');
  const defaultTemplates = {
    'work-review.md': `---
type: template
name: 工作复盘
---

# 工作复盘

## 今日完成
-

## 遇到的问题
-

## 明日计划
-

## 思考与总结
`,
    'daily-essay.md': `---
type: template
name: 每日随笔
---

# 每日随笔

## 今日心情


## 所见所闻


## 随感
`,
    'meeting-notes.md': `---
type: template
name: 会议记录
---

# 会议记录

## 会议信息
- **日期**：{{date}}
- **参会人**：
- **主题**：

## 讨论内容

## 决议事项
-

## 待办事项
-
`,
  };

  Object.entries(defaultTemplates).forEach(([filename, content]) => {
    const filePath = path.join(templatesDir, filename);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, content, 'utf-8');
    }
  });
}

function listFiles(dirPath, extension = '.md') {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const files = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((dirent) => dirent.isFile() && dirent.name.endsWith(extension))
    .map((dirent) => {
      const fullPath = path.join(dirPath, dirent.name);
      const stats = fs.statSync(fullPath);
      let frontMatter = {};
      try {
        const raw = fs.readFileSync(fullPath, 'utf-8');
        const parsed = matter(raw);
        frontMatter = parsed.data;
      } catch (e) {
        // ignore parse errors
      }
      return {
        name: dirent.name.replace(/\.md$/, ''),
        fileName: dirent.name,
        path: fullPath,
        created: stats.birthtime.toISOString(),
        modified: stats.mtime.toISOString(),
        size: stats.size,
        frontMatter,
      };
    })
    .sort((a, b) => new Date(b.modified) - new Date(a.modified));

  return files;
}

function readFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = matter(raw);
  return {
    content: parsed.content,
    frontMatter: parsed.data,
    raw,
  };
}

function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content, 'utf-8');
}

async function deleteFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('文件不存在');
  }
  if (electronShell) {
    await electronShell.trashItem(filePath);
    if (fs.existsSync(filePath)) {
      const trashDir = path.join(path.dirname(filePath), '..', '.trash');
      if (!fs.existsSync(trashDir)) {
        fs.mkdirSync(trashDir, { recursive: true });
      }
      const trashName = `${Date.now()}_${path.basename(filePath)}`;
      fs.renameSync(filePath, path.join(trashDir, trashName));
    }
  } else {
    const trashDir = path.join(path.dirname(filePath), '..', '.trash');
    if (!fs.existsSync(trashDir)) {
      fs.mkdirSync(trashDir, { recursive: true });
    }
    const trashName = `${Date.now()}_${path.basename(filePath)}`;
    fs.renameSync(filePath, path.join(trashDir, trashName));
  }
}

function saveImage(basePath, filename, buffer) {
  const assetsDir = path.join(basePath, 'Assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }
  const timestamp = Date.now();
  const ext = path.extname(filename) || '.png';
  const safeName = `img_${timestamp}${ext}`;
  const fullPath = path.join(assetsDir, safeName);
  fs.writeFileSync(fullPath, buffer);
  return {
    fileName: safeName,
    relativePath: `Assets/${safeName}`,
    fullPath,
  };
}

function sanitizeFilename(name) {
  return name
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, '-')
    .trim()
    .substring(0, 200);
}

module.exports = {
  ensureDataDirs,
  listFiles,
  readFile,
  writeFile,
  deleteFile,
  saveImage,
  sanitizeFilename,
};
