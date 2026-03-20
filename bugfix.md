# Bug Fix 记录

本文档记录 cd4 贪吃蛇游戏项目中发现的问题及修复建议。

---

## Bug 列表

### BUG-001：方向键导致页面滚动

**文件**：`game.js` - `handleKeyPress()` 方法（第78-96行）
**严重程度**：中
**描述**：按下 ArrowUp / ArrowDown / ArrowLeft / ArrowRight 方向键时，浏览器默认行为会导致页面滚动，严重影响游戏体验。
**修复建议**：在 `handleKeyPress` 中调用 `e.preventDefault()` 阻止默认行为。

```js
// 修复前
handleKeyPress(e) {
    if (!this.gameRunning) return;
    const key = e.key;
    switch(key) { ... }
}

// 修复后
handleKeyPress(e) {
    if (!this.gameRunning) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    const key = e.key;
    switch(key) { ... }
}
```

---

### BUG-002：最高分比较逻辑错误（字符串 vs 数字）

**文件**：`game.js` - 构造函数（第31行）
**严重程度**：高
**描述**：`localStorage.getItem('highScore')` 返回字符串，与数字 `this.score` 比较时会触发字符串比较（如 `"9" > "10"` 为 `true`），导致最高分记录错误。
**修复建议**：读取时使用 `parseInt` 或 `Number` 转换。

```js
// 修复前
this.highScore = localStorage.getItem('highScore') || 0;

// 修复后
this.highScore = parseInt(localStorage.getItem('highScore'), 10) || 0;
```

---

### BUG-003：游戏结束模态框重复叠加

**文件**：`game.js` - `gameOver()` 方法（第378-408行）
**严重程度**：低
**描述**：每次调用 `gameOver()` 都会向 `document.body` 追加一个新的模态框 DOM 节点，若因异常多次触发游戏结束，将出现多个模态框叠加的情况。
**修复建议**：创建前检查是否已有模态框，或复用同一元素。

```js
// 修复建议：先移除已有模态框
const existing = document.querySelector('.game-over-modal');
if (existing) existing.remove();
const gameOverDiv = document.createElement('div');
// ...
```

---

### BUG-004：服务器使用同步文件读取阻塞事件循环

**文件**：`server.js` - 第56行
**严重程度**：高
**描述**：`fs.readFileSync()` 是同步阻塞操作，在 Node.js 单线程模型下，读取大文件时会阻塞整个事件循环，导致所有并发请求排队等待，降低服务器吞吐量。
**修复建议**：改用 `fs.promises.readFile()` 或 `fs.readFile()` 异步版本。

```js
// 修复前
const content = fs.readFileSync(normalizedPath);
res.writeHead(200, { 'Content-Type': contentType });
res.end(content, 'utf-8');

// 修复后
fs.readFile(normalizedPath, (err, content) => {
    if (err) {
        if (err.code === 'ENOENT') {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 Not Found</h1>', 'utf-8');
        } else {
            res.writeHead(500);
            res.end('Internal Server Error');
        }
        return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
});
```

---

### BUG-005：500 错误暴露服务器内部信息

**文件**：`server.js` - 第67行
**严重程度**：中（安全问题）
**描述**：当发生非 404 错误时，服务器直接将 `error.message` 返回给客户端，可能暴露服务器文件系统路径、模块信息等敏感内容，存在信息泄露安全风险。
**修复建议**：对外只返回通用错误信息，内部详细错误仅记录日志。

```js
// 修复前
res.end('Server Error: ' + error.message);

// 修复后
log(`Internal error: ${error.message}`);
res.end('Internal Server Error');
```

---

### BUG-006：调试日志在生产环境泄露路径信息

**文件**：`server.js` - 第42行
**严重程度**：低（安全问题）
**描述**：每次请求都会将完整的 `safePath`、`normalizedPath`、`baseDir` 等服务器文件系统路径输出到日志，在生产环境部署时若日志可被外部访问，会暴露服务器目录结构。
**修复建议**：移除或降级此调试日志，仅在开发模式下输出。

---

### BUG-007：缺少移动端触摸支持

**文件**：`game.js` - `bindEvents()` 方法（第62-76行）
**严重程度**：中
**描述**：游戏仅支持键盘和鼠标操作，没有绑定 `touchstart` / `touchmove` 事件，移动端用户无法正常游玩。
**修复建议**：添加触摸滑动事件支持，根据滑动方向改变蛇的移动方向。

---

### BUG-008：setInterval 游戏循环在页面不可见时继续运行

**文件**：`game.js` - `startGame()` 方法（第155-164行）
**严重程度**：低
**描述**：使用 `setInterval` 实现游戏循环，即使浏览器标签页切换到后台（页面不可见），循环仍然持续运行，浪费 CPU 资源，且可能导致切回时状态跳跃。
**修复建议**：监听 `visibilitychange` 事件，页面不可见时自动暂停，可见时恢复。

---

## 优先修复顺序

| 优先级 | Bug ID   | 描述                     |
|--------|----------|--------------------------|
| P0     | BUG-002  | 最高分比较逻辑错误        |
| P0     | BUG-004  | 同步文件读取阻塞事件循环  |
| P1     | BUG-001  | 方向键导致页面滚动        |
| P1     | BUG-005  | 500 错误暴露服务器信息    |
| P2     | BUG-003  | 游戏结束模态框重复叠加    |
| P2     | BUG-006  | 调试日志泄露路径信息      |
| P3     | BUG-007  | 缺少移动端触摸支持        |
| P3     | BUG-008  | 后台标签页资源浪费        |

---

*创建日期：2026-03-21*
*分支：bugfix*
