import imagemin from 'imagemin';
import imageminMozjpeg from 'imagemin-mozjpeg';
import imageminPngquant from 'imagemin-pngquant';
import imageminSvgo from 'imagemin-svgo';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// 需要优化的目录
const imageDirs = ['picture', 'assets', 'cover', 'stamp', 'sticker'];

console.log('🖼️  开始优化图片...\n');

// 统计信息
let totalOriginalSize = 0;
let totalOptimizedSize = 0;
let fileCount = 0;

async function optimizeDirectory(dir) {
  const inputPath = join(rootDir, dir);
  const outputPath = join(rootDir, dir);

  // 检查目录是否存在
  if (!fs.existsSync(inputPath)) {
    console.log(`⚠️  目录不存在: ${dir}`);
    return;
  }

  console.log(`📁 处理目录: ${dir}`);

  try {
    // 获取原始文件大小
    const files = fs.readdirSync(inputPath, { recursive: true });
    files.forEach(file => {
      const filePath = join(inputPath, file);
      if (fs.statSync(filePath).isFile() && /\.(jpg|jpeg|png|svg)$/i.test(file)) {
        totalOriginalSize += fs.statSync(filePath).size;
        fileCount++;
      }
    });

    // 压缩图片
    const result = await imagemin([`${inputPath}/**/*.{jpg,jpeg,png,svg}`], {
      destination: outputPath,
      plugins: [
        imageminMozjpeg({ quality: 75 }),
        imageminPngquant({ quality: [0.65, 0.8] }),
        imageminSvgo({
          plugins: [
            { name: 'removeViewBox', active: false },
            { name: 'removeEmptyAttrs', active: true },
          ],
        }),
      ],
    });

    // 计算优化后的大小
    result.forEach(file => {
      totalOptimizedSize += file.data.length;
    });

    console.log(`✅ ${dir} 完成 (${result.length} 个文件)\n`);
  } catch (error) {
    console.error(`❌ 处理 ${dir} 时出错:`, error.message);
  }
}

// 优化所有目录
async function optimizeAll() {
  for (const dir of imageDirs) {
    await optimizeDirectory(dir);
  }

  // 输出统计信息
  const savedSize = totalOriginalSize - totalOptimizedSize;
  const savedPercent = ((savedSize / totalOriginalSize) * 100).toFixed(2);

  console.log('\n📊 优化统计:');
  console.log(`   文件数量: ${fileCount}`);
  console.log(`   原始大小: ${(totalOriginalSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   优化后: ${(totalOptimizedSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   节省: ${(savedSize / 1024 / 1024).toFixed(2)} MB (${savedPercent}%)`);
  console.log('\n✨ 图片优化完成！');
}

optimizeAll().catch(console.error);
