@echo off
chcp 65001 >nul
title CS2 战术沙盘 - 开发服务器
echo.
echo ========================================
echo   CS2 战术沙盘协同系统 - 开发环境
echo ========================================
echo.

echo [检查] Node.js 环境...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo [错误] 未检测到 Node.js！
    echo.
    echo 请先安装 Node.js:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

node --version
echo.
echo [信息] Node.js 环境正常 ✓
echo.

echo ========================================
echo   启动开发服务器...
echo ========================================
echo.
echo   后端服务: http://localhost:3000
echo   前端服务: http://localhost:5173
echo.
echo   按 Ctrl+C 停止服务器
echo ========================================
echo.

call npm run dev:all
