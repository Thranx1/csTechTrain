# CS2 战术沙盘 - 环境配置指南

## 📋 环境检查结果

### ✅ 已安装组件
- **Node.js**: 已安装 (通过 node_modules 确认)
- **项目依赖**: 已完成安装 (node_modules 目录存在，包含 50+ 包)
- **配置文件**: 完整 (package.json, vite.config.js, package-lock.json)

### 📦 已安装的核心依赖
```
✅ express@^4.18.2          (Web 框架)
✅ socket.io@^4.7.2         (实时通信)
✅ cors@^2.8.5              (跨域支持)
✅ uuid@^9.0.1              (唯一 ID 生成)
✅ nodemon@^3.0.2           (开发服务器热重载)
✅ concurrently@^8.2.2      (多进程管理)
✅ vite@^5.0.0             (前端构建工具)
```

## 🚀 启动方式（推荐）

### 方式一：使用批处理脚本（最简单）⭐
双击运行 `start.bat` 文件即可自动启动所有服务

### 方式二：手动启动（分步执行）

#### 步骤 1: 打开命令提示符 (CMD)
- 按 `Win + R`，输入 `cmd`，回车
- 或在文件夹地址栏输入 `cmd` 回车

#### 步骤 2: 进入项目目录
```bash
cd C:\Users\Thranx\Desktop\3\csBoard
```

#### 步骤 3: 启动开发服务器
```bash
npm run dev:all
```

### 方式三：分别启动（高级用户）

**终端 1 - 启动后端服务:**
```bash
npm run dev
```
访问: http://localhost:3000

**终端 2 - 启动前端服务:**
```bash
npm run client
```
访问: http://localhost:5173

## 🔧 如果遇到问题

### 问题 1: "无法加载文件 npm.ps1"
**原因**: PowerShell 执行策略限制

**解决方案:**
```powershell
# 以管理员身份运行 PowerShell，执行：
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

或直接使用 **CMD** 而不是 PowerShell

### 问题 2: "找不到 node 命令"
**原因**: Node.js 未安装或未添加到 PATH

**解决方案:**
1. 访问 https://nodejs.org/
2. 下载 LTS 版本 (推荐 v20.x 或更高)
3. 安装时勾选 "Add to PATH"
4. 重启终端

### 问题 3: "依赖缺失"
**解决方案:**
```bash
# 重新安装依赖
npm install
```

### 问题 4: 端口被占用
```bash
# 查看 3000 端口占用
netstat -ano | findstr :3000

# 查看 5173 端口占用
netstat -ano | findstr :5173

# 结束进程（替换 PID）
taskkill /PID <进程ID> /F
```

## 🌐 访问地址

启动成功后，在浏览器打开：

| 服务 | 地址 | 说明 |
|------|------|------|
| **前端界面** | http://localhost:5173 | 主要访问地址 |
| **后端 API** | http://localhost:3000 | Socket.IO 服务 |
| **Socket.IO** | ws://localhost:3000/socket.io | WebSocket 连接 |

## 📱 浏览器兼容性

推荐浏览器：
- ✅ Chrome/Edge 90+ (最佳体验)
- ✅ Firefox 88+
- ✅ Safari 14+

## ⚡ 快速验证清单

启动后检查以下内容：

1. **终端输出正常**
   ```
   [0] [nodemon] starting `node server/index.js`
   服务器运行在端口 3000
   
   [1] vite v5.x.x  dev server running at:
   → Local:   http://localhost:5173/
   ```

2. **浏览器能访问**
   - 打开 http://localhost:5173
   - 看到"CS2 战术沙盘"界面

3. **控制台无报错**
   - 按 F12 打开开发者工具
   - Console 标签页无红色错误

## 🎯 下一步

环境搭建完成后：
1. 访问 http://localhost:5173 查看优化后的界面
2. 点击"创建房间"测试功能
3. 选择地图和工具开始使用

---

**需要帮助？** 检查以下文件获取更多信息：
- `start.bat` - Windows 批处理启动脚本
- `start.ps1` - PowerShell 启动脚本
- `DEVELOPMENT.md` - 开发文档
