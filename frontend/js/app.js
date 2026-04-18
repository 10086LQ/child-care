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
import './utils/performance.js';

import './services/storage.js';
import './services/drawing.js';
import './services/audio.js';
import './services/resource.js';
import './services/data-manager.js';
import './services/auth.js'; // 认证服务

import './components/notification.js';
import './components/navigation.js'; // 导航组件（会注册 window.initNavigation 和 window.updateNavigation）
import './components/doctor-navigation.js'; // 医生端导航组件
import './components/image-viewer.js';
import './components/video-player.js';
import './components/bilibili-player.js';
import './components/canvas.js';
import './components/toolbar.js';
import './components/audio-recorder.js';
import './components/therapy-dialog.js'; // AI疗愈对话组件

import { HomePage } from './pages/home.js';
import { GalleryPage } from './pages/gallery.js';
import { DrawingBoardPage } from './pages/drawing-board.js';
import { PortfolioPage } from './pages/portfolio.js';
import { ClinicalPage } from './pages/clinical.js';
import { FamilyPage } from './pages/family.js';
import { EmotionalHealingPage } from './pages/emotional-healing.js';
import { AuthPage } from './pages/auth.js';
import { ProfilePage } from './pages/profile.js';
import { DoctorPage } from './pages/doctor.js';
import { PatientManagementPage } from './pages/patient-management.js';
import { AssessmentRecordsPage } from './pages/assessment-records.js';
import { EmotionTrackingPage } from './pages/emotion-tracking.js';
import { PatientEmotionDetailPage } from './pages/patient-emotion-detail.js';
import { DoctorTaskManagementPage } from './pages/doctor-task-management.js';
import { DoctorTaskReviewPage } from './pages/doctor-task-review.js';
import { DoctorTaskCreatePage } from './pages/doctor-task-create.js';
import { DoctorResourceManagementPage } from './pages/doctor-resource-management.js';
import { DoctorMessagesPage } from './pages/doctor-messages.js';
import { DoctorTherapyLogPage } from './pages/doctor-therapy-log.js';

import './router.js';

// 检查浏览器兼容性
function checkBrowserCompatibility() {
    const results = CompatibilityCheck.checkAll();
    CompatibilityCheck.logCompatibilityInfo();
    return CompatibilityCheck.showResults(results);
}

// 注册Service Worker (仅在生产环境)
async function registerServiceWorker() {
    const isDev = import.meta.env.DEV;

    if (isDev) {
        console.log('开发环境: Service Worker 已禁用');

        if ('serviceWorker' in navigator) {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (const registration of registrations) {
                await registration.unregister();
            }
        }
        return;
    }

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
        try {
            const registration = await navigator.serviceWorker.register('/service-worker.js');
            console.log('Service Worker 注册成功:', registration.scope);
        } catch (error) {
            console.error('Service Worker 注册失败:', error);
        }
    }
}

// 应用初始化
document.addEventListener('DOMContentLoaded', async () => {
    console.log('童心陪诊应用启动中...');

    // 注册Service Worker
    registerServiceWorker();

    // 检查浏览器兼容性
    if (!checkBrowserCompatibility()) {
        return;
    }

    // ========================================
    // 第一步：初始化导航组件（必须在其他组件之前）
    // ========================================
    if (window.initNavigation) {
        window.initNavigation();
        console.log('导航组件初始化完成');
    }

    // ========================================
    // 第二步：注册所有路由
    // ========================================
    if (typeof router !== 'undefined') {
        // 登录/注册页面（无需认证）
        router.register('/login', AuthPage);

        // 首页
        router.register('/', HomePage);

        // 情绪疗愈页面
        if (typeof EmotionalHealingPage !== 'undefined') {
            router.register('/emotional-healing', EmotionalHealingPage);
        }

        // 画册导读页面
        router.register('/gallery', GalleryPage);

        // 画册详情页面（带解锁功能）
        if (typeof GalleryDetailPage !== 'undefined') {
            router.register('/gallery/:id', GalleryDetailPage);
        }

        // 绘画板页面
        router.register('/drawing-board', DrawingBoardPage);

        // 作品集页面
        if (typeof PortfolioPage !== 'undefined') {
            router.register('/portfolio', PortfolioPage);
        }

        // 临床支持页面
        if (typeof ClinicalPage !== 'undefined') {
            router.register('/clinical', ClinicalPage);
        }

        // 家庭延伸页面
        if (typeof FamilyPage !== 'undefined') {
            router.register('/family', FamilyPage);
        }

        // 个人中心页面
        router.register('/profile', ProfilePage);

        // 医生端页面（仅医生可访问）
        router.register('/doctor', DoctorPage);

        // 患者管理页面（仅医生可访问）
        router.register('/doctor/patients', PatientManagementPage);

        // 评估记录页面（仅医生可访问）
        router.register('/doctor/assessments', AssessmentRecordsPage);

        // 情绪追踪页面（仅医生可访问）
        router.register('/doctor/emotions', EmotionTrackingPage);

        // 患者情绪详情页面（仅医生可访问）
        router.register('/doctor/patient/:id/emotions', PatientEmotionDetailPage);

        // 医生任务管理页面（仅医生可访问）
        router.register('/doctor/tasks', DoctorTaskManagementPage);

        // 医生发布新任务页面（仅医生可访问）
        router.register('/doctor/tasks/create', DoctorTaskCreatePage);

        // 医生任务批阅页面（仅医生可访问）
        router.register('/doctor/tasks/review/:id', DoctorTaskReviewPage);

        // 医生资源管理页面（仅医生可访问）
        if (typeof DoctorResourceManagementPage !== 'undefined') {
            router.register('/doctor/resources', DoctorResourceManagementPage);
        }

        // 医生家庭沟通页面（仅医生可访问）
        router.register('/doctor/messages', DoctorMessagesPage);

        // 医生疗愈日志页面（仅医生可访问）
        if (typeof DoctorTherapyLogPage !== 'undefined') {
            router.register('/doctor/therapy-log', DoctorTherapyLogPage);
        }

        // 初始化路由器
        router.init();

        // ========================================
        // 第三步：检查认证状态并更新导航
        // ========================================
        if (authService.isAuthenticated()) {
            console.log('用户已登录:', authService.getCurrentUser());
            // 直接更新导航，不通过事件
            if (window.updateNavigation) {
                window.updateNavigation(authService.getCurrentUser());
            }
        }
    } else {
        console.error('路由器未定义!');
    }

    console.log('童心陪诊应用已启动!');
});
