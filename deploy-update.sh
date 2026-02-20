#!/bin/bash

# 童心陪诊 - 快速更新部署脚本
# 使用方法: bash deploy-update.sh

SERVER_IP="8.152.171.245"
SERVER_USER="root"
DEPLOY_PATH="/var/www/tongxin-peizhen"

echo "🚀 开始更新部署..."

# 1. 构建项目
echo ""
echo "📦 构建项目..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ 构建失败!"
    exit 1
fi

echo "✅ 构建完成"

# 2. 上传文件到服务器
echo ""
echo "📤 上传文件到服务器..."
scp -r dist/* ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/

if [ $? -ne 0 ]; then
    echo "❌ 上传失败!"
    exit 1
fi

echo "✅ 上传完成"

# 3. 修复文件权限
echo ""
echo "🔧 修复文件权限..."
ssh ${SERVER_USER}@${SERVER_IP} "chmod -R 755 ${DEPLOY_PATH}"

echo "✅ 权限修复完成"

echo ""
echo "🎉 部署更新完成!"
echo "访问地址: https://8.152.171.245:8080"
