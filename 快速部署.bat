@echo off
chcp 65001 >nul
echo ========================================
echo 童心陪诊 - 快速部署工具
echo ========================================
echo.

echo 请选择部署方式:
echo.
echo 1. GitHub Pages (推荐 - 免费稳定)
echo 2. Vercel (最简单 - 速度快)
echo 3. 本地预览 (临时分享)
echo 4. 查看部署指南
echo.

set /p choice=请输入数字 (1-4): 

if "%choice%"=="1" goto github
if "%choice%"=="2" goto vercel
if "%choice%"=="3" goto preview
if "%choice%"=="4" goto guide

echo 无效的选择!
pause
exit

:github
echo.
echo ========================================
echo GitHub Pages 部署
echo ========================================
echo.
echo 步骤1: 初始化 Git 仓库
git init
git add .
git commit -m "初始提交"
git branch -M main

echo.
echo 步骤2: 请在 GitHub 创建新仓库
echo 访问: https://github.com/new
echo.
echo 创建完成后,请输入仓库地址:
echo 例如: https://github.com/你的用户名/tongxin-peizhen.git
echo.
set /p repo=仓库地址: 

git remote add origin %repo%
git push -u origin main

echo.
echo ========================================
echo ✅ 代码已上传到 GitHub!
echo ========================================
echo.
echo 接下来:
echo 1. 访问你的 GitHub 仓库
echo 2. 点击 Settings → Pages
echo 3. Source 选择 "GitHub Actions"
echo 4. 等待部署完成
echo.
echo 部署完成后访问:
echo https://你的用户名.github.io/tongxin-peizhen
echo.
pause
exit

:vercel
echo.
echo ========================================
echo Vercel 部署
echo ========================================
echo.
echo 步骤1: 安装 Vercel CLI
call npm install -g vercel

echo.
echo 步骤2: 登录 Vercel
echo 浏览器会自动打开,请登录你的账号
call vercel login

echo.
echo 步骤3: 部署项目
call vercel --prod

echo.
echo ========================================
echo ✅ 部署完成!
echo ========================================
echo.
echo 你的网站地址会显示在上方
echo 任何人都可以访问这个网址!
echo.
pause
exit

:preview
echo.
echo ========================================
echo 本地预览
echo ========================================
echo.
echo 正在启动开发服务器...
echo 按 Ctrl+C 可以停止服务器
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set ip=%%a
    goto :found
)
:found
set ip=%ip:~1%

echo ========================================
echo ✅ 服务器已启动!
echo ========================================
echo.
echo 本地访问: http://localhost:5173
echo 局域网访问: http://%ip%:5173
echo.
echo 分享给同一 WiFi 下的其他人:
echo http://%ip%:5173
echo.
echo 按 Ctrl+C 停止服务器
echo ========================================
echo.

call npm run dev
pause
exit

:guide
echo.
echo 正在打开部署指南...
start 部署指南.txt
pause
exit
