/**
 * 导航组件 - 主导航栏
 * 需求: 7.1, 7.3, 7.4, 7.5
 */

class Navigation {
    constructor() {
        this.container = document.getElementById('navigation');
        this.currentPath = '/';
        this.isMobileMenuOpen = false;
        this.initialized = false;
        this.totalFlowers = 0; // 小红花总数

        // 基础导航菜单项配置（所有用户可见）
        this.baseMenuItems = [
            { path: '/', label: '🏠 首页', icon: '🏠' },
            { path: '/emotional-healing', label: '💝 情绪疗愈', icon: '💝' },
            { path: '/clinical', label: '🏥 临床支持', icon: '🏥' },
            { path: '/family', label: '👨‍👩‍👧 家庭延伸', icon: '👨‍👩‍👧' }
        ];

        // 当前菜单项
        this.menuItems = [...this.baseMenuItems];
    }

    /**
     * 初始化导航组件
     */
    init() {
        if (this.initialized) return; // 防止重复初始化

        if (!this.container) {
            console.error('导航容器未找到');
            return;
        }

        this.initialized = true;

        // 设置菜单项
        this.menuItems = [...this.baseMenuItems];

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

        // 监听头像更新事件（上传头像后触发）
        window.addEventListener('avatar:updated', (e) => {
            this.updateAvatarDisplay(e.detail?.avatar_url);
        });

        // 监听登录事件（登录后更新用户信息）
        window.addEventListener('auth:login', (e) => {
            this.updateUserAvatar(e.detail?.user);
            this.loadFlowersCount(); // 登录后加载小红花数量
        });

        // 初始化用户头像
        this.updateUserAvatar();

        // 加载小红花数量
        this.loadFlowersCount();

        console.log('导航组件已初始化');
    }

    /**
     * 渲染导航栏
     */
    render() {
        // 渲染导航栏主体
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

                <!-- 用户信息区域 - 视觉容器 -->
                <div class="user-info-group">
                    <!-- 小红花显示区域 -->
                    <div class="flowers-display" id="flowersDisplay" style="display: none;">
                        <span class="flowers-icon"></span>
                        <span class="flowers-count" id="flowersCount">0</span>
                    </div>

                    <!-- 用户头像区域 -->
                    <div class="user-avatar-container" id="userAvatarContainer">
                    <div class="user-avatar" id="userAvatar">
                        <span class="avatar-initial" id="avatarInitial">?</span>
                    </div>
                    <!-- 用户下拉菜单 -->
                    <div class="user-dropdown" id="userDropdown">
                        <div class="user-dropdown-header">
                            <div class="user-dropdown-avatar" id="dropdownAvatar">
                                <span class="avatar-initial" id="dropdownAvatarInitial">?</span>
                            </div>
                            <div class="user-dropdown-info">
                                <div class="user-dropdown-name" id="dropdownUserName">未登录</div>
                                <div class="user-dropdown-role" id="dropdownUserRole"></div>
                            </div>
                        </div>
                        <div class="user-dropdown-divider"></div>
                        <ul class="user-dropdown-menu">
                            <li class="user-dropdown-item" id="menuItemProfile">
                                <span class="dropdown-icon">👤</span>
                                <span>个人信息</span>
                            </li>
                            <li class="user-dropdown-item" id="menuItemLogout">
                                <span class="dropdown-icon">🚪</span>
                                <span>退出登录</span>
                            </li>
                        </ul>
                    </div>
                </div>
                </div>

                <!-- 移动端汉堡菜单按钮 -->
                <button class="hamburger-menu" id="hamburgerMenuBtn" aria-label="菜单">
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                </button>
            </nav>
        `;

        // 渲染移动端菜单到 body 级别（全屏覆盖）
        this.renderMobileMenu();

        // 绑定事件
        this.bindEvents();

        // 更新当前活动状态
        this.updateActiveState(this.currentPath);
    }

    /**
     * 渲染移动端菜单（body级别，全屏覆盖）
     */
    renderMobileMenu() {
        // 检查是否已存在移动端菜单
        let mobileMenuOverlay = document.getElementById('mobileMenuOverlay');

        if (!mobileMenuOverlay) {
            // 创建移动端菜单容器
            const menuContainer = document.createElement('div');
            menuContainer.id = 'mobileMenuOverlay';
            menuContainer.className = 'mobile-menu-overlay';
            menuContainer.innerHTML = `
                <div class="mobile-menu">
                    <button class="mobile-menu-close" aria-label="关闭菜单">✕</button>

                    <!-- 菜单项 -->
                    <ul class="navigation-menu mobile-navigation-menu">
                        ${this.renderMenuItems()}
                    </ul>

                    <!-- 底部操作区域 -->
                    <div class="mobile-menu-footer">
                        <div class="mobile-menu-item" id="mobileMenuItemProfile">
                            <span class="mobile-menu-icon">👤</span>
                            <span>个人信息</span>
                        </div>
                        <div class="mobile-menu-item" id="mobileMenuItemLogout">
                            <span class="mobile-menu-icon">🚪</span>
                            <span>退出登录</span>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(menuContainer);
            this.mobileMenuOverlay = menuContainer;
        } else {
            this.mobileMenuOverlay = mobileMenuOverlay;
        }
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

