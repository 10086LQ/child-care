/**
 * 医生端导航组件
 * 功能：医生端固定的顶部导航栏，所有医生端页面共享
 */

class DoctorNavigation {
    constructor() {
        this.container = document.getElementById('doctor-navigation');
        this.currentPath = '/doctor';
        this.initialized = false;
        this.user = null;

        // 医生端导航菜单项
        this.menuItems = [
            { path: '/doctor', label: '首页', icon: '🏠' },
            { path: '/doctor/patients', label: '患者管理', icon: '👥' },
            { path: '/doctor/assessments', label: '评估记录', icon: '📊' },
            { path: '/doctor/emotions', label: '情绪追踪', icon: '💝' },
            { path: '/doctor/messages', label: '家庭沟通', icon: '💬' },
            { path: '/doctor/tasks', label: '任务发布', icon: '📋' },
            { path: '/doctor/resources', label: '资源管理', icon: '🎨' }
        ];
    }

    /**
     * 初始化医生端导航组件
     */
    init() {
        if (this.initialized) return;

        if (!this.container) {
            console.error('医生端导航容器未找到');
            return;
        }

        this.initialized = true;
        this.user = window.authService?.getCurrentUser();

        // 渲染导航栏
        this.render();

        // 监听路由变化事件
        if (typeof EventBus !== 'undefined') {
            EventBus.on('route:changed', (data) => {
                this.updateActiveState(data.path);
            });
        }

        // 监听头像更新事件
        window.addEventListener('avatar:updated', (e) => {
            this.updateAvatarDisplay(e.detail?.avatar_url);
        });

        // 监听登录事件
        window.addEventListener('auth:login', (e) => {
            this.updateUserAvatar(e.detail?.user);
        });

        console.log('医生端导航组件已初始化');
    }

    /**
     * 渲染导航栏
     */
    render() {
        this.container.innerHTML = `
            <header class="doctor-header">
                <div class="doctor-header-left">
                    <div class="doctor-logo" data-route="/doctor">
                        <span class="logo-icon">🏥</span>
                        <span class="logo-text">童心陪诊·医生端</span>
                    </div>
                </div>
                <div class="doctor-header-center">
                    <ul class="doctor-menu">
                        ${this.renderMenuItems()}
                    </ul>
                </div>
                <div class="doctor-header-right">
                    <span class="doctor-user-label">医生</span>
                    <div class="doctor-avatar-container" id="doctorAvatarContainer">
                        <div class="doctor-avatar" id="doctorAvatar">
                            ${this.user?.avatar_url
                                ? `<img src="${this.user.avatar_url}?t=${Date.now()}" alt="头像">`
                                : `<span class="avatar-placeholder">${this.getInitial(this.user?.nickname || this.user?.username)}</span>`
                            }
                        </div>
                        <!-- 医生下拉菜单 -->
                        <div class="doctor-dropdown" id="doctorDropdown">
                            <div class="doctor-dropdown-header">
                                <div class="doctor-dropdown-avatar" id="dropdownAvatar">
                                    ${this.user?.avatar_url
                                        ? `<img src="${this.user.avatar_url}?t=${Date.now()}" alt="头像">`
                                        : `<span class="avatar-placeholder">${this.getInitial(this.user?.nickname || this.user?.username)}</span>`
                                    }
                                </div>
                                <div class="doctor-dropdown-info">
                                    <div class="doctor-dropdown-name">${this.user?.nickname || this.user?.username || '医生'}</div>
                                    <div class="doctor-dropdown-role">医生</div>
                                </div>
                            </div>
                            <div class="doctor-dropdown-divider"></div>
                            <ul class="doctor-dropdown-menu">
                                <li class="doctor-dropdown-item" id="doctorMenuItemProfile">
                                    <span class="dropdown-icon">👤</span>
                                    <span>个人信息</span>
                                </li>
                                <li class="doctor-dropdown-item" id="doctorMenuItemLogout">
                                    <span class="dropdown-icon">🚪</span>
                                    <span>退出登录</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <!-- 移动端菜单按钮 -->
                <button class="doctor-hamburger" id="doctorHamburger">
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                </button>
            </header>
            <!-- 移动端菜单 -->
            <div class="doctor-mobile-menu" id="doctorMobileMenu">
                <div class="mobile-menu-content">
                    <button class="mobile-menu-close" id="closeMobileMenu">✕</button>
                    <ul class="mobile-menu-list">
                        ${this.renderMobileMenuItems()}
                    </ul>
                </div>
            </div>
        `;

        // 添加样式
        this.addStyles();

        // 绑定事件
        this.bindEvents();

        // 更新当前活动状态
        this.updateActiveState(this.currentPath);
    }

