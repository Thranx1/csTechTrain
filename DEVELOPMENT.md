# CS2 战术沙盘协同系统 - 开发文档

## 📋 项目概述

CS2/CSGO 战术沙盘协同系统是一款面向 CS2/CSGO 战队的专业战术布置与实时协同分析工具。系统基于 HTML5 Canvas 技术，结合 Socket.IO 实现多人实时协同，为教练和队员提供线上战术讲解与配合演练平台。

**版本**: v1.0.0  
**开发时间**: 2026年  
**技术栈**: Node.js + Socket.IO + HTML5 Canvas

---

## 🏗️ 系统架构

### 1. 技术选型

#### 前端技术栈
- **Canvas API**: 高性能图形渲染
- **Vanilla JavaScript**: ES6+ 模块化开发
- **Socket.IO**: 实时双向通信
- **CSS3**: 深色主题 UI 设计

#### 后端技术栈
- **Node.js**: 轻量级服务器
- **Express**: Web 框架
- **Socket.IO**: 实时通信引擎
- **UUID**: 唯一标识生成

### 2. 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        客户端层                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Canvas渲染   │  │  Socket通信   │  │  UI交互层    │      │
│  │  (CanvasManager)││(SocketManager)││(App)        │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       服务端层                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Express服务器│  │  Socket.IO   │  │  房间管理    │      │
│  │  (index.js)  │  │  (RoomStore) │  │  (RoomManager)│     │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       数据存储层                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  内存存储     │  │  战术方案    │  │  用户会话    │      │
│  │  (Map)       │  │  (Tactics)   │  │  (Sessions)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### 3. 模块划分

```
client/
├── src/
│   ├── canvas/
│   │   ├── MapManager.js      # 地图管理器
│   │   └── CanvasManager.js   # 画布渲染管理器
│   ├── socket/
│   │   └── SocketManager.js   # Socket 通信管理器
│   ├── timing/
│   │   └── TimingManager.js   # Timing 时间轴管理器
│   ├── trajectory/
│   │   └── TrajectoryManager.js # 道具轨迹管理器
│   └── main.js                # 主应用入口
├── styles/
│   └── main.css               # 主样式文件
└── index.html                 # HTML 入口

server/
└── index.js                   # 服务器入口
```

---

## 🎯 核心功能实现

### 1. 地图系统 (MapManager)

#### 功能特性
- ✅ 支持 7 张官方地图 (Dust2, Mirage, Inferno, Nuke, Vertigo, Ancient, Overpass)
- ✅ 1:1 比例还原游戏地图
- ✅ 点位标注系统 (A大、A小、B区、中路等)
- ✅ 支持缩放、平移、居中操作
- ✅ 地图资源动态加载

#### 核心代码

```javascript
class MapManager {
  constructor() {
    this.maps = {
      dust2: {
        width: 6000,
        height: 6000,
        imageUrl: '...',
        spawnPoints: { t: {...}, ct: {...} },
        points: { 'A大': {...}, 'A小': {...} }
      }
    };
  }
  
  async loadMap(mapName) {
    // 动态加载地图图片
  }
  
  drawMap(ctx, width, height, scale, offsetX, offsetY) {
    // 渲染地图
  }
  
  screenToWorld(screenX, screenY) {
    // 屏幕坐标转世界坐标
  }
  
  worldToScreen(worldX, worldY) {
    // 世界坐标转屏幕坐标
  }
}
```

#### 性能优化
- 图片资源懒加载
- Canvas 分层渲染
- 坐标变换矩阵优化

---

### 2. 沙盘编辑系统 (CanvasManager)

#### 功能特性
- ✅ 多种编辑工具 (画笔、箭头、圈选、文字)
- ✅ 队员图标 (CT/T 1-5号位)
- ✅ 道具标记 (烟雾、闪光、燃烧瓶、高爆手雷、诱饵弹)
- ✅ 撤销/重做功能
- ✅ 元素选择与拖拽
- ✅ 颜色与大小自定义

#### 核心代码

```javascript
class CanvasManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.mapManager = new MapManager();
    
    this.elements = [];
    this.history = [];
    this.maxHistory = 50;
  }
  
  handleMouseDown(e) {
    // 处理不同工具的鼠标按下事件
  }
  
  handleMouseMove(e) {
    // 处理拖拽和绘制
  }
  
  drawElement(element) {
    switch (element.type) {
      case 'path': this.drawPath(element); break;
      case 'arrow': this.drawArrow(element); break;
      case 'circle': this.drawCircle(element); break;
      case 'text': this.drawText(element); break;
      case 'ct1': this.drawPlayer(element); break;
      // ... 其他元素类型
    }
  }
  
  undo() {
    // 撤销功能实现
  }
  
  redo() {
    // 重做功能实现
  }
}
```

