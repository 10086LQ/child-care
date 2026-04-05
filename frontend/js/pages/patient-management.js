/**
 * 患者管理页面组件
 * 医生端专用
 */

class PatientManagementPage {
    constructor(container) {
        this.container = container;
        this.patients = [];
        this.selectedPatient = null;
    }

    async render() {
        // 检查登录状态和角色
        if (!window.authService || !authService.isAuthenticated()) {
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        const user = authService.getCurrentUser();
        if (user?.role !== 'doctor' && user?.role !== 'admin') {
            alert('此页面仅限医生访问');
            if (typeof router !== 'undefined') {
                router.navigate('/');
            }
            return;
        }

        this.container.innerHTML = this.getHTML();
        this.updateDoctorAvatar();  // 更新医生头像
        await this.loadPatients();
        this.attachEventListeners();
    }

    // 更新医生头像显示
    updateDoctorAvatar() {
        const user = authService.getCurrentUser();
        const avatar = document.getElementById('doctorAvatar');
        if (!avatar) return;

        if (user?.avatar_url) {
            avatar.innerHTML = `<img src="${user.avatar_url}?t=${Date.now()}" alt="头像" style="width: 100%; height: 100%; object-fit: cover;">`;
        } else {
            const initial = (user?.nickname || user?.username || '?').charAt(0).toUpperCase();
            avatar.innerHTML = `<span class="avatar-placeholder">${initial}</span>`;
        }
    }

    getHTML() {
        return `
            <div class="patient-management-page">
                <!-- 顶部导航栏 -->
                <header class="doctor-header">
                    <div class="doctor-header-left">
                        <button class="back-btn" id="backBtn">
                            ← 返回
                        </button>
                        <div class="doctor-logo">
                            <span class="logo-icon">🏥</span>
                            <span class="logo-text">患者管理</span>
                        </div>
                    </div>
                    <div class="doctor-header-right">
                        <span class="doctor-user-label">医生</span>
                        <div class="doctor-avatar" id="doctorAvatar"></div>
                    </div>
                </header>

                <!-- 主内容区域 -->
                <main class="patient-main">
                    <!-- 搜索和筛选 -->
                    <div class="patient-toolbar">
                        <div class="search-box">
                            <input type="text" id="searchInput" placeholder="搜索患者姓名或用户名...">
                        </div>
                        <div class="patient-count">
                            共 <span id="patientCount">0</span> 位患者
                        </div>
                    </div>

                    <!-- 患者列表 -->
                    <div class="patient-list" id="patientList">
                        <!-- 患者卡片将通过JS动态生成 -->
                    </div>

                    <!-- 空状态 -->
                    <div class="empty-state" id="emptyState" style="display: none;">
                        <span class="empty-icon">👥</span>
                        <p>暂无患者数据</p>
                    </div>
                </main>

                <!-- 底部版权信息 -->
                <footer class="doctor-footer page-footer">
                    <p class="copyright">© 2026 童心画语 - 华北理工大学</p>
                    <div class="icp-info">
                        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">晋ICP备2026002531号</a>
                        <a href="http://www.beian.gov.cn/portal/recordQuery?token=14020202003010" target="_blank" rel="noopener noreferrer" class="police-record">
                            <img class="police-icon" src="/picture/beian-gongan.png" alt="公安备案图标">
                            晋公网安备14020202003010号
                        </a>
                    </div>
                </footer>

                <!-- 患者详情弹窗 -->
                <div class="patient-detail-modal" id="patientDetailModal" style="display: none;">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>患者详情</h3>
                            <button class="close-btn" id="closeModal">×</button>
                        </div>
                        <div class="modal-body" id="modalBody">
                            <!-- 患者详情将通过JS动态生成 -->
                        </div>
                    </div>
                </div>
            </div>

            <style>
                /* ========================================
                   患者管理页面样式
                   ======================================== */

                .patient-management-page {
                    min-height: 100vh;
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                    display: flex;
                    flex-direction: column;
                }

                /* ========================================
                   顶部导航栏
                   ======================================== */
                .doctor-header {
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

                .doctor-header-left {
                    display: flex;
                    align-items: center;
                    padding-left: 32px;
                    gap: 16px;
                }

                .back-btn {
                    padding: 8px 16px;
                    background: transparent;
                    border: 1px solid #DCDFE6;
                    border-radius: 6px;
                    color: #606266;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .back-btn:hover {
                    background: #F5F7FA;
                    border-color: #C0C4CC;
                }

                .doctor-logo {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .doctor-logo .logo-icon {
                    font-size: 28px;
                }

                .doctor-logo .logo-text {
                    font-size: 18px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .doctor-header-right {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    padding-right: 32px;
                }

                .doctor-user-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .doctor-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }

                .doctor-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .doctor-avatar .avatar-placeholder {
                    color: white;
                    font-size: 16px;
                    font-weight: 600;
                }

                /* ========================================
                   主内容区域
                   ======================================== */
                .patient-main {
                    flex: 1;
                    padding: 24px 32px;
                    max-width: 1400px;
                    margin: 0 auto;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* ========================================
                   工具栏
                   ======================================== */
                .patient-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    gap: 16px;
                }

                .search-box {
                    flex: 1;
                    max-width: 400px;
                }

                .search-box input {
                    width: 100%;
                    padding: 12px 16px;
                    border: 1px solid #DCDFE6;
                    border-radius: 8px;
                    font-size: 14px;
                    transition: all 0.3s;
                }

                .search-box input:focus {
                    outline: none;
                    border-color: #667eea;
                    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
                }

                .patient-count {
                    font-size: 14px;
                    color: #606266;
                    white-space: nowrap;
                }

                /* ========================================
                   患者列表
                   ======================================== */
                .patient-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 16px;
                }

                .patient-card {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    cursor: pointer;
                    transition: all 0.3s;
                    border: 1px solid #EBEEF5;
                }

                .patient-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    border-color: #667eea;
                }

                .patient-avatar {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #FFB6D9 0%, #A8D8EA 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 24px;
                    font-weight: 600;
                    color: white;
                    flex-shrink: 0;
                    overflow: hidden;
                }

                .patient-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .patient-info {
                    flex: 1;
                    min-width: 0;
                }

                .patient-name {
                    font-size: 16px;
                    font-weight: 600;
                    color: #2C3E50;
                    margin-bottom: 4px;
                }

                .patient-meta {
                    font-size: 13px;
                    color: #909399;
                    margin-bottom: 8px;
                }

                .patient-stats {
                    display: flex;
                    gap: 16px;
                    font-size: 12px;
                    color: #606266;
                }

                .stat-item {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                /* ========================================
                   空状态
                   ======================================== */
                .empty-state {
                    text-align: center;
                    padding: 80px 20px;
                }

                .empty-icon {
                    font-size: 64px;
                    display: block;
                    margin-bottom: 16px;
                }

                .empty-state p {
                    font-size: 16px;
                    color: #909399;
                }

                /* ========================================
                   患者详情弹窗
                   ======================================== */
                .patient-detail-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                }

                .modal-content {
                    background: white;
                    border-radius: 16px;
                    width: 90%;
                    max-width: 600px;
                    max-height: 80vh;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                .modal-header {
                    padding: 20px 24px;
                    border-bottom: 1px solid #EBEEF5;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .modal-header h3 {
                    margin: 0;
                    font-size: 18px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .close-btn {
                    width: 32px;
                    height: 32px;
                    border: none;
                    background: transparent;
                    font-size: 24px;
                    color: #909399;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: all 0.3s;
                }

                .close-btn:hover {
                    background: #F5F7FA;
                    color: #606266;
                }

                .modal-body {
                    padding: 24px;
                    overflow-y: auto;
                }

                .detail-section {
                    margin-bottom: 24px;
                }

                .detail-section:last-child {
                    margin-bottom: 0;
                }

                .detail-section h4 {
                    font-size: 14px;
                    font-weight: 600;
                    color: #909399;
                    margin-bottom: 12px;
                    text-transform: uppercase;
                }

                .detail-item {
                    display: flex;
                    margin-bottom: 12px;
                }

                .detail-label {
                    width: 100px;
                    font-size: 14px;
                    color: #606266;
                    flex-shrink: 0;
                }

                .detail-value {
                    font-size: 14px;
                    color: #2C3E50;
                }

                /* ========================================
                   底部版权
                   ======================================== */
                .doctor-footer {
                    padding: 20px 32px;
                    text-align: center;
                    color: #909399;
                    font-size: 13px;
                    border-top: none;
                    background: transparent;
                }

                /* ========================================
                   响应式设计
                   ======================================== */
                @media (max-width: 768px) {
                    .doctor-header-left {
                        padding-left: 16px;
                    }

                    .doctor-header-right {
                        padding-right: 16px;
                    }

                    .patient-main {
                        padding: 16px;
                    }

                    .patient-toolbar {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .search-box {
                        max-width: none;
                    }

                    .patient-list {
                        grid-template-columns: 1fr;
                    }
                }
            </style>
        `;
    }

    async loadPatients() {
        try {
            const response = await fetch('/api/v1/doctor/patients', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('child_care_token')}`
                }
            });

            if (!response.ok) {
                throw new Error('获取患者列表失败');
            }

            const result = await response.json();
            this.patients = result.data || [];
            this.renderPatientList();
        } catch (error) {
            console.error('加载患者列表失败:', error);
            this.showError('加载患者列表失败，请稍后重试');
        }
    }

    renderPatientList() {
        const listContainer = document.getElementById('patientList');
        const emptyState = document.getElementById('emptyState');
        const countElement = document.getElementById('patientCount');

        if (!listContainer) return;

        countElement.textContent = this.patients.length;

        if (this.patients.length === 0) {
            listContainer.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        listContainer.style.display = 'grid';
        emptyState.style.display = 'none';

        listContainer.innerHTML = this.patients.map(patient => {
            const initial = (patient.nickname || patient.username || '?').charAt(0).toUpperCase();
            const avatarHTML = patient.avatar_url
                ? `<img src="${patient.avatar_url}?t=${Date.now()}" alt="头像">`
                : initial;

            return `
                <div class="patient-card" data-patient-id="${patient.id}">
                    <div class="patient-avatar">
                        ${avatarHTML}
                    </div>
                    <div class="patient-info">
                        <div class="patient-name">${patient.nickname || patient.username || '未命名'}</div>
                        <div class="patient-meta">
                            ${patient.profile?.gender || '未知'} · ${patient.age || '--'}岁
                        </div>
                        <div class="patient-stats">
                            <span class="stat-item">📅 ${this.formatDate(patient.created_at)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    attachEventListeners() {
        // 返回按钮
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor');
                }
            });
        }

        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterPatients(e.target.value);
            });
        }

        // 患者卡片点击
        const listContainer = document.getElementById('patientList');
        if (listContainer) {
            listContainer.addEventListener('click', (e) => {
                const card = e.target.closest('.patient-card');
                if (card) {
                    const patientId = card.dataset.patientId;
                    this.showPatientDetail(patientId);
                }
            });
        }

        // 关闭弹窗
        const closeModal = document.getElementById('closeModal');
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                document.getElementById('patientDetailModal').style.display = 'none';
            });
        }

        // 点击弹窗外部关闭
        const modal = document.getElementById('patientDetailModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        }
    }

    filterPatients(keyword) {
        const cards = document.querySelectorAll('.patient-card');
        const lowerKeyword = keyword.toLowerCase();

        cards.forEach(card => {
            const name = card.querySelector('.patient-name').textContent.toLowerCase();
            const meta = card.querySelector('.patient-meta').textContent.toLowerCase();

            if (name.includes(lowerKeyword) || meta.includes(lowerKeyword)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    }

    async showPatientDetail(patientId) {
        const patient = this.patients.find(p => p.id == patientId);
        if (!patient) return;

        const modalBody = document.getElementById('modalBody');
        const modal = document.getElementById('patientDetailModal');

        modalBody.innerHTML = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <div class="detail-item">
                    <span class="detail-label">用户名：</span>
                    <span class="detail-value">${patient.username || '--'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">昵称：</span>
                    <span class="detail-value">${patient.nickname || '--'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">年龄：</span>
                    <span class="detail-value">${patient.age || '--'}岁</span>
                </div>
            </div>

            <div class="detail-section">
                <h4>档案信息</h4>
                <div class="detail-item">
                    <span class="detail-label">姓名：</span>
                    <span class="detail-value">${patient.profile?.name || '--'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">性别：</span>
                    <span class="detail-value">${patient.profile?.gender || '--'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">监护人：</span>
                    <span class="detail-value">${patient.profile?.guardian_name || '--'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">联系电话：</span>
                    <span class="detail-value">${patient.profile?.guardian_phone || '--'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">病史：</span>
                    <span class="detail-value">${patient.profile?.medical_history || '无'}</span>
                </div>
            </div>

            <div class="detail-section">
                <h4>注册时间</h4>
                <div class="detail-item">
                    <span class="detail-label">注册日期：</span>
                    <span class="detail-value">${this.formatDateTime(patient.created_at)}</span>
                </div>
            </div>
        `;

        modal.style.display = 'flex';
    }

    formatDate(dateString) {
        if (!dateString) return '--';
        const date = new Date(dateString);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    formatDateTime(dateString) {
        if (!dateString) return '--';
        const date = new Date(dateString);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    showError(message) {
        const listContainer = document.getElementById('patientList');
        if (listContainer) {
            listContainer.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">⚠️</span>
                    <p>${message}</p>
                </div>
            `;
        }
    }

    destroy() {
        // 清理
    }
}

// 导出
window.PatientManagementPage = PatientManagementPage;
export { PatientManagementPage };
