# 童心陪诊部署脚本 (PowerShell版本)
# 服务器: 8.152.171.245
# 端口: 8080 (HTTPS)

$SERVER_IP = "8.152.171.245"
$SERVER_USER = "root"
$DEPLOY_PATH = "/var/www/tongxin-peizhen"
$NGINX_CONF = "/etc/nginx/sites-available/tongxin-peizhen"
$SSL_DIR = "/etc/nginx/ssl"

Write-Host "🚀 开始部署童心陪诊应用..." -ForegroundColor Green

# 1. 检查并安装Nginx
Write-Host "📦 检查Nginx安装状态..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} @"
if ! command -v nginx &> /dev/null; then
    echo '安装Nginx...'
    apt-get update
    apt-get install -y nginx
fi
echo '✅ Nginx已就绪'
"@

# 2. 创建SSL自签名证书
Write-Host "🔐 生成SSL证书..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} @"
mkdir -p /etc/nginx/ssl
if [ ! -f /etc/nginx/ssl/cert.pem ]; then
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout /etc/nginx/ssl/key.pem \
        -out /etc/nginx/ssl/cert.pem \
        -subj '/C=CN/ST=Beijing/L=Beijing/O=TongxinPeizhen/CN=8.152.171.245'
    echo '✅ SSL证书生成完成'
else
    echo '✅ SSL证书已存在'
fi
"@

# 3. 创建部署目录
Write-Host "📁 创建部署目录..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} "mkdir -p ${DEPLOY_PATH}"

# 4. 上传构建文件
Write-Host "📤 上传项目文件..." -ForegroundColor Yellow
scp -r dist/* ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/

# 5. 上传Nginx配置
Write-Host "⚙️  配置Nginx..." -ForegroundColor Yellow
scp deploy/nginx.conf ${SERVER_USER}@${SERVER_IP}:${NGINX_CONF}

# 6. 启用站点并重启Nginx
Write-Host "🔄 重启Nginx服务..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} @"
# 创建软链接
ln -sf /etc/nginx/sites-available/tongxin-peizhen /etc/nginx/sites-enabled/

# 测试配置
nginx -t

# 重启Nginx
systemctl restart nginx
systemctl enable nginx

echo '✅ Nginx配置完成'
"@

Write-Host ""
Write-Host "🎉 部署完成!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 访问信息:" -ForegroundColor Cyan
Write-Host "   地址: https://8.152.171.245:8080" -ForegroundColor White
Write-Host ""