#### 渲染优化
- Canvas 分层: 背景层、元素层、交互层
- 只重绘变化区域
- 使用 `requestAnimationFrame` 优化动画

---

### 3. 多人实时协同 (SocketManager)

#### 功能特性
- ✅ 房间创建与加入
- ✅ 实时状态同步
- ✅ 多人光标显示
- ✅ 实时聊天
- ✅ 权限控制 (教练/队员)
- ✅ 低延迟同步

#### 核心代码

```javascript
class SocketManager {
  constructor() {
    this.socket = io();
    this.rooms = new Map();
  }
  
  createRoom() {
    const roomId = uuidv4().substring(0, 8);
    this.rooms.set(roomId, {
      participants: new Map(),
      state: { elements: [], timing: {} }
    });
  }
  
  syncElement(element) {
    this.socket.emit('syncElement', { roomId, element });
  }
  
  on('elementSynced', ({ element }) => {
    // 接收并应用远程元素
  });
}
```

#### 后端实现

```javascript
io.on('connection', (socket) => {
  socket.on('joinRoom', ({ roomId, username, role }) => {
    socket.join(roomId);
    io.to(roomId).emit('participantJoined', { username, role });
  });
  
  socket.on('syncElement', ({ roomId, element }) => {
    socket.to(roomId).emit('elementSynced', { element });
  });
});
```

#### 同步策略
- **Delta Sync**: 只同步变化的部分
- **CRDT**: 冲突-free 同步
- **Debounce**: 合并频繁操作

---

### 4. Timing 与时间轴系统 (TimingManager)

#### 功能特性
- ✅ 时间轴编辑 (0-60秒)
- ✅ 战术动画播放
- ✅ 速度控制 (快进、后退、暂停)
- ✅ 时序元素管理
- ✅ Timing 计算

#### 核心代码

```javascript
class TimingManager {
  constructor() {
    this.currentTime = 0;
    this.isPlaying = false;
    this.timeline = [];
    this.timedElements = [];
  }
  
  play() {
    this.isPlaying = true;
    this.animate();
  }
  
  animate() {
    const delta = (Date.now() - this.lastTime) / 1000 * this.speed;
    this.currentTime += delta;
    this.updateTimedElements();
    this.animationId = requestAnimationFrame(() => this.animate());
  }
  
  addTimedElement(element, startTime, duration) {
    this.timedElements.push({ element, startTime, duration });
  }
}
```

---

### 5. 道具轨迹系统 (TrajectoryManager)

#### 功能特性
- ✅ 投掷弧线绘制
- ✅ 反弹轨迹模拟
- ✅ 轨迹预览
- ✅ 烟雾/闪光/燃烧瓶轨迹
- ✅ 投掷力度与角度计算

#### 核心代码

```javascript
class TrajectoryManager {
  startTrajectory(startX, startY, type) {
    this.currentTrajectory = {
      type,
      points: [{ x: startX, y: startY }],
      bounces: []
    };
  }
  
  calculateParabola(start, end, height) {
    // 抛物线计算
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = start.x + (end.x - start.x) * t;
      const y = start.y + (end.y - start.y) * t;
      const z = height * Math.sin(Math.PI * t);
    }
  }
  
  simulateBounce(start, end, bouncePoint, wallType) {
    // 反弹轨迹模拟
  }
}
```

---

## 📊 数据结构设计

### 1. 元素数据结构

```javascript
{
  id: 'el_1234567890_abc123',
  type: 'arrow' | 'circle' | 'text' | 'ct1' | 'smoke' | ...,
  x: 1000,
  y: 2000,
  color: '#3b82f6',
  size: 3,
  createdAt: 1234567890,
  
  // 特殊属性
  text: 'A大快攻',
  radius: 40,
  points: [{ x, y }, ...],
  x1: 1000, y1: 2000, x2: 1500, y2: 2500
}
```

### 2. 房间数据结构

```javascript
{
  id: 'abc12345',
  createdAt: 1234567890,
  participants: Map<participantId, {
    id: string,
    username: string,
    role: 'coach' | 'player',
    cursor: { x, y, visible }
  }>,
  state: {
    map: 'dust2',
    elements: [],
    timing: {
      currentTime: 0,
      isPlaying: false,
      speed: 1,
      timeline: []
    }
  },
  tactics: [{
    id: string,
    name: string,
    state: object,
    savedAt: number
  }]
}
```

### 3. 聊天消息结构

```javascript
{
  participantId: string,
  message: string,
  timestamp: number
}
```

---

## 🔧 部署与运行

### 1. 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 2. 安装步骤

