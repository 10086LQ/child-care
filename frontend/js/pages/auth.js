/**
 * 登录/注册页面组件
 */

class AuthPage {
    constructor(container) {
        this.container = container;
        this.mode = 'login'; // 'login' 或 'register'
        this.isLoading = false;
    }

    render() {
        // 清除旧的认证数据（避免过期token干扰登录）
        if (window.authService) {
            authService.clearAuthData();
        }

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    getHTML() {
        return `
            <div class="auth-page">
                <div class="auth-container">
                    <!-- Logo 和标题 -->
                    <div class="auth-header">
                        <div class="auth-logo">🌈</div>
                        <h1 class="auth-title">童心陪诊</h1>
                        <p class="auth-subtitle">让医疗变得温暖</p>
                    </div>

                    <!-- 切换标签 -->
                    <div class="auth-tabs">
                        <button class="auth-tab ${this.mode === 'login' ? 'active' : ''}" data-mode="login">
                            登录
                        </button>
                        <button class="auth-tab ${this.mode === 'register' ? 'active' : ''}" data-mode="register">
                            注册
                        </button>
                    </div>

                    <!-- 表单容器 -->
                    <div class="auth-form-container">
                        ${this.mode === 'login' ? this.getLoginForm() : this.getRegisterForm()}
                    </div>

                    <!-- 提示信息 -->
                    <div class="auth-footer">
                        ${this.mode === 'login' ? `
                            <p class="auth-hint">
                                还没有账号？
                                <a href="#" class="auth-link" data-action="switch-register">立即注册</a>
                            </p>
                        ` : `
                            <p class="auth-hint">
                                已有账号？
                                <a href="#" class="auth-link" data-action="switch-login">立即登录</a>
                            </p>
                        `}
                    </div>

                    <!-- 底部版权和备案 -->
                    <footer class="auth-copyright">
                        <p>© 2026 童心画语 - 华北理工大学</p>
                        <div class="icp-info">
                            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">晋ICP备2026002531号</a>
                            <a href="http://www.beian.gov.cn/portal/recordQuery?token=14020202003010" target="_blank" rel="noopener noreferrer">
                                <img src="/picture/beian-gongan.png" alt="公安备案图标">
                                晋公网安备14020202003010号
                            </a>
                        </div>
                    </footer>
                </div>
            </div>

            <style>
                .auth-page {
                    height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 10px;
                    /* 背景透明，和页面背景融合 */
                    background: transparent;
                }

                .auth-container {
                    width: 100%;
                    max-width: 520px;
                    /* 半透明玻璃效果，融入背景 */
                    background: rgba(255, 255, 255, 0.65);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border-radius: 24px;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    box-shadow: 0 8px 32px rgba(93, 78, 109, 0.12);
                    padding: 32px 36px;
                }

                .auth-header {
                    text-align: center;
                    margin-bottom: 24px;
                }

                .auth-logo {
                    font-size: 56px;
                    margin-bottom: 12px;
                }

                .auth-title {
                    font-size: 26px;
                    color: #5D4E6D;
                    margin: 0 0 6px 0;
                    font-weight: 600;
                }

                .auth-subtitle {
                    color: #8B7E9B;
                    margin: 0;
                    font-size: 14px;
                }

                .auth-tabs {
                    display: flex;
                    background: rgba(93, 78, 109, 0.08);
                    border-radius: 12px;
                    padding: 4px;
                    margin-bottom: 24px;
                }

                .auth-tab {
                    flex: 1;
                    padding: 12px;
                    border: none;
                    background: transparent;
                    border-radius: 10px;
                    font-size: 15px;
                    font-weight: 500;
                    color: #8B7E9B;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .auth-tab.active {
                    background: rgba(255, 255, 255, 0.9);
                    color: #5D4E6D;
                    box-shadow: 0 2px 8px rgba(93, 78, 109, 0.12);
                }

                .auth-form-container {
                    margin-bottom: 20px;
                }

                .form-group {
                    margin-bottom: 18px;
                }

                .form-label {
                    display: block;
                    font-size: 14px;
                    color: #5D4E6D;
                    margin-bottom: 8px;
                    font-weight: 500;
                }

                .form-input {
                    width: 100%;
                    padding: 12px 14px;
                    border: 1.5px solid rgba(93, 78, 109, 0.15);
                    border-radius: 12px;
                    font-size: 15px;
                    color: #5D4E6D;
                    transition: all 0.3s ease;
                    box-sizing: border-box;
                    background: rgba(255, 255, 255, 0.7);
                }

                .form-input:focus {
                    outline: none;
                    border-color: #A8D5E8;
                    box-shadow: 0 0 0 4px rgba(168, 213, 232, 0.15);
                    background: rgba(255, 255, 255, 0.9);
                }

                .form-input::placeholder {
                    color: #B8AEC6;
                }

                .form-error {
                    color: #E57373;
                    font-size: 12px;
                    margin-top: 6px;
                    display: none;
                }

                .form-error.show {
                    display: block;
                }

                .auth-button {
                    width: 100%;
                    padding: 14px;
                    background: linear-gradient(135deg, #A8D5E8 0%, #7EC8E3 100%);
                    border: none;
                    border-radius: 12px;
                    color: white;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    margin-top: 8px;
                }

                .auth-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(168, 213, 232, 0.4);
                }

                .auth-button:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                    transform: none;
                }

                .auth-footer {
                    text-align: center;
                    margin-top: 16px;
                }

                .auth-copyright {
                    text-align: center;
                    margin-top: 16px;
                    padding-top: 12px;
                    border-top: 1px solid rgba(93, 78, 109, 0.1);
                }

                .auth-copyright p {
                    color: #909399;
                    font-size: 12px;
                    margin: 0 0 8px 0;
                }

                .icp-info {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    gap: 8px;
                    font-size: 11px;
                }

                .icp-info a {
                    color: #909399;
                    text-decoration: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }

                .icp-info a:hover {
                    color: #8B7E9B;
                }

                .icp-info img {
                    width: 14px;
                    height: 14px;
                }

                .auth-hint {
                    color: #8B7E9B;
                    font-size: 13px;
                    margin: 6px 0;
                }

                .auth-link {
                    color: #7EC8E3;
                    text-decoration: none;
                    font-weight: 500;
                }

                .auth-link:hover {
                    text-decoration: underline;
                }

                .form-row {
                    display: flex;
                    gap: 16px;
                }

                .form-row .form-group {
                    flex: 1;
                    margin-bottom: 18px;
                }

                .loading-spinner {
                    display: inline-block;
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255,255,255,0.3);
                    border-radius: 50%;
                    border-top-color: white;
                    animation: spin 1s ease-in-out infinite;
                    margin-right: 8px;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                /* 注册表单紧凑布局 */
                .register-form-compact .form-group {
                    margin-bottom: 14px;
                }

                .register-form-compact .form-row {
                    gap: 12px;
                }

                .register-form-compact .form-row .form-group {
                    margin-bottom: 14px;
                }

                .register-form-compact .form-input {
                    padding: 11px 13px;
                }

                .register-form-compact .form-label {
                    font-size: 13px;
                    margin-bottom: 6px;
                }
            </style>
        `;
    }

    getLoginForm() {
        return `
            <form id="login-form">
                <div class="form-group">
                    <label class="form-label">用户名</label>
                    <input type="text" class="form-input" id="login-username"
                           placeholder="请输入用户名" required autocomplete="username">
                    <div class="form-error" id="login-username-error"></div>
                </div>

                <div class="form-group">
                    <label class="form-label">密码</label>
                    <input type="password" class="form-input" id="login-password"
                           placeholder="请输入密码" required autocomplete="current-password">
                    <div class="form-error" id="login-password-error"></div>
                </div>

                <button type="submit" class="auth-button" id="login-submit">
                    登录
                </button>
            </form>
        `;
    }

    getRegisterForm() {
        return `
            <form id="register-form" class="register-form-compact">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">用户名 <span style="color: #E57373;">*</span></label>
                        <input type="text" class="form-input" id="register-username"
                               placeholder="至少3字符" required
                               minlength="3" maxlength="50" autocomplete="username">
                    </div>
                    <div class="form-group">
                        <label class="form-label">密码 <span style="color: #E57373;">*</span></label>
                        <input type="password" class="form-input" id="register-password"
                               placeholder="至少6字符" required
                               minlength="6" autocomplete="new-password">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">昵称</label>
                        <input type="text" class="form-input" id="register-nickname"
                               placeholder="可选">
                    </div>
                    <div class="form-group">
                        <label class="form-label">年龄</label>
                        <input type="number" class="form-input" id="register-age"
                               placeholder="年龄" min="1" max="18">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">监护人</label>
                        <input type="text" class="form-input" id="register-guardian-name"
                               placeholder="姓名">
                    </div>
                    <div class="form-group">
                        <label class="form-label">联系电话</label>
                        <input type="tel" class="form-input" id="register-guardian-phone"
                               placeholder="电话">
                    </div>
                </div>

                <button type="submit" class="auth-button" id="register-submit">
                    注册
                </button>
            </form>
        `;
    }

    attachEventListeners() {
        // 标签切换
        this.container.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.mode = tab.dataset.mode;
                this.render();
            });
        });

        // 链接切换
        this.container.querySelectorAll('.auth-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const action = link.dataset.action;
                if (action === 'switch-register') {
                    this.mode = 'register';
                    this.render();
                } else if (action === 'switch-login') {
                    this.mode = 'login';
                    this.render();
                }
            });
        });

        // 登录表单
        const loginForm = this.container.querySelector('#login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // 注册表单
        const registerForm = this.container.querySelector('#register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
    }

    async handleLogin(e) {
        e.preventDefault();

        const username = this.container.querySelector('#login-username').value.trim();
        const password = this.container.querySelector('#login-password').value;

        if (!username || !password) {
            this.showToast('请填写用户名和密码', 'error');
            return;
        }

        this.setLoading(true);

        try {
            const response = await authService.login(username, password);
            this.showToast('登录成功！', 'success');

            // 根据用户角色跳转到不同页面
            setTimeout(() => {
                const user = response.data?.user || authService.getCurrentUser();
                if (user?.role === 'doctor') {
                    // 医生跳转到医生端
                    window.router.navigate('/doctor');
                } else {
                    // 患儿和管理员跳转到首页
                    window.router.navigate('/');
                }
            }, 500);
        } catch (error) {
            let message = error.message || '登录失败';

            if (error.status === 401) {
                message = '用户名或密码错误';
            } else if (error.status === 400) {
                message = '请输入用户名和密码';
            } else if (error.status === 500) {
                message = '服务器繁忙，请稍后重试';
            }

            this.showToast(message, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    async handleRegister(e) {
        e.preventDefault();

        const username = this.container.querySelector('#register-username').value.trim();
        const password = this.container.querySelector('#register-password').value;
        const nickname = this.container.querySelector('#register-nickname').value.trim();
        const age = parseInt(this.container.querySelector('#register-age').value) || 0;
        const guardianName = this.container.querySelector('#register-guardian-name').value.trim();
        const guardianPhone = this.container.querySelector('#register-guardian-phone').value.trim();

        // 验证
        if (!username || username.length < 3) {
            this.showToast('用户名至少需要3个字符', 'error');
            return;
        }

        if (!password || password.length < 6) {
            this.showToast('密码至少需要6个字符', 'error');
            return;
        }

        this.setLoading(true);

        try {
            const response = await authService.register({
                username,
                password,
                nickname: nickname || username,
                age,
                guardian_name: guardianName,
                guardian_phone: guardianPhone,
            });

            this.showToast('注册成功！', 'success');

            setTimeout(() => {
                window.router.navigate('/');
            }, 500);
        } catch (error) {
            // 根据错误类型提供更友好的提示
            let message = error.message || '注册失败';

            if (error.status === 409) {
                // 用户名已存在
                message = '该用户名已被注册，请换一个用户名试试';
            } else if (error.status === 400) {
                // 参数错误
                message = error.message || '请检查输入信息是否正确';
            } else if (error.status === 500) {
                // 服务器错误
                message = '服务器繁忙，请稍后重试';
            }

            this.showToast(message, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    setLoading(loading) {
        this.isLoading = loading;
        const buttons = this.container.querySelectorAll('.auth-button');
        buttons.forEach(btn => {
            btn.disabled = loading;
            if (loading) {
                btn.innerHTML = '<span class="loading-spinner"></span>处理中...';
            } else {
                btn.innerHTML = this.mode === 'login' ? '登录' : '注册';
            }
        });
    }

    showToast(message, type = 'info') {
        // 使用浏览器原生提示
        alert(message);
    }

    destroy() {
        // 清理
    }
}

// 导出
window.AuthPage = AuthPage;
export { AuthPage };
