# 🇨🇳 国内部署指南 - 无需翻墙

> 本文档提供所有**国内可直接访问**的免费托管方案

---

## ⭐ 方案一：Gitee Pages（强烈推荐）

### ✅ 优势：
- 🔒 **完全国内平台**（码云/Gitee）
- 🚀 **访问速度快**
- 💰 **完全免费**
- 📱 **无需备案**
- 🌐 **永久网址**

### 📝 步骤：

#### **1️⃣ 注册 Gitee 账号**

1. 打开 [https://gitee.com](https://gitee.com)
2. 点击右上角"注册"
3. 使用手机号或邮箱注册（支持微信/QQ登录）

#### **2️⃣ 创建仓库**

1. 登录后点击右上角 **"+"** → **"新建仓库"**
2. 填写信息：
   - **仓库名称：** `csboard` （或任意名称）
   - **路径：** `csboard`
   - **是否开源：** 选择 **"公开"**（必须公开才能用Pages）
   - **其他默认即可**
3. 点击 **"创建"**

#### **3️⃣ 上传代码**

**方法A：通过 Git 命令行上传（推荐）**

```bash
# 进入项目目录
cd c:\Users\Thranx\Desktop\3\csBoard

# 初始化 Git
git init
git add .
git commit -m "CS2 战术沙盘初始版本"

# 关联 Gitee 仓库
git remote add origin https://gitee.com/你的用户名/csboard.git

# 推送到 Gitee
git push -u origin master
```

**方法B：通过网页上传（更简单）**

1. 在 Gitee 仓库页面，点击 **"文件"** 标签
2. 点击 **"上传文件"** 按钮
3. 将整个 `client` 文件夹和 `map` 文件夹打包成 zip 上传
   - 或者逐个上传重要文件：
     - `client/index.html`
     - `client/src/` 目录下所有 JS 文件
     - `client/styles/main.css`
     - `map/*.png` (6张地图)

#### **4️⃣ 开启 Gitee Pages 服务**

1. 在仓库页面，点击顶部菜单 **"服务"** → **"Gitee Pages"**
2. 或直接访问：`https://gitee.com/你的用户名/csboard/pages`
3. 配置：
   - **部署分支：** `master`（或 `main`）
   - **部署目录：** 留空（根目录）或填写 `dist`（如果已构建）
4. 点击 **"启动"** 或 **"更新"**

#### **5️⃣ 访问网站**

等待 1-2 分钟后，访问：
```
https://你的用户名.gitee.io/csboard
```

**示例：**
```
https://zhangsan.gitee.io/csboard
```

---

## ☁️ 方案二：Cloudflare Pages（全球加速）

### ✅ 优势：
- 🌍 **全球 CDN 加速**（包括中国节点）
- ⚡ **速度极快**
- 💰 **免费额度充足**
- 🔐 **支持自定义域名**

### 📝 步骤：

#### **1️⃣ 注册 Cloudflare**

1. 打开 [https://pages.cloudflare.com](https://pages.cloudflare.com)
2. 注册账号（支持 GitHub/GitLab 登录）
3. 如果 GitHub 无法访问，可以注册 Cloudflare 账号后手动上传

#### **2️⃣ 连接项目或手动部署**

**方法A：连接 Git 仓库（如果有可用的Git服务）**
1. 点击 "Create a project"
2. 选择 "Connect to Git"
3. 授权并选择仓库
4. 设置构建命令：`npm run build`
5. 输出目录：`dist`
6. 点击 "Save and Deploy"

**方法B：使用 Wrangler CLI 直接上传（推荐）**

```bash
# 安装 Wrangler
npm install -g wrangler

# 登录 Cloudflare
wrangler login

# 构建项目
cd c:\Users\Thranx\Desktop\3\csBoard
npm run build

# 部署到 Cloudflare Pages
wrangler pages publish dist --project-name=csboard
```

#### **3️⃣ 获得网址**

部署成功后会显示：
```
https://csboard.pages.dev
# 或
https://csboard-abc123.pages.dev
```

---

## 🏢 方案三：国内云服务器（最稳定）

### 推荐平台：

| 平台 | 价格 | 特点 |
|------|------|------|
| **阿里云 ECS** | ~50元/月 | 国内最大云服务商 |
| **腾讯云 CVM** | ~50元/月 | 性价比高 |
| **华为云 ECS** | ~40元/月 | 企业级稳定 |
| **百度智能云 BCC** | ~30元/月 | 价格最低 |

### 🎁 新手福利（免费试用）：

#### **阿里云免费试用：**
1. 访问 [https://free.aliyun.com](https://free.aliyun.com)
2. 搜索 "轻量应用服务器"
3. 领取 **3个月免费** 试用（新用户）
4. 配置选择：1核2G + 50GB硬盘

#### **腾讯云免费试用：**
1. 访问 [https://cloud.tencent.com/act/free](https://cloud.tencent.com/act/free)
2. 领取 **轻量服务器** 免费套餐
3. 可用 1-3 个月

### 📝 部署步骤（以阿里云为例）：

#### **1️⃣ 购买/领取服务器**

购买后获得：
- **公网 IP：** `47.96.xxx.xxx`
- **密码：** 你设置的密码

#### **2️⃣ 连接服务器**

**方法A：使用 SSH 客户端（如 Xshell、PuTTY）**
```bash
ssh root@47.96.xxx.xxx
```

**方法B：使用阿里云网页控制台**
- 在控制台点击 "远程连接"

#### **3️⃣ 安装环境**

在服务器上执行：
```bash
# 更新系统
yum update -y  # CentOS
# 或
apt update && apt upgrade -y  # Ubuntu

# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# 安装 Nginx
yum install -y nginx

# 启动 Nginx
systemctl start nginx
systemctl enable nginx
```

#### **4️⃣ 上传项目文件**

**本地电脑执行：**
```bash
# 构建
cd c:\Users\Thranx\Desktop\3\csBoard
npm run build

# 使用 SCP 上传到服务器
scp -r dist/* root@47.96.xxx.xxx:/usr/share/nginx/html/
```

或在服务器上使用 SFTP 工具（如 WinSCP、FileZilla）上传。

#### **5️⃣ 配置 Nginx**

编辑配置文件 `/etc/nginx/nginx.conf`：
```nginx
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 地图图片路径
    location /map/ {
        alias /usr/share/nginx/html/map/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

重启 Nginx：
```bash
nginx -t          # 测试配置
systemctl restart nginx  # 重启
```

#### **6️⃣ 开放端口**

在阿里云控制台：
1. 找到实例 → 安全组
2. 添加规则：
   - 端口：**80**（HTTP）
   - 来源：**0.0.0.0/0**
   - 权限：**允许**

#### **7️⃣ 访问测试**

浏览器打开：
```
http://47.96.xxx.xxx
```

---

## 🚀 方案四：Vercel/Netlify（备用）

虽然这些是国外平台，但**有时候可以正常访问**：

### Vercel 备用域名：
- 主站：`vercel.app`（可能慢）
- 备用：尝试使用

### Netlify：
- 主站：`netlify.app`
- 有时候比 Vercel 快

**建议：** 先试试能不能打开，能打开就用，不能就用上面的方案。

---

## 📊 方案对比（国内访问）

| 方案 | 速度 | 稳定性 | 成本 | 难度 | 推荐度 |
|------|------|--------|------|------|--------|
| **Gitee Pages** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 免费 | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Cloudflare Pages** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 免费 | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **阿里云服务器** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ~50元/月 | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **腾讯云服务器** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ~50元/月 | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Netlify** | ⭐⭐⭐ | ⭐⭐⭐ | 免费 | ⭐ | ⭐⭐⭐ |

---

## 🎯 我的推荐顺序

### **首选：Gitee Pages**（5分钟搞定）
✅ 完全国内
✅ 完全免费
✅ 无需备案
✅ 操作简单

### **次选：Cloudflare Pages**（全球加速）
✅ CDN速度快
✅ 免费额度大
✅ 支持自定义域名

### **备选：国内云服务器**（长期使用）
✅ 最稳定可控
✅ 支持多人协作（Socket.IO）
✅ 可绑定域名
❌ 需要付费（有免费试用）

---

## 🛠️ 快速开始脚本（Gitee Pages 版本）

我已经为您创建了自动化工具！

### **使用 deploy-gitee.bat 一键部署：**

双击运行此批处理文件即可完成大部分工作。

---

## ❓ 常见问题

### Q: Gitee Pages 审核要多久？
**A:** 通常 1-5 分钟，首次可能稍长。

### Q: 如何更新网站？
**A:** 
- Git方式：修改代码 → `git push` → 自动更新
- 手动方式：重新上传文件 → 在 Gitee Pages 页面点击"更新"

### Q: 可以绑定自己的域名吗？
**A:** 
- Gitee Pages：支持，但需要域名已备案
- Cloudflare Pages：支持，无需备案
- 云服务器：支持，需要备案（阿里云可协助）

### Q: 手机访问会卡吗？
**A:** 
- Gitee Pages：国内访问很快，不卡
- 云服务器：取决于带宽和地域

---

## 📞 技术支持

遇到问题？
1. 查看 Gitee 帮助文档：[https://gitee.com/help](https://gitee.com/help)
2. Cloudflare 文档：[https://developers.cloudflare.com/pages](https://developers.cloudflare.com/pages)
3. 阿里云文档：[https://help.aliyun.com](https://help.aliyun.com)

---

## ✅ 最终检查清单

部署前确认：
- [ ] 地图文件已放入正确位置
- [ ] 本地预览正常（`http://localhost:5173`）
- [ ] 已执行构建命令（`npm run build`）
- [ ] `dist/index.html` 双击可打开
- [ ] 所有功能正常（地图显示、绘图、队员部署等）

---

**🎉 祝您部署顺利！朋友们很快就能在国内愉快地使用了！**
