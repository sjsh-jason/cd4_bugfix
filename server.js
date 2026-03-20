const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8099;

// 简单的日志记录函数
function log(message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${message}`);
}

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  log(`Request: ${req.method} ${req.url}`);

  // 处理根路径
  let urlPath = req.url === '/' ? '/index.html' : req.url;

  // 移除前导斜杠，确保path.join正常工作
  if (urlPath.startsWith('/')) {
    urlPath = urlPath.substring(1);
  }

  // 构建安全的文件路径
  const safePath = path.join(__dirname, urlPath);

  // 防止目录遍历攻击 - 检查规范化后的路径是否仍在当前目录内
  const normalizedPath = path.normalize(safePath);
  const baseDir = path.normalize(__dirname);
  log(`Debug: req.url=${req.url}, urlPath=${urlPath}, safePath=${safePath}, normalizedPath=${normalizedPath}, baseDir=${baseDir}`);
  if (!normalizedPath.startsWith(baseDir)) {
    log(`Security violation: Path traversal attempt - ${req.url}`);
    res.writeHead(403, { 'Content-Type': 'text/html' });
    res.end('<h1>403 Forbidden</h1>', 'utf-8');
    return;
  }

  // 检查文件扩展名
  const extname = String(path.extname(normalizedPath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  // 使用try-catch处理文件读取错误
  try {
    const content = fs.readFileSync(normalizedPath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content, 'utf-8');
    log(`File served: ${normalizedPath}`);
  } catch (error) {
    log(`Error serving file: ${error.message} (path: ${normalizedPath})`);
    if (error.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>404 Not Found</h1>', 'utf-8');
    } else {
      res.writeHead(500);
      res.end('Server Error: ' + error.message);
    }
  }
});

server.listen(PORT, () => {
  log(`Server running at http://localhost:${PORT}/`);
});
