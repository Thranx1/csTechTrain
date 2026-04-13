@echo off
chcp 65001 >nul
title CS2 战术沙盘 - 部署工具

echo.
echo ╔══════════════════════════════════════╗
echo ║   CS2 Tactical Board - 快速部署      ║
echo ║   适合分享给异地朋友使用            ║
echo ╚══════════════════════════════════════╝
echo.

cd /d "%~dp0"

echo [步骤 1/4] 检查 Node.js 环境...
where node >nul 2>nul
if errorlevel 1 (
    echo ✗ 未检测到 Node.js，请先安装：https://nodejs.org/
    pause
    exit /b 1
)
node -v
echo ✓ Node.js 已安装
echo.

echo [步骤 2/4] 安装依赖（首次运行需要）...
if not exist "node_modules" (
    echo 正在安装依赖，请稍候...
    call npm install
) else (
    echo ✓ 依赖已存在，跳过安装
)
echo.

echo [步骤 3/4] 构建静态文件...
echo 正在构建，请稍候...
call npm run build
if errorlevel 1 (
    echo ✗ 构建失败！请检查错误信息
    pause
    exit /b 1
)
echo ✓ 构建成功！
echo.

echo [步骤 4/4] 获取网络地址...
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do set LOCAL_IP=%%a
set LOCAL_IP=%LOCAL_IP: =%

echo ╔══════════════════════════════════════╗
echo ║          🎉 部署完成！              ║
echo ╠══════════════════════════════════════╣
echo ║                                      ║
echo ║  本地访问:                           ║
echo ║  http://localhost:8080               ║
echo ║                                      ║
echo ║  局域网访问（手机/平板/其他电脑）:   ║
echo ║  http://%LOCAL_IP%:8080              ║
echo ║                                      ║
echo ║  将上方局域网地址发送给朋友即可！    ║
echo ║                                      ║
echo ╚══════════════════════════════════════╝
echo.
echo 按 Ctrl+C 可停止服务器
echo.

cd dist
python -m http.server 8080

pause
