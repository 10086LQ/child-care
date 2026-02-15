/**
 * 导航组件 - 主导航栏
 * 需求: 7.1, 7.3, 7.4, 7.5
 */

class Navigation {
    constructor() {
        this.container = document.getElementById('navigation');
        this.currentPath = '/';
        this.isMobileMenuOpen = false;
        
        // 导航菜单项配置
        this.menuItems = [
            { path: '/', label: '🏠 首页', icon: '🏠' },
            { path: '/gallery', label: '📖 画册导读', icon: '📖' },
            { path: '/drawing-board', label: '🎨 绘画板', icon: '🎨' },
            { path: '/clinical', label: '🏥 临床支持', icon: '🏥' },
            { path: '/family', label: '👨‍👩‍👧 家庭延伸', icon: '👨‍👩‍👧' }
        ];
    }

    /**
     * 初始化导航组件
     */
    init() {
        if (!this.container) {
            console.error('导航容器未找到');
            return;
        }

        // 渲染导航栏
        this.render();

        // 监听路由变化事件
        if (typeof EventBus !== 'undefined') {
            EventBus.on('route:changed', (data) => {
                this.updateActiveState(data.path);
            });
        }

        // 监听窗口大小变化
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        console.log('导航组件已初始化');
    }

    /**
     * 渲染导航栏
     */
    render() {
        this.container.innerHTML = `
            <nav class="navigation">
                <!-- Logo和返回首页按钮 -->
                <div class="navigation-logo" data-route="/">
                    <span class="logo-icon">🌈</span>
                    <span class="logo-text">童心陪诊</span>
                </div>

                <!-- 桌面端导航菜单 -->
                <ul class="navigation-menu desktop-menu">
                    ${this.renderMenuItems()}
                </ul>

                <!-- 移动端汉堡菜单按钮 -->
                <button class="hamburger-menu" aria-label="菜单">
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                </button>

                <!-- 移动端导航菜单 -->
                <div class="mobile-menu-overlay">
                    <div class="mobile-menu">
                        <button class="mobile-menu-close" aria-label="关闭菜单">✕</button>
                        <ul class="navigation-menu">
                            ${this.renderMenuItems()}
                        </ul>
                    </div>
                </div>
            </nav>
        `;

        // 绑定事件
        this.bindEvents();

        // 更新当前活动状态
        this.updateActiveState(this.currentPath);
    }

    /**
     * 渲染菜单项
     */
    renderMenuItems() {
        return this.menuItems.map(item => `
            <li class="navigation-item" data-route="${item.path}">
                <span class="nav-icon">${item.icon}</span>
                <span class="nav-label">${item.label.replace(item.icon + ' ', '')}</span>
            </li>
        `).join('');
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // Logo点击事件 - 返回首页
        const logo = this.container.querySelector('.navigation-logo');
        if (logo) {
            logo.addEventListener('click', (e) => {
                e.preventDefault();
                if (typeof router !== 'undefined') {
                    router.navigate('/');
                }
                this.closeMobileMenu();
            });
        }

        // 菜单项点击事件
        const menuItems = this.container.querySelectorAll('.navigation-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const path = item.getAttribute('data-route');
                if (typeof router !== 'undefined') {
                    router.navigate(path);
                }
                this.closeMobileMenu();
            });
        });

        // 汉堡菜单按钮点击事件
        const hamburger = this.container.querySelector('.hamburger-menu');
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // 移动端菜单关闭按钮
        const closeBtn = this.container.querySelector('.mobile-menu-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        }

        // 点击遮罩层关闭菜单
        const overlay = this.container.querySelector('.mobile-menu-overlay');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeMobileMenu();
                }
            });
        }
    }

    /**
     * 更新当前活动状态
     * @param {string} path - 当前路径
     */
    updateActiveState(path) {
        this.currentPath = path;

        // 移除所有活动状态
        const allItems = this.container.querySelectorAll('.navigation-item');
        allItems.forEach(item => {
            item.classList.remove('active');
        });

        // 添加当前路径的活动状态
        const activeItems = this.container.querySelectorAll(`[data-route="${path}"]`);
        activeItems.forEach(item => {
            if (item.classList.contains('navigation-item')) {
                item.classList.add('active');
            }
        });
    }

    /**
     * 切换移动端菜单
     */
    toggleMobileMenu() {
        this.isMobileMenuOpen = !this.isMobileMenuOpen;
        const overlay = this.container.querySelector('.mobile-menu-overlay');
        const hamburger = this.container.querySelector('.hamburger-menu');
        
        if (overlay) {
            if (this.isMobileMenuOpen) {
                overlay.classList.add('active');
                document.body.style.overflow = 'hidden'; // 防止背景滚动
            } else {
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        }

        if (hamburger) {
            hamburger.classList.toggle('active', this.isMobileMenuOpen);
        }
    }

    /**
     * 关闭移动端菜单
     */
    closeMobileMenu() {
        if (this.isMobileMenuOpen) {
            this.toggleMobileMenu();
        }
    }

    /**
     * 处理窗口大小变化
     */
    handleResize() {
        // 如果从移动端切换到桌面端,关闭移动菜单
        if (window.innerWidth > 768 && this.isMobileMenuOpen) {
            this.closeMobileMenu();
        }
    }

    /**
     * 销毁组件
     */
    destroy() {
        // 移除事件监听器
        window.removeEventListener('resize', this.handleResize);
        
        // 清空容器
        if (this.container) {
            this.container.innerHTML = '';
        }

        console.log('导航组件已销毁');
    }
}

// 创建全局导航实例并初始化
document.addEventListener('DOMContentLoaded', () => {
    const navigation = new Navigation();
    navigation.init();
});

// 导出供其他模块使用
export { Navigation };
