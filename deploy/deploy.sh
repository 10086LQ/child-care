#!/bin/bash

# 童心陪诊部署脚本
# 服务器: 8.152.171.245
# 端口: 8080 (HTTPS)

SERVER_IP="8.152.171.245"
SERVER_USER="root"
DEPLOY_PATH="/var/www/tongxin-peizhen"
NGINX_CONF="/etc/nginx/sites-available/tongxin-peizhen"
SSL_DIR="/etc/nginx/ssl"

echo "🚀 开始部署童心陪诊应用..."

# 1. 检查并安装Nginx
echo "📦 检查Nginx安装状态..."
ssh ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
if ! command -v nginx &> /dev/null; then
    echo "安装Nginx..."
    apt-get update
    apt-get install -y nginx
fi
echo "✅ Nginx已就绪"
ENDSSH

# 2. 创建SSL自签名证书
echo "🔐 生成SSL证书..."
ssh ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
mkdir -p /etc/nginx/ssl
if [ ! -f /etc/nginx/ssl/cert.pem ]; then
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout /etc/nginx/ssl/key.pem \
        -out /etc/nginx/ssl/cert.pem \
        -subj "/C=CN/ST=Beijing/L=Beijing/O=TongxinPeizhen/CN=8.152.171.245"
    echo "✅ SSL证书生成完成"
else
    echo "✅ SSL证书已存在"
fi
ENDSSH

# 3. 创建部署目录
echo "📁 创建部署目录..."
ssh ${SERVER_USER}@${SERVER_IP} "mkdir -p ${DEPLOY_PATH}"

# 4. 上传构建文件
echo "📤 上传项目文件..."
scp -r dist/* ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/

# 5. 上传Nginx配置
echo "⚙️  配置Nginx..."
scp deploy/nginx.conf ${SERVER_USER}@${SERVER_IP}:${NGINX_CONF}

# 6. 启用站点并重启Nginx
echo "🔄 重启Nginx服务..."
ssh ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
# 创建软链接
ln -sf /etc/nginx/sites-available/tongxin-peizhen /etc/nginx/sites-enabled/

# 测试配置
nginx -t

# 重启Nginx
systemctl restart nginx
systemctl enable nginx

echo "✅ Nginx配置完成"
ENDSSH

echo ""
echo "🎉 部署完成!"
echo ""
echo "📋 访问信息:"
echo "   地址: https://8.152.171.245:8080"
echo "   注意: 请在服务器防火墙放行8080端口"
echo ""
echo "🔧 防火墙配置命令:"
echo "   ufw allow 8080/tcp"
echo "   或"
echo "   iptables -A INPUT -p tcp --dport 8080 -j ACCEPT"
echo ""
