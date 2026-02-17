/**
 * 批量上传视频到阿里云 OSS
 * 使用方法: node upload-to-oss.js
 */

const fs = require('fs');
const path = require('path');

// ========================================
// 配置区 - 请填写你的 OSS 信息
// ========================================

const config = {
  // 阿里云 AccessKey (在阿里云控制台获取)
  accessKeyId: '你的AccessKeyId',
  accessKeySecret: '你的AccessKeySecret',
  
  // Bucket 信息
  bucket: 'tongxin-peizhen-videos',
  region: 'oss-cn-hangzhou',
  
  // 本地视频文件夹
  localVideoPath: './童心画语视频',
  
  // OSS 上的存储路径
  ossVideoPath: 'videos/'
};

// ========================================
// 主程序
// ========================================

async function main() {
  console.log('========================================');
  console.log('阿里云 OSS 视频上传工具');
  console.log('========================================\n');

  // 检查配置
  if (config.accessKeyId === '你的AccessKeyId') {
    console.error('❌ 错误: 请先配置 AccessKey!');
    console.log('\n请按以下步骤操作:');
    console.log('1. 打开 upload-to-oss.js 文件');
    console.log('2. 填写你的 accessKeyId 和 accessKeySecret');
    console.log('3. 在阿里云控制台获取: https://ram.console.aliyun.com/manage/ak');
    process.exit(1);
  }

  // 检查是否安装了 ali-oss
  try {
    require.resolve('ali-oss');
  } catch (e) {
    console.log('正在安装 ali-oss 依赖...');
    const { execSync } = require('child_process');
    execSync('npm install ali-oss', { stdio: 'inherit' });
    console.log('✅ 依赖安装完成\n');
  }

  const OSS = require('ali-oss');

  // 创建 OSS 客户端
  const client = new OSS({
    region: config.region,
    accessKeyId: config.accessKeyId,
    accessKeySecret: config.accessKeySecret,
    bucket: config.bucket
  });

  console.log('✅ OSS 客户端初始化成功');
  console.log(`📦 Bucket: ${config.bucket}`);
  console.log(`🌍 Region: ${config.region}\n`);

  // 获取视频文件列表
  const videoFiles = fs.readdirSync(config.localVideoPath)
    .filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.mp4', '.avi', '.mov', '.wmv'].includes(ext);
    });

  if (videoFiles.length === 0) {
    console.log('❌ 未找到视频文件');
    process.exit(1);
  }

  console.log(`📹 找到 ${videoFiles.length} 个视频文件:\n`);
  videoFiles.forEach((file, index) => {
    const filePath = path.join(config.localVideoPath, file);
    const size = (fs.statSync(filePath).size / 1024 / 1024).toFixed(2);
    console.log(`${index + 1}. ${file} (${size} MB)`);
  });

  console.log('\n开始上传...\n');

  // 上传进度
  let successCount = 0;
  let failCount = 0;

  // 逐个上传
  for (let i = 0; i < videoFiles.length; i++) {
    const file = videoFiles[i];
    const localPath = path.join(config.localVideoPath, file);
    const ossPath = config.ossVideoPath + file;

    try {
      console.log(`[${i + 1}/${videoFiles.length}] 上传中: ${file}`);
      
      // 上传文件
      const result = await client.put(ossPath, localPath, {
        // 设置文件访问权限为公共读
        headers: {
          'x-oss-object-acl': 'public-read'
        },
        // 显示上传进度
        progress: (p) => {
          process.stdout.write(`\r进度: ${(p * 100).toFixed(2)}%`);
        }
      });

      console.log(`\n✅ 上传成功!`);
      console.log(`   URL: ${result.url}\n`);
      successCount++;

    } catch (error) {
      console.log(`\n❌ 上传失败: ${error.message}\n`);
      failCount++;
    }
  }

  // 上传完成
  console.log('========================================');
  console.log('上传完成!');
  console.log('========================================');
  console.log(`✅ 成功: ${successCount} 个`);
  console.log(`❌ 失败: ${failCount} 个`);
  console.log('\n视频访问地址格式:');
  console.log(`https://${config.bucket}.${config.region}.aliyuncs.com/${config.ossVideoPath}文件名.mp4`);
  console.log('\n下一步:');
  console.log('1. 打开 js/config/oss-config.js');
  console.log('2. 填写你的 OSS 配置');
  console.log('3. 部署网站到 Vercel');
}

// 运行
main().catch(error => {
  console.error('❌ 发生错误:', error);
  process.exit(1);
});
