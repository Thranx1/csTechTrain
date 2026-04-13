@echo off
chcp 65001 >nul
title CS2 战术沙盘 - Cloudflare Pages 部署

echo.
echo ╔═════════════════════════════════════════╗
echo ║  ☁️  Cloudflare Pages 部署工具          ║
echo ║  全球CDN加速 - 国内高速访问             ║
echo ╚═════════════════════════════════════════╝
echo.

cd /d "%~dp0"

:: 检查 Node.js
echo [1/5] 检查环境...
where node >nul 2>nul
if errorlevel 1 (
    echo ✗ 请先安装 Node.js: https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js 已安装: 
node -v
echo.

:: 安装依赖
echo [2/5] 安装依赖...
if not exist "node_modules" (
    call npm install
)
echo ✓ 依赖已就绪
echo.

:: 构建
echo [3/5] 构建项目...
call npm run build
if errorlevel 1 (
    echo ✗ 构建失败！
    pause
    exit /b 1
)
echo ✓ 构建成功
echo.

:: 检查 Wrangler
echo [4/5] 检查 Wrangler CLI...
where wrangler >nul 2>nul
if errorlevel 1 (
    echo 正在安装 Wrangler...
    call npm install -g wrangler
    if errorlevel 1 (
        echo ✗ Wrangler 安装失败！
        echo 请手动执行：npm install -g wrangler
        pause
        exit /b 1
    )
)
echo ✓ Wrangler 已安装
wrangler --version
echo.

:: 登录或部署
echo [5/5] 准备部署到 Cloudflare...
echo.
echo ╔════════════════════════════════════════════════╗
echo ║           🚀 接下来的操作步骤                 ║
echo ╠════════════════════════════════════════════════╣
echo ║                                              ║
echo ║  步骤1: 注册/登录 Cloudflare 账号            ║
echo ║         👉 执行命令：wrangler login           ║
echo ║         （会自动打开浏览器登录）              ║
echo ║                                              ║
echo ║  步骤2: 部署网站                              ║
echo ║         👉 执行命令：                         ║
echo ║         wrangler pages publish dist ^         ║
echo ║              --project-name=csboard-tactical  ║
echo ║                                              ║
echo ║  步骤3: 获得网址                              ║
echo ║         部署成功后会显示类似：                ║
echo ║         https://csboard-tactical.pages.dev   ║
echo ║                                              ║
echo ║  💡 提示：                                   ║
echo ║     - 完全免费                               ║
echo ║     - 全球 CDN 加速                          ║
echo ║     - 国内访问速度快                         ║
echo ║     - 支持自定义域名                         ║
echo ║                                              ║
echo ╚════════════════════════════════════════════════╝
echo.
echo 现在是否自动执行 wrangler login？
echo.
set /p choice="输入 Y 登录 Cloudflare，或按回车跳过："
if /i "%choice%"=="Y" (
    echo.
    echo 正在打开 Cloudflare 登录页面...
    call wrangler login
) else (
    echo 跳过登录。您可以稍后手动执行 wrangler login
)

echo.
echo ✅ 准备工作完成！
echo.
echo 下一步请手动执行：
echo   wrangler pages publish dist --project-name=csboard-tactical
echo.
pause
