@echo off
chcp 65001 >nul
title CS2 战术沙盘 - Gitee Pages 一键部署

echo.
echo ╔══════════════════════════════════════════╗
echo ║   🇨🇳 Gitee Pages 国内部署工具          ║
echo ║   无需翻墙 - 国内高速访问               ║
echo ╚══════════════════════════════════════════╝
echo.

cd /d "%~dp0"

:: 检查 Git 是否安装
echo [1/6] 检查 Git 环境...
where git >nul 2>nul
if errorlevel 1 (
    echo.
    echo ✗ 未检测到 Git！
    echo.
    echo 请先安装 Git：
    echo   下载地址：https://git-scm.com/download/win
    echo   或使用淘宝镜像：https://npm.taobao.org/mirrors/git-for-windows/
    echo.
    pause
    exit /b 1
)
git --version
echo ✓ Git 已安装
echo.

:: 检查 Node.js
echo [2/6] 检查 Node.js 环境...
where node >nul 2>nul
if errorlevel 1 (
    echo ✗ 未检测到 Node.js！
    echo 请先安装：https://nodejs.org/
    pause
    exit /b 1
)
node -v
echo ✓ Node.js 已安装
echo.

:: 安装依赖
echo [3/6] 安装项目依赖...
if not exist "node_modules" (
    echo 首次运行，正在安装依赖（可能需要几分钟）...
    call npm install
) else (
    echo ✓ 依赖已存在
)
echo.

:: 构建项目
echo [4/6] 构建静态文件...
call npm run build
if errorlevel 1 (
    echo.
    echo ✗ 构建失败！请检查错误信息
    pause
    exit /b 1
)
echo ✓ 构建成功！
echo.

:: 初始化 Git（如果需要）
echo [5/6] 准备 Git 仓库...
if not exist ".git" (
    echo 正在初始化 Git 仓库...
    git init
    git add .
    git commit -m "CS2 战术沙盘 - 初始版本"
    echo ✓ Git 仓库已初始化
) else (
    echo ✓ Git 仓库已存在
)
echo.

:: 显示部署说明
echo.
echo ╔═════════════════════════════════════════════════╗
echo ║            🎉 准备工作完成！                   ║
echo ╠═════════════════════════════════════════════════╣
echo ║                                                 ║
echo ║  接下来请按以下步骤操作（约5分钟）：             ║
echo ║                                                 ║
echo ║  步骤1: 注册 Gitee 账号                        ║
echo ║         👉 https://gitee.com                    ║
echo ║         （支持微信/QQ/手机号注册）              ║
echo ║                                                 ║
echo ║  步骤2: 创建新仓库                              ║
echo ║         👉 点击右上角 "+" → "新建仓库"          ║
echo ║         仓库名称：csboard                       ║
echo ║         选择：公开                              ║
echo ║                                                 ║
echo ║  步骤3: 上传代码                                ║
echo ║         方法A（推荐）：                         ║
echo ║           在当前目录执行：                      ║
echo ║           git remote add origin https://gitee.com/你的用户名/csboard.git
echo ║           git push -u origin master            ║
echo ║                                                 ║
echo ║         方法B（简单）：                         ║
echo ║           在 Gitee 仓库页面点击"上传文件"       ║
echo ║           将 dist 文件夹内的所有文件上传        ║
echo ║                                                 ║
echo ║  步骤4: 开启 Pages 服务                         ║
echo ║         👉 访问：https://gitee.com/你的用户名/csboard/pages
echo ║         部署分支：master                        ║
echo ║         点击"启动"/"更新"                      ║
echo ║                                                 ║
echo ║  步骤5: 获得网址                               ║
echo ║         👉 https://你的用户名.gitee.io/csboard  ║
echo ║                                                 ║
echo ║  示例：                                        ║
echo ║         https://zhangsan.gitee.io/csboard      ║
echo ║                                                 ║
echo ╚═════════════════════════════════════════════════╝
echo.
echo 💡 提示：
echo    - 等待 1-2 分钟后访问网站
echo    - 更新代码后只需重新 push 即可自动更新
echo    - 完全免费，无需备案
echo    - 国内高速访问，无需翻墙
echo.
echo 按任意键打开 Gitee 注册页面...
pause >nul

start https://gitee.com/signup

echo.
echo ✅ 脚本执行完成！请按照上方说明完成部署。
echo.
pause