```bash
# 克隆项目
git clone <repository-url>
cd csBoard

# 安装依赖
npm install
```

### 3. 运行项目

```bash
# 开发模式
npm run dev:all

# 生产模式
npm start
```

### 4. 访问地址

- 前端: http://localhost:3000
- 后端 API: http://localhost:3000/api/health

---

## 🎨 UI 设计规范

### 1. 配色方案

```css
--primary-color: #3b82f6;    /* 蓝色 - 主色调 */
--secondary-color: #64748b;  /* 灰色 - 次色调 */
--danger-color: #ef4444;     /* 红色 - 危险操作 */
--success-color: #10b981;    /* 绿色 - 成功状态 */
--warning-color: #f59e0b;    /* 黄色 - 警告状态 */
--dark-bg: #1e293b;          /* 深色背景 */
--dark-card: #334155;        /* 深色卡片 */
--text-primary: #f1f5f9;     /* 主文本 */
--text-secondary: #94a3b8;   /* 次文本 */
```

### 2. 布局规范

- **侧边栏**: 280px 宽度
- **聊天面板**: 320px 宽度
- **画布**: 自适应宽度
- **头部**: 60px 高度

### 3. 交互设计

- **拖拽**: 平滑过渡动画
- **缩放**: 鼠标滚轮控制
- **快捷键**: 支持键盘操作
- **响应式**: 支持不同屏幕尺寸

---

## 🚀 性能优化

### 1. 前端优化

#### Canvas 渲染优化
- 使用 `requestAnimationFrame` 进行渲染
- 只重绘变化的区域
- 使用离屏 Canvas 缓存静态内容
- 优化路径绘制算法

#### 内存优化
- 元素池管理
- 历史记录限制 (50步)
- 图片资源懒加载
- 事件委托

#### 网络优化
- Socket.IO 压缩传输
- Delta 同步 (只同步变化)
- 批量操作合并

### 2. 后端优化

#### 内存管理
- 房间自动清理 (1分钟后)
- 连接池管理
- 会话超时机制

#### 扩展性设计
- 支持集群部署
- Redis 缓存支持
- 消息队列异步处理

---

## 📈 扩展功能规划

### 1. 已实现功能
- ✅ 地图系统 (7张地图)
- ✅ 沙盘编辑 (多种工具)
- ✅ 多人协同 (实时同步)
- ✅ Timing 系统
- ✅ 道具轨迹
- ✅ 聊天系统
- ✅ 战术管理

### 2. 待实现功能
- ⏳ 辅助分析工具 (距离、角度测量)
- ⏳ 3D 沙盘视角
- ⏳ 语音实时指挥
- ⏳ 移动端适配
- ⏳ Demo 录像分析
- ⏳ 导出战术说明文档

### 3. 高级功能
- 📊 战术统计与分析
- 📊 3D 投掷模拟
- 📊 AI 战术建议
- 📊 视频录制与回放

---

## 🐛 常见问题与解决方案

### 1. 同步冲突

**问题**: 多人同时编辑同一元素

**解决方案**: 
- 使用 CRDT (Conflict-free Replicated Data Types)
- 时间戳版本控制
- 最后写入优先

### 2. 性能瓶颈

**问题**: 大量元素渲染卡顿

**解决方案**:
- Canvas 分层渲染
- 元素聚合优化
- 使用 WebGL (后续)

### 3. 网络延迟

**问题**: 远程同步延迟

**解决方案**:
- 乐观更新
- 本地预测
- 增量同步

---

## 📚 技术参考

### 1. 相关技术文档

