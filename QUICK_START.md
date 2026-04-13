# CS2 战术沙盘协同系统 - 快速启动指南

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0
- 现代浏览器 (Chrome, Edge, Firefox, Safari)

### 安装步骤

1. **克隆或下载项目**
   ```bash
   cd csBoard
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   npm run dev:all
   ```

4. **访问应用**
   - 打开浏览器访问: http://localhost:5173/ (或显示的端口)
   - 服务器运行在: http://localhost:3000

## 🗺️ 地图系统

### 地图功能
系统已接入 7 张 CS2 地图配置（1024x1024 像素）：
- de_dust2
- de_mirage
- de_inferno
- de_nuke
- de_vertigo
- de_ancient
- de_overpass

### 地图显示
- 专业的网格背景地图
- 地图名称和尺寸标识
- 标准点位标记（A大、B区、中路等）
- 深色主题设计

### 添加真实地图图片（可选）
如需添加真实地图图片：
1. 准备地图 PNG 图片（建议 1024x1024 像素）
2. 重命名为 `dust2.png`、`mirage.png` 等
3. 放入 `client/public/maps/` 目录
4. 修改 `MapManager.js` 中的加载逻辑

## 📖 使用说明

### 基本操作

#### 1. 创建/加入房间
- 点击"创建房间"按钮创建新房间
- 或点击"加入房间"并输入房间 ID 加入现有房间

#### 2. 选择地图
- 在左侧边栏选择地图 (Dust2, Mirage, Inferno 等)

#### 3. 使用工具
- **选择/移动**: 选择并移动已有元素
- **画笔**: 绘制自由路径
- **箭头**: 绘制箭头指向
- **圈选**: 绘制圆形区域
- **文字**: 添加文字标注

#### 4. 添加战术元素
- 点击左侧按钮添加 CT/T 队员位置
- 添加烟雾、闪光、燃烧瓶等道具

#### 5. Timing 系统
- 使用滑块调整时间轴
- 播放/暂停/快进/快退动画

#### 6. 聊天交流
- 在底部聊天面板发送消息
- 查看在线参与者列表

### 快捷键

- `Ctrl + Z`: 撤销
- `Ctrl + Y`: 重做
- `Ctrl + C`: 复制元素
- `Ctrl + V`: 粘贴元素
- `Delete`: 删除选中元素
- `鼠标滚轮`: 缩放地图

## 🛠️ 开发者指南

### 项目结构

```
csBoard/
├── server/              # 后端代码
│   └── index.js        # 服务器入口
├── client/             # 前端代码
│   ├── index.html      # HTML 模板
│   ├── styles/         # CSS 样式
│   │   └── main.css
│   └── src/            # JavaScript 源码
│       ├── canvas/     # Canvas 渲染模块
│       │   ├── MapManager.js
│       │   └── CanvasManager.js
│       ├── socket/     # Socket 通信模块
│       │   └── SocketManager.js
│       ├── timing/     # Timing 系统模块
│       │   └── TimingManager.js
│       ├── trajectory/ # 轨迹模拟模块
│       │   └── TrajectoryManager.js
│       └── main.js     # 主应用逻辑
├── package.json        # 项目配置
├── vite.config.js      # Vite 配置
└── DEVELOPMENT.md      # 开发文档
```

### 运行命令

```bash
# 开发模式
npm run dev:all          # 同时启动前后端

# 仅启动后端
npm run dev             # Node.js + Nodemon

# 仅启动前端
npm run client          # Vite 开发服务器

# 生产构建
npm run build           # 构建到 dist 目录

# 仅构建前端
npm run build:client    # 构建前端
```

### 代码规范

- 使用 ES6+ 语法
- 模块化设计
- 清晰的变量命名
- 完整的注释说明

## 🔧 故障排除

### 端口被占用
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <pid> /F

# macOS/Linux
lsof -i :3000
kill -9 <pid>
```

### 地图图片加载失败
- 检查网络连接
- 尝试更换地图
- 地图图片默认使用本地相对路径 `/maps/xxx.png`
- 如果没有地图图片文件，系统会显示占位符

### Socket 连接失败
- 确认服务器已启动
- 检查防火墙设置
- 验证端口配置

## 📚 相关文档

- [完整开发文档](./DEVELOPMENT.md)
- [API 参考](./DEVELOPMENT.md#api-参考)
- [架构设计](./DEVELOPMENT.md#系统架构)

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**享受战术布置的乐趣！** 🎯