    /**
     * 渲染桌面端菜单项
     */
    renderMenuItems() {
        return this.menuItems.map(item => `
            <li class="doctor-menu-item" data-route="${item.path}">
                <span class="menu-icon">${item.icon}</span>
                <span class="menu-label">${item.label}</span>
            </li>
        `).join('');
    }

    /**
     * 渲染移动端菜单项
     */
    renderMobileMenuItems() {
        return this.menuItems.map(item => `
            <li class="mobile-menu-item" data-route="${item.path}">
                <span class="menu-icon">${item.icon}</span>
                <span class="menu-label">${item.label}</span>
            </li>
        `).join('');
    }

    /**
     * 添加样式
     */
    addStyles() {
        // 检查样式是否已存在
        if (document.getElementById('doctor-nav-styles')) return;

        const style = document.createElement('style');
        style.id = 'doctor-nav-styles';
        style.textContent = `
            /* ========================================
               医生端导航栏样式
               注意：下拉菜单样式在 components.css 中定义
               ======================================== */

            #doctor-navigation {
                display: none;
            }

            #doctor-navigation.active {
                display: block;
            }

            .doctor-header {
                width: 100%;
                background: white;
                padding: 0;
                height: 64px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
                position: sticky;
                top: 0;
                z-index: 1000;
                box-sizing: border-box;
            }

            .doctor-header-left {
                display: flex;
                align-items: center;
                padding-left: 24px;
            }

            .doctor-logo {
                display: flex;
                align-items: center;
                gap: 8px;
                cursor: pointer;
            }

            .doctor-logo:hover {
                opacity: 0.8;
            }

            .doctor-logo .logo-icon {
                font-size: 24px;
            }

            .doctor-logo .logo-text {
                font-size: 16px;
                font-weight: 600;
                color: #2C3E50;
                white-space: nowrap;
            }

            .doctor-header-center {
                display: flex;
                align-items: center;
                flex: 1;
                justify-content: center;
            }

            .doctor-menu {
                display: flex;
                align-items: center;
                gap: 8px;
                list-style: none;
                margin: 0;
                padding: 0;
            }

            .doctor-menu-item {
                display: flex;
                align-items: center;
                gap: 6px;
                padding: 8px 16px;
                border-radius: 8px;
                cursor: pointer;
                color: #5D4E6D;
                font-size: 14px;
            }

            .doctor-menu-item:hover {
                background: #F5F7FA;
            }

            .doctor-menu-item.active {
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                color: white;
            }

            .doctor-menu-item .menu-icon {
                font-size: 16px;
            }

            .doctor-header-right {
                display: flex;
                align-items: center;
                padding-right: 24px;
            }

            .doctor-user-label {
                font-size: 14px;
                font-weight: 500;
                color: #2C3E50;
                margin-right: 10px;
            }

            /* 移动端汉堡按钮 */
            .doctor-hamburger {
                display: none;
                flex-direction: column;
                justify-content: space-around;
                width: 28px;
                height: 24px;
                background: transparent;
                border: none;
                cursor: pointer;
                padding: 0;
                margin-right: 16px;
            }

            .hamburger-line {
                width: 100%;
                height: 3px;
                background: #2C3E50;
                border-radius: 2px;
            }

            .doctor-hamburger.active .hamburger-line:nth-child(1) {
                transform: rotate(45deg) translate(6px, 6px);
            }

            .doctor-hamburger.active .hamburger-line:nth-child(2) {
                opacity: 0;
            }

            .doctor-hamburger.active .hamburger-line:nth-child(3) {
                transform: rotate(-45deg) translate(6px, -6px);
            }

            /* 移动端菜单 */
            .doctor-mobile-menu {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 2000;
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none;
            }

            .doctor-mobile-menu.active {
                opacity: 1 !important;
                visibility: visible !important;
                pointer-events: auto;
            }

            .mobile-menu-content {
                position: absolute;
                right: 0;
                top: 0;
                width: 280px;
                height: 100%;
                background: white;
                padding: 20px;
                transform: translateX(100%);
                transition: transform 0.3s;
            }

            .doctor-mobile-menu.active .mobile-menu-content {
                transform: translateX(0);
            }

            .mobile-menu-close {
                position: absolute;
                top: 16px;
                right: 16px;
                width: 32px;
                height: 32px;
                border: none;
                background: #F5F7FA;
                border-radius: 50%;
                font-size: 18px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .mobile-menu-list {
                list-style: none;
                padding: 0;
                margin: 60px 0 0 0;
            }

            .mobile-menu-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 16px;
                border-radius: 12px;
                cursor: pointer;
                color: #2C3E50;
                font-size: 15px;
            }

            .mobile-menu-item:hover,
            .mobile-menu-item.active {
                background: linear-gradient(135deg, #E8F4FD 0%, #FFF5F7 100%);
            }

            .mobile-menu-item .menu-icon {
                font-size: 20px;
            }

            /* 响应式 */
            @media (max-width: 900px) {
                .doctor-header-center {
                    display: none;
                }

                .doctor-hamburger {
                    display: flex;
                }
            }

            @media (max-width: 600px) {
                .doctor-header-left {
                    padding-left: 16px;
                }

                .doctor-logo .logo-text {
                    font-size: 14px;
                }

                .doctor-user-label {
                    display: none;
                }

                .doctor-header-right {
                    padding-right: 8px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // Logo点击 - 返回医生端首页
        const logo = this.container.querySelector('.doctor-logo');
        if (logo) {
            logo.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor');
                }
                this.closeMobileMenu();
            });
        }

        // 桌面端菜单项点击
        const menuItems = this.container.querySelectorAll('.doctor-menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                const path = item.getAttribute('data-route');
                if (typeof router !== 'undefined') {
                    router.navigate(path);
                }
            });
        });

        // 移动端菜单项点击
        const mobileMenuItems = this.container.querySelectorAll('.mobile-menu-item');
        mobileMenuItems.forEach(item => {
            item.addEventListener('click', () => {
                const path = item.getAttribute('data-route');
                if (typeof router !== 'undefined') {
                    router.navigate(path);
                }
                this.closeMobileMenu();
            });
        });

        // 汉堡菜单按钮
        const hamburger = this.container.querySelector('#doctorHamburger');
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // 移动端菜单关闭按钮
        const closeBtn = this.container.querySelector('#closeMobileMenu');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        }

        // 点击遮罩关闭
        const mobileMenu = this.container.querySelector('#doctorMobileMenu');
        if (mobileMenu) {
            mobileMenu.addEventListener('click', (e) => {
                if (e.target === mobileMenu) {
                    this.closeMobileMenu();
                }
            });
        }

        // ========================================
        // 下拉菜单显示/隐藏 - 使用 JavaScript 控制
        // ========================================
        const avatarContainer = this.container.querySelector('#doctorAvatarContainer');
        const dropdown = this.container.querySelector('#doctorDropdown');

        if (avatarContainer && dropdown) {
            let dropdownTimeout = null;

            // 鼠标进入头像容器 - 显示下拉菜单
            avatarContainer.addEventListener('mouseenter', () => {
                if (dropdownTimeout) {
                    clearTimeout(dropdownTimeout);
                    dropdownTimeout = null;
                }
                dropdown.style.opacity = '1';
                dropdown.style.visibility = 'visible';
                dropdown.style.pointerEvents = 'auto';
            });

            // 鼠标离开头像容器 - 延迟隐藏下拉菜单
            avatarContainer.addEventListener('mouseleave', () => {
                dropdownTimeout = setTimeout(() => {
                    dropdown.style.opacity = '0';
                    dropdown.style.visibility = 'hidden';
                    dropdown.style.pointerEvents = 'none';
                }, 200); // 200ms 延迟，给用户足够时间移动到菜单
            });
        }

        // 个人信息
        const profileItem = this.container.querySelector('#doctorMenuItemProfile');
        if (profileItem) {
            profileItem.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/profile');
                }
            });
        }

        // 退出登录
        const logoutItem = this.container.querySelector('#doctorMenuItemLogout');
        if (logoutItem) {
            logoutItem.addEventListener('click', () => {
                if (confirm('确定要退出登录吗？')) {
                    window.authService?.logout();
                    if (typeof router !== 'undefined') {
                        router.navigate('/login');
                    }
                }
            });
        }
    }

    /**
     * 更新活动状态
     */
    updateActiveState(path) {
        this.currentPath = path;

        // 更新桌面端菜单
        const menuItems = this.container.querySelectorAll('.doctor-menu-item');
        menuItems.forEach(item => {
            const itemPath = item.getAttribute('data-route');
            if (itemPath === path) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // 更新移动端菜单
        const mobileItems = this.container.querySelectorAll('.mobile-menu-item');
        mobileItems.forEach(item => {
            const itemPath = item.getAttribute('data-route');
            if (itemPath === path) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    /**
     * 切换移动端菜单
     */
    toggleMobileMenu() {
        const mobileMenu = this.container.querySelector('#doctorMobileMenu');
        const hamburger = this.container.querySelector('#doctorHamburger');

        if (mobileMenu) {
            mobileMenu.classList.toggle('active');
        }
        if (hamburger) {
            hamburger.classList.toggle('active');
        }

        // 禁止/恢复滚动
        document.body.style.overflow = mobileMenu?.classList.contains('active') ? 'hidden' : '';
    }

    /**
     * 关闭移动端菜单
     */
    closeMobileMenu() {
        const mobileMenu = this.container.querySelector('#doctorMobileMenu');
        const hamburger = this.container.querySelector('#doctorHamburger');

        if (mobileMenu) {
            mobileMenu.classList.remove('active');
        }
        if (hamburger) {
            hamburger.classList.remove('active');
        }
        document.body.style.overflow = '';
    }

    /**
     * 显示医生端导航栏
     */
    show() {
        if (this.container) {
            this.container.classList.add('active');
        }
    }

    /**
     * 隐藏医生端导航栏
     */
    hide() {
        if (this.container) {
            this.container.classList.remove('active');
        }
    }

    /**
     * 更新用户头像
     */
    updateUserAvatar(userData) {
        this.user = userData || window.authService?.getCurrentUser();
        if (!this.user) return;

        const avatar = this.container.querySelector('#doctorAvatar');
        const dropdownAvatar = this.container.querySelector('#dropdownAvatar');

        if (this.user.avatar_url) {
            const avatarUrl = this.user.avatar_url + '?t=' + Date.now();
            if (avatar) {
                avatar.innerHTML = `<img src="${avatarUrl}" alt="头像">`;
            }
            if (dropdownAvatar) {
                dropdownAvatar.innerHTML = `<img src="${avatarUrl}" alt="头像">`;
            }
        } else {
            const initial = this.getInitial(this.user.nickname || this.user.username);
            if (avatar) {
                avatar.innerHTML = `<span class="avatar-placeholder">${initial}</span>`;
            }
            if (dropdownAvatar) {
                dropdownAvatar.innerHTML = `<span class="avatar-placeholder">${initial}</span>`;
            }
        }

        // 更新用户名
        const dropdownName = this.container.querySelector('.doctor-dropdown-name');
        if (dropdownName) {
            dropdownName.textContent = this.user.nickname || this.user.username || '医生';
        }
    }

    /**
     * 更新头像显示
     */
    updateAvatarDisplay(avatarUrl) {
        if (!avatarUrl) return;

        const avatar = this.container.querySelector('#doctorAvatar');
        const dropdownAvatar = this.container.querySelector('#dropdownAvatar');
        const url = avatarUrl + '?t=' + Date.now();

        if (avatar) {
            avatar.innerHTML = `<img src="${url}" alt="头像">`;
        }
        if (dropdownAvatar) {
            dropdownAvatar.innerHTML = `<img src="${url}" alt="头像">`;
        }
    }

    /**
     * 获取首字母
     */
    getInitial(name) {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    }

    /**
     * 销毁组件
     */
    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
            this.container.classList.remove('active');
        }
        this.initialized = false;
    }
}

// 创建全局实例
const doctorNavigationInstance = new DoctorNavigation();

// 暴露全局方法
window.initDoctorNavigation = function() {
    if (doctorNavigationInstance && !doctorNavigationInstance.initialized) {
        doctorNavigationInstance.init();
    }
};

window.showDoctorNavigation = function() {
    doctorNavigationInstance.show();
};

window.hideDoctorNavigation = function() {
    doctorNavigationInstance.hide();
};

window.updateDoctorNavigation = function(userData) {
    if (doctorNavigationInstance) {
        doctorNavigationInstance.updateUserAvatar(userData);
    }
};

// 导出
export { DoctorNavigation, doctorNavigationInstance };
