# 童心陪诊生产环境部署脚本
# 服务器: 8.152.171.245:8080 (HTTPS)

$SERVER = "root@8.152.171.245"
$DEPLOY_PATH = "/var/www/tongxin-peizhen"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  童心陪诊 - 生产环境部署" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 步骤1: 安装服务器环境
Write-Host "[1/6] 安装Nginx和OpenSSL..." -ForegroundColor Yellow
ssh $SERVER "apt-get update && apt-get install -y nginx openssl"

# 步骤2: 创建SSL证书
Write-Host "[2/6] 生成SSL自签名证书..." -ForegroundColor Yellow
ssh $SERVER @'
mkdir -p /etc/nginx/ssl
if [ ! -f /etc/nginx/ssl/cert.pem ]; then
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout /etc/nginx/ssl/key.pem \
        -out /etc/nginx/ssl/cert.pem \
        -subj "/C=CN/ST=Beijing/L=Beijing/O=TongxinPeizhen/CN=8.152.171.245"
    echo "✅ SSL证书已生成"
else
    echo "✅ SSL证书已存在"
fi
'@

# 步骤3: 创建部署目录
Write-Host "[3/6] 创建部署目录..." -ForegroundColor Yellow
ssh $SERVER "mkdir -p $DEPLOY_PATH && rm -rf $DEPLOY_PATH/*"

# 步骤4: 上传构建文件
Write-Host "[4/6] 上传项目文件..." -ForegroundColor Yellow
scp -r dist/* ${SERVER}:${DEPLOY_PATH}/

# 步骤5: 配置Nginx
Write-Host "[5/6] 配置Nginx..." -ForegroundColor Yellow
scp deploy/nginx.conf ${SERVER}:/etc/nginx/sites-available/tongxin-peizhen

ssh $SERVER @'
# 创建软链接
ln -sf /etc/nginx/sites-available/tongxin-peizhen /etc/nginx/sites-enabled/tongxin-peizhen

# 删除默认站点(如果存在)
rm -f /etc/nginx/sites-enabled/default

# 测试Nginx配置
echo "测试Nginx配置..."
nginx -t
'@

# 步骤6: 重启Nginx
Write-Host "[6/6] 重启Nginx服务..." -ForegroundColor Yellow
ssh $SERVER "systemctl restart nginx && systemctl enable nginx"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🎉 部署成功!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "访问地址: https://8.152.171.245:8080" -ForegroundColor White
Write-Host ""
Write-Host "提示: 浏览器会提示证书不安全(因为是自签名证书)" -ForegroundColor Yellow
Write-Host "      点击'高级'然后'继续访问'即可" -ForegroundColor Yellow
Write-Host ""