        // 桌面端菜单项点击事件
        const menuItems = this.container.querySelectorAll('.desktop-menu .navigation-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const path = item.getAttribute('data-route');
                if (typeof router !== 'undefined') {
                    router.navigate(path);
                }
            });
        });

        // 汉堡菜单按钮点击事件
        const hamburger = this.container.querySelector('#hamburgerMenuBtn');
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // 移动端菜单事件（在body级别）
        if (this.mobileMenuOverlay) {
            // 移动端菜单项点击
            const mobileMenuItems = this.mobileMenuOverlay.querySelectorAll('.mobile-navigation-menu .navigation-item');
            mobileMenuItems.forEach(item => {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    const path = item.getAttribute('data-route');
                    if (typeof router !== 'undefined') {
                        router.navigate(path);
                    }
                    this.closeMobileMenu();
                });
            });

            // 关闭按钮
            const closeBtn = this.mobileMenuOverlay.querySelector('.mobile-menu-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    this.closeMobileMenu();
                });
            }

            // 点击遮罩层关闭
            this.mobileMenuOverlay.addEventListener('click', (e) => {
                if (e.target === this.mobileMenuOverlay) {
                    this.closeMobileMenu();
                }
            });

            // 个人信息点击
            const mobileMenuItemProfile = this.mobileMenuOverlay.querySelector('#mobileMenuItemProfile');
            if (mobileMenuItemProfile) {
                mobileMenuItemProfile.addEventListener('click', () => {
                    this.showProfileModal();
                    this.closeMobileMenu();
                });
            }

            // 退出登录点击
            const mobileMenuItemLogout = this.mobileMenuOverlay.querySelector('#mobileMenuItemLogout');
            if (mobileMenuItemLogout) {
                mobileMenuItemLogout.addEventListener('click', () => {
                    this.handleLogout();
                    this.closeMobileMenu();
                });
            }
        }

        // 个人信息菜单项点击 - 桌面端
        const menuItemProfile = this.container.querySelector('#menuItemProfile');
        if (menuItemProfile) {
            menuItemProfile.addEventListener('click', () => {
                this.showProfileModal();
            });
        }

        // 退出登录菜单项点击 - 桌面端
        const menuItemLogout = this.container.querySelector('#menuItemLogout');
        if (menuItemLogout) {
            menuItemLogout.addEventListener('click', () => {
                this.handleLogout();
            });
        }
    }

    /**
     * 更新当前活动状态
     * @param {string} path - 当前路径
     */
    updateActiveState(path) {
        this.currentPath = path;

        // 移除桌面端菜单的活动状态
        const desktopItems = this.container.querySelectorAll('.desktop-menu .navigation-item');
        desktopItems.forEach(item => {
            item.classList.remove('active');
        });

        // 添加桌面端当前路径的活动状态
        const activeDesktopItems = this.container.querySelectorAll(`.desktop-menu [data-route="${path}"]`);
        activeDesktopItems.forEach(item => {
            if (item.classList.contains('navigation-item')) {
                item.classList.add('active');
            }
        });

        // 移动端菜单的活动状态
        if (this.mobileMenuOverlay) {
            const mobileItems = this.mobileMenuOverlay.querySelectorAll('.mobile-navigation-menu .navigation-item');
            mobileItems.forEach(item => {
                item.classList.remove('active');
            });

            // 添加移动端当前路径的活动状态
            const activeMobileItems = this.mobileMenuOverlay.querySelectorAll(`.mobile-navigation-menu [data-route="${path}"]`);
            activeMobileItems.forEach(item => {
                if (item.classList.contains('navigation-item')) {
                    item.classList.add('active');
                }
            });
        }
    }

    /**
     * 切换移动端菜单
     */
    toggleMobileMenu() {
        this.isMobileMenuOpen = !this.isMobileMenuOpen;
        const hamburger = this.container.querySelector('#hamburgerMenuBtn');

        if (this.mobileMenuOverlay) {
            if (this.isMobileMenuOpen) {
                this.mobileMenuOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            } else {
                this.mobileMenuOverlay.classList.remove('active');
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
        if (window.innerWidth > 768 && this.isMobileMenuOpen) {
            this.closeMobileMenu();
        }
    }

    /**
     * 更新用户头像显示
     * @param {Object} userData - 可选的用户数据
     */
    updateUserAvatar(userData) {
        // 获取用户数据：优先使用传入的数据
        let user = userData;

        // 如果没有传入数据，从 authService 获取
        if (!user && window.authService) {
            user = window.authService.getCurrentUser();
        }

        // 最后尝试从 localStorage 读取
        if (!user) {
            try {
                const userStr = localStorage.getItem('child_care_user');
                if (userStr) {
                    user = JSON.parse(userStr);
                }
            } catch (e) {
                console.error('解析用户数据失败:', e);
            }
        }

        // 获取 DOM 元素 - 桌面端
        const avatar = this.container.querySelector('#userAvatar');
        const avatarInitial = this.container.querySelector('#avatarInitial');
        const dropdownAvatar = this.container.querySelector('#dropdownAvatar');
        const dropdownAvatarInitial = this.container.querySelector('#dropdownAvatarInitial');
        const dropdownUserName = this.container.querySelector('#dropdownUserName');
        const dropdownUserRole = this.container.querySelector('#dropdownUserRole');
        const userAvatarContainer = this.container.querySelector('#userAvatarContainer');

        if (!user) {
            // 未登录状态
            if (avatarInitial) avatarInitial.textContent = '?';
            if (dropdownAvatarInitial) dropdownAvatarInitial.textContent = '?';
            if (dropdownUserName) dropdownUserName.textContent = '未登录';
            if (dropdownUserRole) dropdownUserRole.textContent = '';
            if (avatar) avatar.style.backgroundImage = '';
            if (dropdownAvatar) dropdownAvatar.style.backgroundImage = '';
            if (userAvatarContainer) userAvatarContainer.classList.add('not-logged-in');
            return;
        }

        // 已登录状态
        if (userAvatarContainer) userAvatarContainer.classList.remove('not-logged-in');

        // 获取用户名首字母
        const displayName = user.nickname || user.username || '';
        const initial = this.getInitial(displayName);

        // 更新头像显示 - 桌面端
        if (user.avatar_url) {
            const avatarUrl = user.avatar_url + '?t=' + Date.now();
            if (avatar) {
                avatar.style.backgroundImage = `url(${avatarUrl})`;
                avatar.classList.add('has-image');
            }
            if (avatarInitial) avatarInitial.style.display = 'none';
            if (dropdownAvatar) {
                dropdownAvatar.style.backgroundImage = `url(${avatarUrl})`;
                dropdownAvatar.classList.add('has-image');
            }
            if (dropdownAvatarInitial) dropdownAvatarInitial.style.display = 'none';
        } else {
            if (avatar) {
                avatar.style.backgroundImage = '';
                avatar.classList.remove('has-image');
            }
            if (avatarInitial) {
                avatarInitial.textContent = initial;
                avatarInitial.style.display = 'flex';
            }
            if (dropdownAvatar) {
                dropdownAvatar.style.backgroundImage = '';
                dropdownAvatar.classList.remove('has-image');
            }
            if (dropdownAvatarInitial) {
                dropdownAvatarInitial.textContent = initial;
                dropdownAvatarInitial.style.display = 'flex';
            }
        }

        // 更新下拉菜单用户信息 - 桌面端
        if (dropdownUserName) dropdownUserName.textContent = displayName;
        if (dropdownUserRole) {
            const roleMap = { patient: '患儿', admin: '管理员' };
            dropdownUserRole.textContent = roleMap[user.role] || user.role;
        }
    }

    /**
     * 直接更新头像显示
     */
    updateAvatarDisplay(avatarUrl) {
        if (!avatarUrl) return;

        const avatar = this.container.querySelector('#userAvatar');
        const avatarInitial = this.container.querySelector('#avatarInitial');
        const dropdownAvatar = this.container.querySelector('#dropdownAvatar');
        const dropdownAvatarInitial = this.container.querySelector('#dropdownAvatarInitial');

        if (avatar) {
            avatar.style.backgroundImage = `url(${avatarUrl})`;
            avatar.classList.add('has-image');
        }
        if (avatarInitial) avatarInitial.style.display = 'none';
        if (dropdownAvatar) {
            dropdownAvatar.style.backgroundImage = `url(${avatarUrl})`;
            dropdownAvatar.classList.add('has-image');
        }
        if (dropdownAvatarInitial) dropdownAvatarInitial.style.display = 'none';
    }

    /**
     * 获取用户名首字母
     */
    getInitial(name) {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    }

    /**
     * 处理退出登录
     */
    handleLogout() {
        if (window.authService) {
            window.authService.logout();
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
        }
    }

    /**
     * 跳转到个人中心页面
     */
    showProfileModal() {
        const user = window.authService?.getCurrentUser();
        if (!user) {
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        if (typeof router !== 'undefined') {
            router.navigate('/profile');
        }
    }

    /**
     * 加载小红花数量
     */
    async loadFlowersCount() {
        if (!window.authService || !window.authService.isAuthenticated()) {
            return;
        }

        // 只有患儿用户才显示小红花
        const user = window.authService.getCurrentUser();
        if (user?.role !== 'patient') {
            // 隐藏小红花显示
            const display = this.container.querySelector('#flowersDisplay');
            if (display) display.style.display = 'none';
            return;
        }

        // 显示小红花区域
        const display = this.container.querySelector('#flowersDisplay');
        if (display) display.style.display = 'flex';

        try {
            const response = await window.authService.getPatientFlowersCount();
            this.totalFlowers = response.total_flowers || 0;
            this.updateFlowersDisplay();
        } catch (error) {
            console.error('加载小红花数量失败:', error);
        }
    }

    /**
     * 更新小红花显示
     */
    updateFlowersDisplay() {
        // 桌面端
        const countEl = this.container.querySelector('#flowersCount');
        if (countEl) {
            countEl.textContent = this.totalFlowers;
        }
    }

    /**
     * 增加小红花（用于实时更新）
     * @param {number} amount - 增加的数量
     */
    addFlowers(amount) {
        if (!amount || amount <= 0) return;

        this.totalFlowers += amount;
        this.updateFlowersDisplay();

        // 显示获得动画
        this.showFlowersAnimation(amount);
    }

    /**
     * 显示获得小红花动画
     * @param {number} amount - 获得的数量
     */
    showFlowersAnimation(amount) {
        const display = this.container.querySelector('#flowersDisplay');
        if (!display) return;

        // 添加动画类
        display.classList.add('flowers-received');

        // 显示提示
        const toast = document.createElement('div');
        toast.className = 'flowers-toast';
        toast.innerHTML = `+${amount} <span class="medal-icon medal-icon-sm"></span>`;
        display.appendChild(toast);

        setTimeout(() => {
            display.classList.remove('flowers-received');
            toast.remove();
        }, 2000);
    }

    /**
     * 销毁组件
     */
    destroy() {
        window.removeEventListener('resize', this.handleResize);

        // 清理导航栏容器
        if (this.container) {
            this.container.innerHTML = '';
        }

        // 清理移动端菜单（body级别）
        if (this.mobileMenuOverlay && this.mobileMenuOverlay.parentNode) {
            this.mobileMenuOverlay.parentNode.removeChild(this.mobileMenuOverlay);
            this.mobileMenuOverlay = null;
        }

        this.initialized = false;
    }
}

// 创建全局导航实例
const navigationInstance = new Navigation();

// 暴露全局更新方法
window.updateNavigation = function(userData) {
    if (navigationInstance) {
        navigationInstance.updateUserAvatar(userData);
    }
};

// 暴露全局初始化方法
window.initNavigation = function() {
    if (navigationInstance && !navigationInstance.initialized) {
        navigationInstance.init();
    }
};

// 暴露全局小红花更新方法
window.updateNavigationFlowers = function(amount) {
    if (navigationInstance) {
        navigationInstance.addFlowers(amount);
    }
};

// 导出供其他模块使用
export { Navigation, navigationInstance };
