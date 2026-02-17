@echo off
chcp 65001 >nul
echo ========================================
echo 童心陪诊 - 一键部署到 Vercel
echo ========================================
echo.

echo 正在检查环境...
echo.

REM 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 Node.js
    echo 请先安装 Node.js: https://nodejs.org
    pause
    exit
)
echo ✅ Node.js 已安装

REM 检查 npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 npm
    pause
    exit
)
echo ✅ npm 已安装

echo.
echo ========================================
echo 开始部署流程
echo ========================================
echo.

echo 步骤 1/4: 构建项目...
call npm run build
if errorlevel 1 (
    echo ❌ 构建失败
    pause
    exit
)
echo ✅ 构建成功
echo.

echo 步骤 2/4: 准备部署...
echo.
echo 现在需要你完成以下操作:
echo.
echo 1. 访问 Vercel 网站: https://vercel.com
echo 2. 点击 "Sign Up" 注册账号(推荐用 GitHub 登录)
echo 3. 登录后,点击 "Add New..." → "Project"
echo 4. 选择 "Import Git Repository"
echo 5. 输入你的 GitHub 仓库地址:
echo    https://github.com/10086LQ/Child.git
echo 6. 点击 "Import"
echo 7. 配置项目:
echo    - Framework Preset: Vite
echo    - Build Command: npm run build
echo    - Output Directory: dist
echo 8. 点击 "Deploy"
echo.
echo 等待 1-2 分钟,部署完成后你会得到一个网址!
echo.

echo ========================================
echo 或者使用命令行部署(需要先登录)
echo ========================================
echo.
echo 如果你想用命令行部署,请按以下步骤:
echo.
echo 1. 运行: npx vercel login
echo 2. 在浏览器中完成登录
echo 3. 回到命令行,运行: npx vercel --prod
echo.

set /p choice=是否现在打开 Vercel 网站? (Y/N): 
if /i "%choice%"=="Y" (
    start https://vercel.com
    echo.
    echo ✅ 已打开 Vercel 网站
    echo 请按照上面的步骤完成部署
)

echo.
echo ========================================
echo 部署完成后的操作
echo ========================================
echo.
echo 1. 复制 Vercel 给你的网址
echo 2. 分享给其他人
echo 3. 任何人都可以访问!
echo.
echo 如果需要更新网站:
echo - 修改代码后,推送到 GitHub
echo - Vercel 会自动重新部署
echo.

pause
