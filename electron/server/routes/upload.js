const express = require('express');
const { saveImage } = require('../utils/files');
const router = express.Router();

router.post('/', (req, res) => {
  try {
    const { data, filename } = req.body;

    if (!data) {
      return res.status(400).json({ error: '未提供图片数据' });
    }

    const matches = data.match(/^data:image\/([\w+]+);base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ error: '图片数据格式无效' });
    }

    const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    const originalName = filename || `screenshot.${ext}`;

    const result = saveImage(req.userDataPath, originalName, buffer);

    res.json({
      success: true,
      fileName: result.fileName,
      relativePath: result.relativePath,
      url: `http://localhost:3456/${result.relativePath}`,
    });
  } catch (err) {
    res.status(500).json({ error: '上传图片失败：' + err.message });
  }
});

module.exports = { uploadRouter: router };
