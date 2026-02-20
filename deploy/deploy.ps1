# 童心陪诊部署脚本 (Windows PowerShell版本)
# 服务器: 8.152.171.245
# 端口: 8080 (HTTPS)

$SERVER_IP = "8.152.171.245"
$SERVER_USER = "root"
$DEPLOY_PATH = "/var/www/tongxin-peizhen"
$NGINX_CONF = "/etc/nginx/sites-available/tongxin-peizhen"
$SSL_DIR = "/etc/nginx/ssl"

Write-Host "🚀 开始部署童心陪诊应用..." -ForegroundColor Green

# 检查SSH连接
Write-Host "🔌 测试服务器连接..." -ForegroundColor Yellow
$testConnection = ssh -o ConnectTimeout=5 ${SERVER_USER}@${SERVER_IP} "echo 'connected'" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 无法连接到服务器,请检查:" -ForegroundColor Red
    Write-Host "   1. 服务器IP是否正确" -ForegroundColor Red
    Write-Host "   2. SSH服务是否运行" -ForegroundColor Red
    Write-Host "   3. 防火墙是否允许SSH(22端口)" -ForegroundColor Red
    exit 1
}
Write-Host "✅ 服务器连接成功" -ForegroundColor Green

# 1. 检查并安装Nginx
Write-Host "`n📦 检查Nginx安装状态..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} @"
if ! command -v nginx &> /dev/null; then
    echo '安装Nginx...'
    apt-get update
    apt-get install -y nginx
fi
echo '✅ Nginx已就绪'
"@

# 2. 创建SSL自签名证书
Write-Host "`n🔐 生成SSL证书..." -ForegroundColor Yellow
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
Write-Host "`n📁 创建部署目录..." -ForegroundColor Yellow
ssh ${SERVER_USER}@${SERVER_IP} "mkdir -p ${DEPLOY_PATH}"

# 4. 上传构建文件
Write-Host "`n📤 上传项目文件..." -ForegroundColor Yellow
scp -r dist/* ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/

# 5. 上传Nginx配置
Write-Host "`n⚙️  配置Nginx..." -ForegroundColor Yellow
scp deploy/nginx.conf ${SERVER_USER}@${SERVER_IP}:${NGINX_CONF}

# 6. 启用站点并重启Nginx
Write-Host "`n🔄 重启Nginx服务..." -ForegroundColor Yellow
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

Write-Host "`n`n🎉 部署完成!" -ForegroundColor Green
Write-Host "`n📋 访问信息:" -ForegroundColor Cyan
Write-Host "   地址: https://8.152.171.245:8080" -ForegroundColor White
Write-Host "   注意: 请在服务器防火墙放行8080端口" -ForegroundColor Yellow
Write-Host "`n🔧 防火墙配置命令:" -ForegroundColor Cyan
Write-Host "   ufw allow 8080/tcp" -ForegroundColor White
Write-Host "   或" -ForegroundColor White
Write-Host "   iptables -A INPUT -p tcp --dport 8080 -j ACCEPT" -ForegroundColor White
Write-Host ""
