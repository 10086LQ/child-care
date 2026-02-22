/**
 * 路由器 - 管理单页应用的页面切换
 */

class Router {
    constructor() {
        // 路由映射表: path -> pageComponent
        this.routes = new Map();
        // 当前页面实例
        this.currentPage = null;
        // 当前路由路径
        this.currentPath = null;
        // 主内容容器
        this.container = null;
    }

    /**
     * 初始化路由器
     */
    init() {
        console.log('路由器初始化中...');
        
        // 获取主内容容器
        this.container = document.getElementById('main-content');
        
        if (!this.container) {
            console.error('找不到主内容容器 #main-content');
            return;
        }
        
        // 监听浏览器前进/后退按钮
        window.addEventListener('popstate', (event) => {
            const path = event.state?.path || '/';
            const params = event.state?.params || {};
            this.navigate(path, params, false); // false表示不添加历史记录
        });
        
        // 监听页面内链接点击
        document.addEventListener('click', (event) => {
            // 检查是否点击了带有 data-route 属性的元素
            const target = event.target.closest('[data-route]');
            if (target) {
                event.preventDefault();
                const path = target.getAttribute('data-route');
                
                // 从 href 中解析查询参数
                const href = target.getAttribute('href');
                let params = {};
                if (href && href.includes('?')) {
                    const urlParams = new URLSearchParams(href.split('?')[1]);
                    urlParams.forEach((value, key) => {
                        params[key] = value;
                    });
                }
                
                this.navigate(path, params);
            }
        });
        
        // 加载初始路由
        const initialPath = window.location.pathname === '/' || window.location.pathname === '/index.html' 
            ? '/' 
            : window.location.pathname;
        this.navigate(initialPath, {}, false);
        
        console.log('路由器初始化完成!');
    }

    /**
     * 注册路由
     * @param {string} path - 路由路径
     * @param {Function} pageComponent - 页面组件类或渲染函数
     */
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
     * 导航到指定页面
     * @param {string} path - 目标路径
     * @param {Object} params - 路由参数
     * @param {boolean} addToHistory - 是否添加到浏览器历史记录
     */
    navigate(path, params = {}, addToHistory = true) {
        console.log(`导航到: ${path}`, params);
        
        // 检查路由是否存在
        if (!this.routes.has(path)) {
            console.warn(`路由不存在: ${path}, 导航到首页`);
            path = '/';
            if (!this.routes.has(path)) {
                console.error('首页路由未注册!');
                return;
            }
        }
        
        // 销毁当前页面
        if (this.currentPage && typeof this.currentPage.destroy === 'function') {
            this.currentPage.destroy();
        }
        
        // 清空容器 - 但首页首次加载时保留预渲染内容
        if (this.container) {
            // 如果是首页且是首次加载(currentPath为null),检查是否已有预渲染内容
            const isFirstHomeLoad = path === '/' && this.currentPath === null;
            const hasPrerenderedContent = this.container.querySelector('.home-page');
            
            // 只有在非首次首页加载,或者没有预渲染内容时才清空
            if (!isFirstHomeLoad || !hasPrerenderedContent) {
                this.container.innerHTML = '';
            }
        }
        
        // 获取页面组件
        const PageComponent = this.routes.get(path);
        
        // 创建新页面实例
        try {
            if (typeof PageComponent === 'function') {
                // 如果是类,实例化它
                if (PageComponent.prototype && PageComponent.prototype.constructor === PageComponent) {
                    this.currentPage = new PageComponent(this.container, params);
                    // 如果有render方法,调用它
                    if (typeof this.currentPage.render === 'function') {
                        this.currentPage.render();
                    }
                } else {
                    // 如果是普通函数,直接调用
                    this.currentPage = PageComponent(this.container, params);
                }
            }
            
            // 更新当前路径
            this.currentPath = path;
            
            // 添加到浏览器历史记录
            if (addToHistory) {
                const state = { path, params };
                const title = this._getPageTitle(path);
                window.history.pushState(state, title, path);
                document.title = title;
            }
            
            // 触发路由变化事件
            if (typeof EventBus !== 'undefined') {
                EventBus.emit('route:changed', { path, params });
            }
            
            console.log(`页面已加载: ${path}`);
        } catch (error) {
            console.error(`加载页面失败: ${path}`, error);
            // 如果不是首页,尝试导航到首页
            if (path !== '/') {
                this.navigate('/', {}, addToHistory);
            }
        }
    }

    /**
     * 返回上一页
     */
    back() {
        window.history.back();
    }

    /**
     * 前进到下一页
     */
    forward() {
        window.history.forward();
    }

    /**
     * 获取当前路由信息
     * @returns {Object} 当前路由的路径和参数
     */
    getCurrentRoute() {
        return {
            path: this.currentPath,
            params: window.history.state?.params || {}
        };
    }

    /**
     * 获取页面标题
     * @private
     * @param {string} path - 路由路径
     * @returns {string} 页面标题
     */
    _getPageTitle(path) {
        const titles = {
            '/': '童心陪诊 - 首页',
            '/emotion-healing': '童心陪诊 - 情绪疗愈',
            '/clinical': '童心陪诊 - 临床支持',
            '/family': '童心陪诊 - 家庭延伸'
        };
        return titles[path] || '童心陪诊';
    }
}

// 创建全局路由器实例
const router = new Router();

// 导出供其他模块使用
window.router = router;
export { router };
