/**
 * 个人中心页面组件
 */

class ProfilePage {
    constructor(container) {
        this.container = container;
        this.user = null;
        this.isLoading = false;
    }

    render() {
        // 检查登录状态
        if (!window.authService || !authService.isAuthenticated()) {
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        this.user = authService.getCurrentUser();

        // 医生/管理员访问时隐藏患儿端导航栏
        const navigation = document.getElementById('navigation');
        if (navigation && (this.user?.role === 'doctor' || this.user?.role === 'admin')) {
            navigation.style.display = 'none';
        }

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
        this.loadUserStats();
    }

    getHTML() {
        const user = this.user || {};
        const initial = this.getInitial(user.nickname || user.username);
        const roleMap = { patient: '患儿', admin: '管理员', doctor: '医生' };
        const isDoctor = user.role === 'doctor' || user.role === 'admin';

        return `
            <div class="profile-page ${isDoctor ? 'doctor-profile' : ''}">
                ${isDoctor ? `
                    <!-- 医生端顶部导航栏 -->
                    <header class="doctor-header">
                        <div class="doctor-header-left">
                            <div class="doctor-logo">
                                <span class="logo-icon">🏥</span>
                                <span class="logo-text">童心陪诊·医生端</span>
                            </div>
                        </div>
                        <div class="doctor-header-right">
                            <div class="doctor-avatar-container">
                                <span class="doctor-user-label">医生</span>
                                <div class="doctor-avatar">
                                    ${user.avatar_url
                                        ? `<img src="${user.avatar_url}?t=${Date.now()}" alt="头像">`
                                        : `<span class="avatar-placeholder">${this.getInitial(user.nickname || user.username)}</span>`
                                    }
                                </div>
                            </div>
                        </div>
                    </header>
                ` : ''}

                <div class="profile-container">
                    <!-- 顶部背景区域 -->
                    <div class="profile-header-bg">
                        <button class="profile-back-btn" id="backBtn">
                            <span>←</span> 返回
                        </button>
                    </div>

                    <!-- 头像区域 -->
                    <div class="profile-avatar-section">
                        <div class="profile-avatar-wrapper">
                            <div class="profile-avatar" id="profileAvatar">
                                ${user.avatar_url
                                    ? `<img src="${user.avatar_url}" alt="头像" class="avatar-img">`
                                    : `<span class="avatar-initial">${initial}</span>`
                                }
                            </div>
                            <label class="profile-avatar-upload" title="更换头像">
                                <input type="file" id="avatarInput" accept="image/*" hidden>
                                <span class="upload-icon">📷</span>
                            </label>
                        </div>
                        <h2 class="profile-name">${user.nickname || user.username || '用户'}</h2>
                        <p class="profile-role">${roleMap[user.role] || user.role || '用户'}</p>
                    </div>

                    <!-- 统计卡片 -->
                    ${isDoctor ? `
                        <div class="profile-stats">
                            <div class="stat-card">
                                <div class="stat-value">--</div>
                                <div class="stat-label">管理患者</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value">--</div>
                                <div class="stat-label">今日评估</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value" id="statDays">0</div>
                                <div class="stat-label">工作天数</div>
                            </div>
                        </div>
                    ` : `
                        <div class="profile-stats">
                            <div class="stat-card">
                                <div class="stat-value" id="statDrawings">0</div>
                                <div class="stat-label">绘画作品</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value" id="statMoods">0</div>
                                <div class="stat-label">心情记录</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value" id="statDays">0</div>
                                <div class="stat-label">陪伴天数</div>
                            </div>
                        </div>
                    `}

                    <!-- 信息编辑区域 -->
                    <div class="profile-info-section">
                        <h3 class="section-title">📝 个人信息</h3>
                        <form class="profile-form" id="profileForm">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">用户名</label>
                                    <input type="text" value="${user.username || ''}" disabled class="form-input disabled">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">角色</label>
                                    <input type="text" value="${roleMap[user.role] || ''}" disabled class="form-input disabled">
                                </div>
                            </div>
                            ${isDoctor ? `
                                <div class="form-group">
                                    <label class="form-label">昵称</label>
                                    <input type="text" name="nickname" value="${user.nickname || ''}" class="form-input" placeholder="请输入昵称">
                                </div>
                            ` : `
                                <div class="form-row">
                                    <div class="form-group">
                                        <label class="form-label">昵称</label>
                                        <input type="text" name="nickname" value="${user.nickname || ''}" class="form-input" placeholder="请输入昵称">
                                    </div>
                                    <div class="form-group">
                                        <label class="form-label">年龄</label>
                                        <input type="number" name="age" value="${user.age || ''}" class="form-input" placeholder="请输入年龄" min="1" max="120">
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">监护人姓名</label>
                                    <input type="text" name="guardian_name" value="${user.guardian_name || ''}" class="form-input" placeholder="监护人姓名">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">监护人电话</label>
                                    <input type="tel" name="guardian_phone" value="${user.guardian_phone || ''}" class="form-input" placeholder="监护人联系电话">
                                </div>
                            `}
                        </form>
                    </div>

                    <!-- 操作按钮 -->
                    <div class="profile-actions">
                        <button class="btn btn-primary" id="saveBtn">
                            <span class="btn-icon">💾</span> 保存修改
                        </button>
                        <button class="btn btn-secondary" id="logoutBtn">
                            <span class="btn-icon">🚪</span> 退出登录
                        </button>
                    </div>

                    <!-- 底部版权 -->
                    <footer class="page-footer">
                        <p class="copyright">© 2026 童心画语 - 华北理工大学</p>
                        <div class="icp-info">
                            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">晋ICP备2026002531号</a>
                            <a href="http://www.beian.gov.cn/portal/recordQuery?token=14020202003010" target="_blank" rel="noopener noreferrer" class="police-record">
                                <img class="police-icon" src="/picture/beian-gongan.png" alt="公安备案图标">
                                晋公网安备14020202003010号
                            </a>
                        </div>
                    </footer>
                </div>
            </div>

            <style>
                .profile-page {
                    min-height: 100vh;
                    padding-bottom: 40px;
                }

                /* 医生端顶部导航栏 */
                .profile-page.doctor-profile {
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                }

                .profile-page .doctor-header {
                    width: 100%;
                    background: white;
                    padding: 0 !important;
                    height: 64px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
                    position: sticky;
                    top: 0;
                    z-index: 100;
                    box-sizing: border-box;
                }

                .profile-page .doctor-header-left {
                    display: flex;
                    align-items: center;
                    padding-left: 32px;
                }

                .profile-page .doctor-logo {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .profile-page .doctor-logo .logo-icon {
                    font-size: 28px;
                }

                .profile-page .doctor-logo .logo-text {
                    font-size: 18px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .profile-page .doctor-header-right {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding-right: 32px;
                }

                .profile-page .doctor-user-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .profile-page .doctor-avatar-container {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .profile-page .doctor-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }

                .profile-page .doctor-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .profile-page .doctor-avatar .avatar-placeholder {
                    color: white;
                    font-size: 16px;
                    font-weight: 600;
                }

                .profile-container {
                    max-width: 600px;
                    margin: 0 auto;
                }

                /* 顶部背景 - 透明，无背景色 */
                .profile-header-bg {
                    height: 60px;
                    position: relative;
                }

                .profile-back-btn {
                    position: absolute;
                    top: 20px;
                    left: 20px;
                    background: rgba(168, 213, 232, 0.3);
                    border: none;
                    padding: 10px 16px;
                    border-radius: 20px;
                    color: #5D4E6D;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .profile-back-btn:hover {
                    background: rgba(168, 213, 232, 0.5);
                }

                /* 头像区域 */
                .profile-avatar-section {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    margin-top: 20px;
                }

                .profile-avatar-wrapper {
                    position: relative;
                }

                .profile-avatar {
                    width: 100px;
                    height: 100px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #A8D5E8 0%, #7EC8E3 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 4px solid white;
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
                    overflow: hidden;
                }

                .profile-avatar .avatar-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .profile-avatar .avatar-initial {
                    font-size: 36px;
                    color: white;
                    font-weight: 600;
                }

                .profile-avatar-upload {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    width: 32px;
                    height: 32px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
                    transition: all 0.3s ease;
                }

                .profile-avatar-upload:hover {
                    transform: scale(1.1);
                }

                .upload-icon {
                    font-size: 16px;
                }

                .profile-name {
                    margin-top: 16px;
                    font-size: 24px;
                    color: #5D4E6D;
                    font-weight: 600;
                }

                .profile-role {
                    margin-top: 4px;
                    font-size: 14px;
                    color: #8B7E9B;
                }

                /* 统计卡片 - 透明背景 */
                .profile-stats {
                    display: flex;
                    gap: 16px;
                    padding: 24px 16px;
                    margin-top: 16px;
                }

                .stat-card {
                    flex: 1;
                    background: rgba(255, 255, 255, 0.6);
                    border-radius: 16px;
                    padding: 20px;
                    text-align: center;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
                }

                .stat-value {
                    font-size: 28px;
                    font-weight: 700;
                    color: #7EC8E3;
                }

                .stat-label {
                    margin-top: 4px;
                    font-size: 13px;
                    color: #8B7E9B;
                }

                /* 信息编辑区域 - 透明背景 */
                .profile-info-section {
                    background: rgba(255, 255, 255, 0.6);
                    margin: 0 16px;
                    border-radius: 20px;
                    padding: 24px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
                }

                .section-title {
                    font-size: 18px;
                    color: #5D4E6D;
                    margin: 0 0 20px 0;
                }

                .profile-form {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }

                .form-row {
                    display: flex;
                    gap: 16px;
                }

                .form-row .form-group {
                    flex: 1;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .form-label {
                    font-size: 14px;
                    color: #5D4E6D;
                    font-weight: 500;
                }

                .form-input {
                    padding: 14px 16px;
                    border: 2px solid rgba(232, 228, 236, 0.8);
                    border-radius: 12px;
                    font-size: 15px;
                    color: #5D4E6D;
                    transition: all 0.3s ease;
                    background: rgba(255, 255, 255, 0.8);
                }

                .form-input:focus {
                    outline: none;
                    border-color: #A8D5E8;
                    box-shadow: 0 0 0 4px rgba(168, 213, 232, 0.2);
                }

                .form-input.disabled {
                    background: rgba(245, 243, 247, 0.6);
                    color: #8B7E9B;
                    cursor: not-allowed;
                }

                /* 操作按钮 */
                .profile-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 24px 16px;
                }

                .btn {
                    padding: 16px;
                    border-radius: 12px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                }

                .btn-primary {
                    background: linear-gradient(135deg, #A8D5E8 0%, #7EC8E3 100%);
                    color: white;
                }

                .btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(168, 213, 232, 0.4);
                }

                .btn-secondary {
                    background: rgba(255, 255, 255, 0.6);
                    color: #8B7E9B;
                    border: 2px solid rgba(232, 228, 236, 0.8);
                }

                .btn-secondary:hover {
                    background: rgba(255, 255, 255, 0.8);
                }

                .btn-icon {
                    font-size: 18px;
                }

                /* 响应式 */
                @media (max-width: 480px) {
                    .profile-stats {
                        padding: 16px;
                    }

                    .stat-card {
                        padding: 16px;
                    }

                    .stat-value {
                        font-size: 24px;
                    }

                    .form-row {
                        flex-direction: column;
                    }
                }

                /* 底部版权样式 */
                .page-footer {
                    text-align: center;
                    padding: 20px;
                    color: #909399;
                    font-size: 13px;
                    margin-top: 40px;
                }
            </style>
        `;
    }

    attachEventListeners() {
        // 返回按钮 - 根据用户角色返回不同页面
        const backBtn = this.container.querySelector('#backBtn');
        backBtn?.addEventListener('click', () => {
            if (typeof router !== 'undefined') {
                const user = authService.getCurrentUser();
                // 医生返回医生端，其他用户返回首页
                if (user?.role === 'doctor' || user?.role === 'admin') {
                    router.navigate('/doctor');
                } else {
                    router.navigate('/');
                }
            }
        });

        // 头像上传
        const avatarInput = this.container.querySelector('#avatarInput');
        avatarInput?.addEventListener('change', (e) => this.handleAvatarUpload(e));

        // 保存按钮
        const saveBtn = this.container.querySelector('#saveBtn');
        saveBtn?.addEventListener('click', () => this.handleSave());

        // 退出登录按钮
        const logoutBtn = this.container.querySelector('#logoutBtn');
        logoutBtn?.addEventListener('click', () => this.handleLogout());
    }

    async loadUserStats() {
        const user = authService.getCurrentUser();
        const isDoctor = user?.role === 'doctor' || user?.role === 'admin';

        // 计算工作天数（从注册日期开始）
        let daysCount = 1;
        if (user?.created_at) {
            const created = new Date(user.created_at);
            const now = new Date();
            daysCount = Math.max(1, Math.ceil((now - created) / (1000 * 60 * 60 * 24)));
        }

        // 更新工作天数
        const statDays = this.container.querySelector('#statDays');
        if (statDays) {
            statDays.textContent = daysCount;
        }

        // 患儿端才加载绘画作品和心情记录
        if (!isDoctor) {
            try {
                const [drawingsRes, moodsRes] = await Promise.all([
                    fetch('/api/v1/drawings', {
                        headers: { 'Authorization': `Bearer ${authService.getStoredToken()}` }
                    }).catch(() => null),
                    fetch('/api/v1/moods', {
                        headers: { 'Authorization': `Bearer ${authService.getStoredToken()}` }
                    }).catch(() => null)
                ]);

                let drawingCount = 0;
                let moodCount = 0;

                if (drawingsRes?.ok) {
                    const data = await drawingsRes.json();
                    drawingCount = data.data?.length || 0;
                }

                if (moodsRes?.ok) {
                    const data = await moodsRes.json();
                    moodCount = data.data?.length || 0;
                }

                // 更新显示
                this.container.querySelector('#statDrawings').textContent = drawingCount;
                this.container.querySelector('#statMoods').textContent = moodCount;

            } catch (error) {
                console.error('加载统计数据失败:', error);
            }
        }
    }

    // 压缩图片 - 返回 Blob
    compressImage(file, maxWidth = 800, quality = 0.8) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                // 计算压缩后的尺寸
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // 转换为 Blob
                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('图片压缩失败'));
                        }
                    },
                    'image/jpeg',
                    quality
                );
            };

            img.onerror = () => reject(new Error('图片加载失败'));
            img.src = URL.createObjectURL(file);
        });
    }

    async handleAvatarUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('请选择图片文件');
            return;
        }

        const profileAvatar = this.container.querySelector('#profileAvatar');
        profileAvatar.classList.add('uploading');

        try {
            // 压缩图片（大图自动压缩，小图保持原样）
            let processedFile = file;
            const maxFileSize = 2 * 1024 * 1024; // 后端限制 2MB

            if (file.size > maxFileSize) {
                // 根据文件大小动态调整压缩质量
                let quality = 0.8;
                if (file.size > 10 * 1024 * 1024) {
                    quality = 0.5;
                } else if (file.size > 5 * 1024 * 1024) {
                    quality = 0.6;
                }

                processedFile = await this.compressImage(file, 800, quality);
                console.log(`图片已压缩: ${(file.size / 1024 / 1024).toFixed(2)}MB -> ${(processedFile.size / 1024 / 1024).toFixed(2)}MB`);
            }

            const formData = new FormData();
            formData.append('avatar', processedFile, file.name.replace(/\.[^/.]+$/, '.jpg'));

            const response = await fetch('/api/v1/users/avatar', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${authService.getStoredToken()}`
                },
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.data?.avatar_url) {
                // 添加时间戳防止缓存
                const avatarUrlWithCache = result.data.avatar_url + '?t=' + Date.now();

                // 更新头像显示
                profileAvatar.innerHTML = `<img src="${avatarUrlWithCache}" alt="头像" class="avatar-img">`;

                // 更新本地存储
                this.user.avatar_url = result.data.avatar_url;
                localStorage.setItem('child_care_user', JSON.stringify(this.user));

                // 同步更新 authService 中的用户数据（关键！）
                if (window.authService && window.authService.user) {
                    window.authService.user.avatar_url = result.data.avatar_url;
                }

                // 触发导航栏更新
                window.dispatchEvent(new CustomEvent('auth:login', {
                    detail: { user: this.user }
                }));

                // 触发自定义头像更新事件
                window.dispatchEvent(new CustomEvent('avatar:updated', {
                    detail: { avatar_url: avatarUrlWithCache }
                }));

                alert('头像上传成功！');
            } else {
                throw new Error(result.error || '上传失败');
            }
        } catch (error) {
            alert('头像上传失败：' + error.message);
        } finally {
            profileAvatar.classList.remove('uploading');
        }
    }

    async handleSave() {
        const form = this.container.querySelector('#profileForm');
        const formData = new FormData(form);
        const user = authService.getCurrentUser();
        const isDoctor = user?.role === 'doctor' || user?.role === 'admin';

        // 根据角色构建不同的数据
        let data;
        if (isDoctor) {
            data = {
                nickname: formData.get('nickname')
            };
        } else {
            data = {
                nickname: formData.get('nickname'),
                age: parseInt(formData.get('age')) || 0,
                guardian_name: formData.get('guardian_name'),
                guardian_phone: formData.get('guardian_phone')
            };
        }

        try {
            const response = await fetch('/api/v1/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authService.getStoredToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                // 更新本地存储
                Object.assign(this.user, data);
                localStorage.setItem('child_care_user', JSON.stringify(this.user));

                // 触发导航栏更新
                window.dispatchEvent(new CustomEvent('auth:login', {
                    detail: { user: this.user }
                }));

                alert('保存成功！');
            } else {
                throw new Error(result.error || '保存失败');
            }
        } catch (error) {
            alert('保存失败：' + error.message);
        }
    }

    handleLogout() {
        if (confirm('确定要退出登录吗？')) {
            authService.logout();
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
        }
    }

    getInitial(name) {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    }

    destroy() {
        // 恢复导航栏显示（如果之前隐藏了）
        const navigation = document.getElementById('navigation');
        if (navigation) {
            navigation.style.display = '';
        }
    }
}

// 导出
window.ProfilePage = ProfilePage;
export { ProfilePage };