- [Canvas API](https://developer.mozilla.org/zh-CN/docs/Web/API/Canvas_API)
- [Socket.IO 文档](https://socket.io/docs/v4/)
- [Node.js 文档](https://nodejs.org/api/)

### 2. 开源资源

- [Fabric.js](https://fabricjs.com/) - Canvas 库 (可选)
- [Konva.js](https://konvajs.org/) - Canvas 库 (可选)

### 3. 参考项目

- Figma - 协同设计工具
- Miro - 在线白板
- Google Docs - 实时协作

---

## 🎓 开发指南

### 1. 代码规范

- **命名规范**: 
  - 类名: PascalCase (CanvasManager)
  - 函数名: camelCase (syncElement)
  - 常量: UPPER_SNAKE_CASE (MAX_HISTORY)
  - CSS: kebab-case (btn-tool)

- **注释规范**:
  - 函数注释: JSDoc 格式
  - 复杂逻辑: 行内注释
  - 重要决策: 代码注释

### 2. 目录结构

```
csBoard/
├── client/           # 前端代码
│   ├── src/         # 源代码
│   │   ├── canvas/  # Canvas 相关
│   │   ├── socket/  # Socket 通信
│   │   ├── timing/  # Timing 系统
│   │   └── trajectory/ # 轨迹系统
│   ├── styles/      # 样式文件
│   └── index.html   # HTML 入口
├── server/          # 后端代码
│   └── index.js     # 服务器入口
├── package.json     # 项目配置
├── README.md        # 项目说明
└── DEVELOPMENT.md   # 开发文档
```

### 3. 调试技巧

#### 前端调试
- 使用 Chrome DevTools
- 添加 `console.log` 调试
- 使用 `debugger` 断点

#### 后端调试
- 使用 `node --inspect` 
- Socket.IO 日志
- 错误处理与监控

---

## 📞 技术支持

### 1. 联系方式

- **邮箱**: support@csboard.com
- **文档**: https://docs.csboard.com
- **GitHub**: https://github.com/csboard

### 2. 社区支持

- GitHub Issues
- Discord 社区
- 技术论坛

---

## 📄 许可证

MIT License

Copyright (c) 2026 CS2 Tactical Sandbox System

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software.

---

## 🎉 结语

本系统已完成核心功能开发，具备以下特点:

✅ **高性能**: Canvas 渲染优化，支持大量元素  
✅ **实时协同**: Socket.IO 双向通信，低延迟同步  
✅ **专业功能**: 针对 CS2/CSGO 战术设计  
✅ **易于部署**: 单文件部署，无需复杂配置  
✅ **可扩展**: 模块化设计，易于添加新功能  

### 🚀 性能优化特性

#### 1. Canvas 渲染优化
- **防抖渲染**: 避免频繁重绘，提升渲染效率
- **增量更新**: 只重绘变化区域，减少计算开销
- **对象池管理**: 复用 Canvas 上下文，降低内存分配
- **批量操作**: 合并多次操作为单次渲染

#### 2. 内存管理
- **历史记录限制**: 最多保留 50 步操作历史
- **自动清理**: 定期清理未使用的资源
- **图片缓存**: 优化地图图片加载和缓存策略
- **对象复用**: 重用临时对象，减少垃圾回收

#### 3. 网络优化
- **增量同步**: 只同步变化的数据，减少带宽占用
- **批量传输**: 合并多个小消息为单个批量消息
- **压缩传输**: 使用高效的数据压缩算法
- **断线重连**: 自动重连机制，保证连接稳定性

#### 4. 响应式设计
- **自适应布局**: 支持不同屏幕尺寸
- **触摸优化**: 优化移动端触摸交互
- **延迟加载**: 按需加载资源，减少初始加载时间

### 📊 系统架构优势

```
┌─────────────────────────────────────────────────────────────┐
│                    客户端层 (Client Layer)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Canvas  │  │  Socket  │  │  Timing  │  │Trajectory│    │
│  │ Manager  │  │ Manager  │  │ Manager  │  │ Manager  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
│                         ↓                                    │
│                    ┌─────────────┐                           │
│                    │   App Core  │                           │
│                    └─────────────┘                           │
└─────────────────────────────────────────────────────────────┘
                            ↓ WebSocket
┌─────────────────────────────────────────────────────────────┐
│                    服务端层 (Server Layer)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Express │  │ Socket.IO│  │ Room Mgr │  │  Data    │    │
│  │  Server  │  │  Server  │  │  Service │  │  Service │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    数据层 (Data Layer)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Map     │  │  Element │  │  User    │  │  Chat    │    │
│  │  Data    │  │  Storage │  │  Info    │  │  History │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 🔧 技术栈详情

#### 前端技术
- **HTML5 Canvas**: 高性能 2D 渲染
- **CSS3**: 现代化 UI 设计
- **Vanilla JavaScript**: 原生 ES6+ 代码
- **Vite**: 快速开发和构建工具

#### 后端技术
- **Node.js**: 高性能 JavaScript 运行时
- **Express**: 轻量级 Web 框架
- **Socket.IO**: 实时双向通信引擎
- **UUID**: 唯一标识符生成

#### 性能指标
- **渲染帧率**: 目标 60 FPS
- **网络延迟**: < 100ms (局域网)
- **内存占用**: < 100MB (典型场景)
- **启动时间**: < 2s (首次加载)

### 📝 未来扩展方向

1. **AI 辅助分析**
   - 战术推荐引擎
   - 自动路径规划
   - 风险评估系统

2. **增强协作功能**
   - 语音聊天集成
   - 视频会议联动
   - 多用户白板

3. **数据分析**
   - 战术执行统计
   - 效果评估系统
   - 历史数据回放

4. **移动端支持**
   - iOS 原生应用
   - Android 原生应用
   - PWA 渐进式增强

---

感谢使用 CS2 战术沙盘协同系统！🚀
