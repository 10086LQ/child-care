import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

console.log('🚀 开始优化构建流程...\n');

// 步骤1: 优化图片
console.log('📸 步骤 1/3: 优化图片资源...');
try {
    execSync('npm run optimize:images', { 
        cwd: rootDir, 
        stdio: 'inherit' 
    });
    console.log('✅ 图片优化完成\n');
} catch (error) {
    console.error('❌ 图片优化失败:', error.message);
    process.exit(1);
}

// 步骤2: 构建项目
console.log('🔨 步骤 2/3: 构建项目...');
try {
    execSync('npm run build', { 
        cwd: rootDir, 
        stdio: 'inherit' 
    });
    console.log('✅ 项目构建完成\n');
} catch (error) {
    console.error('❌ 项目构建失败:', error.message);
    process.exit(1);
}

// 步骤3: 分析构建结果
console.log('📊 步骤 3/3: 分析构建结果...');
const distDir = path.join(rootDir, 'dist');

if (fs.existsSync(distDir)) {
    const stats = getDirectorySize(distDir);
    console.log('\n构建统计:');
    console.log(`  输出目录: dist/`);
    console.log(`  总大小: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  文件数量: ${stats.files}`);
    console.log('\n✨ 优化构建完成！');
    console.log('\n💡 提示: 可以使用 npm run preview 预览构建结果');
} else {
    console.error('❌ 构建目录不存在');
    process.exit(1);
}

/**
 * 获取目录大小
 * @param {string} dirPath - 目录路径
 * @returns {{size: number, files: number}} 大小和文件数量
 */
function getDirectorySize(dirPath) {
    let totalSize = 0;
    let fileCount = 0;

    function traverse(currentPath) {
        const items = fs.readdirSync(currentPath);
        
        items.forEach(item => {
            const itemPath = path.join(currentPath, item);
            const stats = fs.statSync(itemPath);
            
            if (stats.isDirectory()) {
                traverse(itemPath);
            } else {
                totalSize += stats.size;
                fileCount++;
            }
        });
    }

    traverse(dirPath);
    return { size: totalSize, files: fileCount };
}
