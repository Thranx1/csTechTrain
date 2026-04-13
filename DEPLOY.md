# CS2 战术沙盘 - 部署指南

## 🌐 方案一：免费在线托管（推荐给异地朋友）

### 1️⃣ Vercel 部署（最简单）

#### 步骤：
1. 注册 [Vercel](https://vercel.com) 账号（支持 GitHub 登录）
2. 点击 "New Project"
3. 导入你的项目仓库（或上传文件夹）
4. Vercel 自动检测 Vite 项目
5. 点击 "Deploy"

**构建命令：** `npm run build`
**输出目录：** `dist`

#### 部署后获得网址示例：
```
https://csboard-tactical.vercel.app
```

---

### 2️⃣ Netlify 部署

#### 步骤：
1. 注册 [Netlify](https://netlify.com) 账号
2. 拖拽 `dist` 文件夹到 Netlify Dashboard
3. 或连接 GitHub 仓库自动部署

**构建命令：** `npm run build`  
**发布目录：** `dist`

---

### 3️⃣ GitHub Pages（完全免费）

#### 步骤：

1. **安装 gh-pages：**
```bash
npm install --save-dev gh-pages
```

2. **修改 package.json：**
```json
{
  "scripts": {
    "deploy": "vite build && gh-pages -d dist"
  }
}
```

3. **更新 vite.config.js：**
```javascript
base: '/your-repo-name/'
```

4. **部署：**
```bash
npm run deploy
```

5. 访问：`https://your-username.github.io/your-repo-name/`

---

## 💻 方案二：打包成 EXE 文件

### 使用 Electron 打包

#### 1. 安装依赖：
```bash
npm install --save-dev electron electron-builder
npm install --save-dev concurrently wait-on
```

#### 2. 创建 main.js（Electron 主进程）：
```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // 开发模式加载 localhost
  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173');
  } else {
    // 生产模式加载打包后的文件
    win.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }
}

app.whenReady().then(createWindow);
```

#### 3. 添加到 package.json：
```json
{
  "main": "main.js",
  "scripts": {
    "electron:dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "electron:build": "vite build && electron-builder"
  },
  "build": {
    "appId": "com.csboard.tactical",
    "productName": "CS2 Tactical Board",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "map/**/*"
    ],
    "win": {
      "target": "nsis",
      "icon": "icon.ico"
    }
  }
}
```

#### 4. 构建 EXE：
```bash
npm run electron:build
```

输出文件在：`release/` 文件夹

---

## 📱 方案三：本地快速分享（临时）

### 使用 Python 一键启动 HTTP 服务器

1. **构建静态文件：**
```bash
npm run build
```

2. **启动服务器：**
```bash
cd dist
python -m http.server 8080
```

3. **获取本机 IP：**
```bash
ipconfig
# 找到 IPv4 地址，如 192.168.1.100
```

4. **分享地址：**
```
http://192.168.1.100:8080
```

> ⚠️ 仅限同一局域网内的设备访问

---

## 🚀 快速部署脚本（一键操作）

### Windows 批处理脚本：deploy.bat

```batch
@echo off
echo ========================================
echo   CS2 战术沙盘 - 快速部署工具
echo ========================================
echo.

echo [1/3] 构建静态文件...
call npm run build
if errorlevel 1 (
    echo 构建失败！
    pause
    exit /b 1
)
echo ✓ 构建完成
echo.

echo [2/3] 启动本地预览服务器...
echo.
echo ========================================
echo   预览地址: http://localhost:8080
echo   局域网地址: 请查看下方 IP 地址
echo ========================================
echo.
cd dist
python -m http.server 8080
```

### 使用方法：
1. 双击运行 `deploy.bat`
2. 等待构建完成
3. 在浏览器打开显示的地址
4. 将局域网地址分享给朋友

---

## 📋 部署检查清单

- [ ] 地图图片已复制到 `client/public/map/` 目录
- [ ] `vite.config.js` 配置正确
- [ ] 运行 `npm run build` 无错误
- [ ] `dist/index.html` 可以直接双击打开
- [ ] 所有地图图片正常显示
- [ ] 移动端布局正常工作

---

## 🔧 常见问题解决

### Q1: 地图图片不显示？
**解决方案：**
确保 `client/public/map/` 目录包含所有 PNG 文件

### Q2: 静态部署后 Socket.IO 不工作？
**原因：** 静态网站无法使用 WebSocket
**解决方案：** 
- 单机模式可正常使用所有绘图功能
- 多人协作需要 Node.js 服务器

### Q3: EXE 文件太大？
**优化方案：**
- 使用 `electron-builder` 的压缩选项
- 排除不必要的依赖

---

## 💡 推荐方案对比

| 方案 | 适用场景 | 难度 | 成本 |
|------|----------|------|------|
| **Vercel** | 异地朋友长期使用 | ⭐ 简单 | 免费 |
| **Netlify** | 快速演示分享 | ⭐ 简单 | 免费 |
| **GitHub Pages** | 开源项目展示 | ⭐⭐ 中等 | 免费 |
| **EXE 打包** | 离线使用/分发 | ⭐⭐⭐ 较难 | 免费 |
| **局域网** | 临时演示 | ⭐ 简单 | 免费 |

---

## ✅ 最佳实践建议

**对于异地朋友：**
→ 推荐 **Vercel** 或 **Netlify**（永久免费网址）

**对于离线使用：**
→ 推荐 **EXE 打包**（无需网络）

**对于临时演示：**
→ 推荐 **Python HTTP 服务器**（最快）

---

## 📞 技术支持

如遇问题请检查：
1. Node.js 版本 >= 16
2. npm 包是否完整安装
3. 防火墙是否阻止端口
4. 浏览器控制台是否有错误信息

---

**祝部署顺利！🎉**
