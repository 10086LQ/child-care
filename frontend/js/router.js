/**
 * 路由器 - 管理单页应用的页面切换
 */

class Router {
    constructor() {
        this.routes = new Map();
        this.currentPage = null;
        this.currentPath = null;
        this.container = null;

        // 公开路由（无需认证）
        this.publicRoutes = ['/login', '/register'];

        // 患儿专属路由
        this.patientRoutes = ['/emotional-healing', '/drawing-board', '/portfolio', '/family'];

        // 医生专属路由
        this.doctorRoutes = ['/doctor'];
    }

    init() {
        console.log('路由器初始化中...');

        this.container = document.getElementById('main-content');

        if (!this.container) {
            console.error('找不到主内容容器 #main-content');
            return;
        }

        // 监听浏览器前进/后退
        window.addEventListener('popstate', (event) => {
            const path = event.state?.path || '/';
            const params = event.state?.params || {};
            this.navigate(path, params, false);
        });

        // 监听页面内链接点击
        document.addEventListener('click', (event) => {
            const target = event.target.closest('[data-route]');
            if (target) {
                event.preventDefault();
                const path = target.getAttribute('data-route');
                this.navigate(path);
            }
        });

        // 加载初始路由
        const initialPath = window.location.pathname === '/' || window.location.pathname === '/index.html'
            ? '/'
            : window.location.pathname;

        this.navigate(initialPath, {}, false);

        console.log('路由器初始化完成!');
    }

    register(path, pageComponent) {
        if (!path || typeof path !== 'string') {
            console.error('路由路径必须是字符串');
            return;
        }

        if (!pageComponent) {
            console.error('页面组件不能为空');
            return;
        }

        this.routes.set(path, pageComponent);
        console.log(`路由已注册: ${path}`);
    }

    /**
     * 匹配路由并提取参数
     * 支持 /doctor/patient/:id/emotions 这种动态路由
     */
    matchRoute(path) {
        // 先尝试精确匹配
        if (this.routes.has(path)) {
            return { route: path, params: {}, component: this.routes.get(path) };
        }

        // 尝试动态匹配
        for (const [routePattern, component] of this.routes) {
            const params = this.extractParams(routePattern, path);
            if (params !== null) {
                return { route: routePattern, params, component };
            }
        }

        return null;
    }

    /**
     * 从路径中提取参数
     * 例如：routePattern = '/doctor/patient/:id/emotions'
     *      path = '/doctor/patient/123/emotions'
     *      返回 { id: '123' }
     */
    extractParams(routePattern, path) {
        const patternParts = routePattern.split('/');
        const pathParts = path.split('/');

        if (patternParts.length !== pathParts.length) {
            return null;
        }

        const params = {};
        for (let i = 0; i < patternParts.length; i++) {
            const patternPart = patternParts[i];
            const pathPart = pathParts[i];

            if (patternPart.startsWith(':')) {
                // 这是一个参数
                const paramName = patternPart.slice(1);
                params[paramName] = pathPart;
            } else if (patternPart !== pathPart) {
                // 不匹配
                return null;
            }
        }

        return params;
    }

    /**
     * 导航到指定页面
     */
    navigate(path, params = {}, addToHistory = true) {
        console.log(`导航到: ${path}`, params);

        // 匹配路由
        const matched = this.matchRoute(path);
        if (!matched) {
            // 静默处理不存在的路由，直接跳转首页
            console.log(`路由不存在: ${path}，跳转首页`);
            path = '/';
            const homeMatched = this.matchRoute(path);
            if (!homeMatched) {
                console.error('首页路由未注册!');
                return;
            }
        }

        const { route, params: extractedParams, component } = matched || { route: '/', params: {}, component: this.routes.get('/') };
        const finalParams = { ...extractedParams, ...params };

        // ========================================
        // 控制导航栏显示/隐藏
        // ========================================
        this.updateNavigationVisibility(path);

        // ========================================
        // 认证检查
        // ========================================
        if (!this.isPublicRoute(path)) {
            if (!window.authService || !authService.isAuthenticated()) {
                console.log('用户未登录，跳转到登录页');
                sessionStorage.setItem('redirect_after_login', path);
                this.navigate('/login', {}, addToHistory);
                return;
            }

            // 角色权限检查
            const userRole = authService.getUserRole();

            // 患儿专属路由检查
            if (this.isPatientRoute(path) && userRole !== 'patient' && userRole !== 'admin') {
                console.log('非患儿用户，拒绝访问');
                alert('此页面仅限患儿访问');
                return;
            }

            // 医生专属路由检查
            if (this.isDoctorRoute(path) && userRole !== 'doctor' && userRole !== 'admin') {
                console.log('非医生用户，拒绝访问');
                alert('此页面仅限医生访问');
                return;
            }
        }

        // 销毁当前页面
        if (this.currentPage && typeof this.currentPage.destroy === 'function') {
            this.currentPage.destroy();
        }

        // 清空容器
        if (this.container) {
            const isFirstHomeLoad = path === '/' && this.currentPath === null;
            const hasPrerenderedContent = this.container.querySelector('.home-page');

            if (!isFirstHomeLoad || !hasPrerenderedContent) {
                this.container.innerHTML = '';
            }
        }

        // 创建新页面实例
        try {
            if (typeof component === 'function') {
                if (component.prototype && component.prototype.constructor === component) {
                    this.currentPage = new component(this.container, finalParams);
                    if (typeof this.currentPage.render === 'function') {
                        const renderResult = this.currentPage.render();
                        if (renderResult instanceof Promise) {
                            renderResult.catch(error => {
                                console.error(`异步渲染失败: ${path}`, error);
                            });
                        }
                    }
                } else {
                    this.currentPage = component(this.container, finalParams);
                }
            }

            this.currentPath = path;

            if (addToHistory) {
                const state = { path, params: finalParams };
                const title = this._getPageTitle(path);
                window.history.pushState(state, title, path);
                document.title = title;
            }

            if (typeof EventBus !== 'undefined') {
                EventBus.emit('route:changed', { path, params: finalParams });
            }

            console.log(`页面已加载: ${path}`, finalParams);
        } catch (error) {
            console.error(`加载页面失败: ${path}`, error);
            if (path !== '/') {
                this.navigate('/', {}, addToHistory);
            }
        }
    }

