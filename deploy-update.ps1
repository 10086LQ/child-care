# 童心陪诊 - 快速更新部署脚本
# 使用方法: powershell -ExecutionPolicy Bypass -File deploy-update.ps1

$SERVER_IP = "8.152.171.245"
$SERVER_USER = "root"
$DEPLOY_PATH = "/var/www/tongxin-peizhen"

Write-Host "🚀 开始更新部署..." -ForegroundColor Green

# 1. 构建项目
Write-Host "`n📦 构建项目..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 构建失败!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 构建完成" -ForegroundColor Green

# 2. 上传文件到服务器
Write-Host "`n📤 上传文件到服务器..." -ForegroundColor Yellow
scp -r dist/* ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 上传失败!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 上传完成" -ForegroundColor Green

# 3. 修复文件权限
Write-Host "`n🔧 修复文件权限..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} "chmod -R 755 ${DEPLOY_PATH}"

Write-Host "✅ 权限修复完成" -ForegroundColor Green

Write-Host "`n🎉 部署更新完成!" -ForegroundColor Green
Write-Host "访问地址: https://8.152.171.245:8080" -ForegroundColor Cyan
