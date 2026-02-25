/**
 * 童心陪诊应用初始化
 */

// 导入所有依赖模块
import './config/oss-config.js';
import './config/bilibili-config.js';
import './utils/event-bus.js';
import './utils/base64.js';
import './utils/date.js';
import './utils/compatibility.js';
import './utils/privacy.js';
import './utils/performance.js';

import './services/storage.js';
import './services/drawing.js';
import './services/audio.js';
import './services/resource.js';
import './services/data-manager.js';

import './components/notification.js';
import './components/navigation.js';
import './components/image-viewer.js';
import './components/video-player.js';
import './components/bilibili-player.js';
import './components/canvas.js';
import './components/toolbar.js';
import './components/audio-recorder.js';

import { HomePage } from './pages/home.js';
import { GalleryPage } from './pages/gallery.js';
import { DrawingBoardPage } from './pages/drawing-board.js';
import { PortfolioPage } from './pages/portfolio.js';
import { ClinicalPage } from './pages/clinical.js';
import { FamilyPage } from './pages/family.js';
import { EmotionalHealingPage } from './pages/emotional-healing.js';

import './router.js';

// 检查浏览器兼容性
function checkBrowserCompatibility() {
    // 使用兼容性检查器
    const results = CompatibilityCheck.checkAll();
    
    // 记录兼容性信息到控制台
    CompatibilityCheck.logCompatibilityInfo();
    
    // 显示检查结果
    return CompatibilityCheck.showResults(results);
}

// 注册Service Worker (仅在生产环境)
async function registerServiceWorker() {
    // 开发环境禁用 Service Worker,避免缓存问题
    const isDev = import.meta.env.DEV;
    
    if (isDev) {
        console.log('开发环境: Service Worker 已禁用,确保热重载正常工作');
        
        // 如果之前注册过,注销它
        if ('serviceWorker' in navigator) {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (const registration of registrations) {
                await registration.unregister();
                console.log('已注销旧的 Service Worker');
            }
        }
        return;
    }
    
    // 生产环境才注册 Service Worker
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        try {
            const registration = await navigator.serviceWorker.register('/service-worker.js');
            console.log('Service Worker 注册成功:', registration.scope);
            
            // 监听更新
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                console.log('发现新的 Service Worker');
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'activated') {
                        console.log('新的 Service Worker 已激活');
                    }
                });
            });
        } catch (error) {
            console.error('Service Worker 注册失败:', error);
        }
    } else {
        console.log('当前环境不支持 Service Worker (需要 HTTPS 或 localhost)');
    }
}

// 应用初始化
document.addEventListener('DOMContentLoaded', async () => {
    console.log('童心陪诊应用启动中...');
    
    // 注册Service Worker(用于缓存和性能优化)
    registerServiceWorker();
    
    // 检查浏览器兼容性
    if (!checkBrowserCompatibility()) {
        return;
    }
    
    // 显示隐私说明(首次使用)
    try {
        await Privacy.checkAndShow();
    } catch (error) {
        console.error('隐私说明显示失败:', error);
    }
    
    // 注册所有路由
    if (typeof router !== 'undefined') {
        // 注册首页
        router.register('/', HomePage);
        
        // 注册情绪疗愈页面
        if (typeof EmotionalHealingPage !== 'undefined') {
            router.register('/emotional-healing', EmotionalHealingPage);
        }
        
        // 注册画册导读页面
        router.register('/gallery', GalleryPage);
        
        // 注册绘画板页面
        router.register('/drawing-board', DrawingBoardPage);
        
        // 注册作品集页面
        if (typeof PortfolioPage !== 'undefined') {
            router.register('/portfolio', PortfolioPage);
        }
        
        // 注册临床支持页面(第二阶段)
        if (typeof ClinicalPage !== 'undefined') {
            router.register('/clinical', ClinicalPage);
        }
        
        // 注册家庭延伸页面(第二阶段)
        if (typeof FamilyPage !== 'undefined') {
            router.register('/family', FamilyPage);
        }
        
        // 初始化路由器
        router.init();
    } else {
        console.error('路由器未定义!');
    }
    
    console.log('童心陪诊应用已启动!');
});