    /**
     * 更新导航栏可见性
     * 患儿端和医生端导航栏互斥显示
     */
    updateNavigationVisibility(path) {
        const navigation = document.getElementById('navigation');
        const doctorNavigation = document.getElementById('doctor-navigation');

        // 判断是否为医生端路由
        const isDoctorRoute = path.startsWith('/doctor');
        // 判断是否为登录/注册页面
        const isAuthPage = path === '/login' || path === '/register';
        // 判断是否为个人信息页面（需要根据用户角色决定）
        const isProfilePage = path === '/profile';

        // 获取当前用户角色
        let isDoctorUser = false;
        if (window.authService && authService.isAuthenticated()) {
            const user = authService.getCurrentUser();
            isDoctorUser = user?.role === 'doctor' || user?.role === 'admin';
        }

        // 决定是否显示医生端导航栏
        const showDoctorNav = isDoctorRoute || (isProfilePage && isDoctorUser);

        // 控制患儿端导航栏
        if (navigation) {
            if (showDoctorNav || isAuthPage) {
                navigation.style.display = 'none';
            } else {
                navigation.style.display = '';
            }
        }

        // 控制医生端导航栏
        if (doctorNavigation) {
            if (showDoctorNav) {
                // 初始化医生端导航（如果尚未初始化）
                if (window.initDoctorNavigation) {
                    window.initDoctorNavigation();
                }
                // 显示医生端导航栏
                if (window.showDoctorNavigation) {
                    window.showDoctorNavigation();
                }
                // 更新当前活动状态
                if (window.updateDoctorNavigation) {
                    window.updateDoctorNavigation();
                }
            } else {
                // 隐藏医生端导航栏
                if (window.hideDoctorNavigation) {
                    window.hideDoctorNavigation();
                }
            }
        }
    }

    /**
     * 检查是否为公开路由
     */
    isPublicRoute(path) {
        return this.publicRoutes.includes(path) || path.startsWith('/login') || path.startsWith('/register');
    }

    /**
     * 检查是否为患儿专属路由
     */
    isPatientRoute(path) {
        return this.patientRoutes.some(route => path.startsWith(route));
    }

    /**
     * 检查是否为医生专属路由
     */
    isDoctorRoute(path) {
        // 医生路由：以 /doctor 开头的所有路由
        return path.startsWith('/doctor');
    }

    back() {
        window.history.back();
    }

    forward() {
        window.history.forward();
    }

    getCurrentRoute() {
        return {
            path: this.currentPath,
            params: window.history.state?.params || {}
        };
    }

    _getPageTitle(path) {
        const titles = {
            '/': '童心陪诊 - 首页',
            '/login': '童心陪诊 - 登录',
            '/register': '童心陪诊 - 注册',
            '/doctor': '童心陪诊 - 医生端',
            '/emotional-healing': '童心陪诊 - 情绪疗愈',
            '/gallery': '童心陪诊 - 画册导读',
            '/drawing-board': '童心陪诊 - 绘画板',
            '/portfolio': '童心陪诊 - 作品集',
            '/clinical': '童心陪诊 - 临床支持',
            '/family': '童心陪诊 - 家庭延伸'
        };
        return titles[path] || '童心陪诊';
    }
}

const router = new Router();
window.router = router;
export { router };
