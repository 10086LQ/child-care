/**
 * 医生端评估记录页面组件
 * 展示所有患者的评估记录
 */

class AssessmentRecordsPage {
    constructor(container) {
        this.container = container;
        this.assessments = [];
        this.stats = null;
        this.currentFilter = 'all';  // 当前筛选类型
        this.searchKeyword = '';      // 搜索关键词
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
        this.updateDoctorAvatar();
        await this.loadData();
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
            <div class="assessment-records-page">
                <!-- 顶部导航栏 -->
                <header class="doctor-header">
                    <div class="doctor-header-left">
                        <button class="back-btn" id="backBtn">
                            ← 返回
                        </button>
                        <div class="doctor-logo">
                            <span class="logo-icon">📊</span>
                            <span class="logo-text">评估记录</span>
                        </div>
                    </div>
                    <div class="doctor-header-right">
                        <span class="doctor-user-label">医生</span>
                        <div class="doctor-avatar" id="doctorAvatar"></div>
                    </div>
                </header>

                <!-- 主内容区域 -->
                <main class="assessment-main">
                    <!-- 统计卡片 -->
                    <div class="stats-cards" id="statsCards">
                        <div class="stat-card total">
                            <div class="stat-icon">📋</div>
                            <div class="stat-info">
                                <div class="stat-number" id="totalCount">--</div>
                                <div class="stat-label">总评估次数</div>
                            </div>
                        </div>
                        <div class="stat-card today">
                            <div class="stat-icon">📅</div>
                            <div class="stat-info">
                                <div class="stat-number" id="todayCount">--</div>
                                <div class="stat-label">今日评估</div>
                            </div>
                        </div>
                        <div class="stat-card abnormal">
                            <div class="stat-icon">⚠️</div>
                            <div class="stat-info">
                                <div class="stat-number" id="abnormalCount">--</div>
                                <div class="stat-label">异常警报</div>
                            </div>
                        </div>
                    </div>

                    <!-- 类型统计 -->
                    <div class="type-stats">
                        <div class="type-stat-item">
                            <span class="type-icon">😢</span>
                            <span class="type-name">抑郁量表</span>
                            <span class="type-count" id="depressionCount">--</span>
                        </div>
                        <div class="type-stat-item">
                            <span class="type-icon">😰</span>
                            <span class="type-name">焦虑量表</span>
                            <span class="type-count" id="anxietyCount">--</span>
                        </div>
                        <div class="type-stat-item">
                            <span class="type-icon">🤕</span>
                            <span class="type-name">疼痛量表</span>
                            <span class="type-count" id="painCount">--</span>
                        </div>
                    </div>

                    <!-- 筛选和搜索 -->
                    <div class="filter-toolbar">
                        <div class="filter-tabs">
                            <button class="filter-tab active" data-type="all">全部</button>
                            <button class="filter-tab" data-type="depression">抑郁量表</button>
                            <button class="filter-tab" data-type="anxiety">焦虑量表</button>
                            <button class="filter-tab" data-type="pain">疼痛量表</button>
                        </div>
                        <div class="search-box">
                            <input type="text" id="searchInput" placeholder="搜索患者姓名...">
                        </div>
                    </div>

                    <!-- 评估记录列表 -->
                    <div class="assessment-list" id="assessmentList">
                        <!-- 加载中状态 -->
                        <div class="loading-state">
                            <div class="loading-spinner"></div>
                            <p>加载中...</p>
                        </div>
                    </div>

                    <!-- 空状态 -->
                    <div class="empty-state" id="emptyState" style="display: none;">
                        <span class="empty-icon">📊</span>
                        <p>暂无评估记录</p>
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
            </div>

            <style>
                /* ========================================
                   评估记录页面样式
                   ======================================== */

                .assessment-records-page {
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
                .assessment-main {
                    flex: 1;
                    padding: 24px 32px;
                    max-width: 1400px;
                    margin: 0 auto;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* ========================================
                   统计卡片
                   ======================================== */
                .stats-cards {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                    margin-bottom: 20px;
                }

                .stat-card {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    border: 1px solid #EBEEF5;
                    transition: all 0.3s;
                }

                .stat-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }

                .stat-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 24px;
                }

                .stat-card.total .stat-icon {
                    background: linear-gradient(135deg, #E8F4FD 0%, #D4EDFC 100%);
                }

                .stat-card.today .stat-icon {
                    background: linear-gradient(135deg, #E8F8F5 0%, #D1F2EB 100%);
                }

                .stat-card.abnormal .stat-icon {
                    background: linear-gradient(135deg, #FEF0F0 0%, #FDE2E2 100%);
                }

                .stat-info {
                    flex: 1;
                }

                .stat-number {
                    font-size: 28px;
                    font-weight: 700;
                    color: #2C3E50;
                }

                .stat-card.abnormal .stat-number {
                    color: #F56C6C;
                }

                .stat-label {
                    font-size: 13px;
                    color: #909399;
                    margin-top: 4px;
                }

                /* ========================================
                   类型统计
                   ======================================== */
                .type-stats {
                    display: flex;
                    gap: 16px;
                    margin-bottom: 20px;
                }

                .type-stat-item {
                    background: white;
                    border-radius: 8px;
                    padding: 12px 20px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    border: 1px solid #EBEEF5;
                    flex: 1;
                }

                .type-icon {
                    font-size: 20px;
                }

                .type-name {
                    font-size: 14px;
                    color: #606266;
                    flex: 1;
                }

                .type-count {
                    font-size: 16px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                /* ========================================
                   筛选工具栏
                   ======================================== */
                .filter-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                .filter-tabs {
                    display: flex;
                    gap: 8px;
                }

                .filter-tab {
                    padding: 8px 16px;
                    background: white;
                    border: 1px solid #DCDFE6;
                    border-radius: 20px;
                    font-size: 13px;
                    color: #606266;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .filter-tab:hover {
                    border-color: #409EFF;
                    color: #409EFF;
                }

                .filter-tab.active {
                    background: #409EFF;
                    border-color: #409EFF;
                    color: white;
                }

                .search-box {
                    width: 240px;
                }

                .search-box input {
                    width: 100%;
                    padding: 10px 16px;
                    border: 1px solid #DCDFE6;
                    border-radius: 20px;
                    font-size: 13px;
                    transition: all 0.3s;
                }

                .search-box input:focus {
                    outline: none;
                    border-color: #409EFF;
                    box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
                }

                /* ========================================
                   评估记录列表
                   ======================================== */
                .assessment-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .assessment-item {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    border: 1px solid #EBEEF5;
                    transition: all 0.3s;
                    cursor: pointer;
                }

                .assessment-item:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    border-color: #409EFF;
                }

                .assessment-item.abnormal {
                    border-left: 4px solid #E6A23C;
                    background: linear-gradient(90deg, #FDF6EC 0%, #FFFFFF 20%);
                }

                .assessment-item.danger {
                    border-left: 4px solid #F56C6C;
                    background: linear-gradient(90deg, #FEF0F0 0%, #FFFFFF 20%);
                }

                .patient-avatar {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #FFB6D9 0%, #A8D8EA 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 18px;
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

                .assessment-info {
                    flex: 1;
                    min-width: 0;
                }

                .assessment-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 8px;
                }

                .patient-name {
                    font-size: 15px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .assessment-type-tag {
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: 500;
                }

                .assessment-type-tag.depression {
                    background: #E8F4FD;
                    color: #409EFF;
                }

                .assessment-type-tag.anxiety {
                    background: #FDF6EC;
                    color: #E6A23C;
                }

                .assessment-type-tag.pain {
                    background: #FEF0F0;
                    color: #F56C6C;
                }

                .assessment-meta {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    font-size: 13px;
                    color: #909399;
                }

                .assessment-score {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .score-value {
                    font-weight: 600;
                    color: #2C3E50;
                }

                .score-value.abnormal {
                    color: #E6A23C;
                }

                .score-value.danger {
                    color: #F56C6C;
                }

                .assessment-level {
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    background: #F5F7FA;
                    color: #606266;
                }

                .assessment-level.mild {
                    background: #FDF6EC;
                    color: #E6A23C;
                }

                .assessment-level.moderate {
                    background: #FEF0F0;
                    color: #F56C6C;
                }

                .assessment-level.severe {
                    background: #F56C6C;
                    color: white;
                }

                .assessment-time {
                    font-size: 12px;
                    color: #C0C4CC;
                    white-space: nowrap;
                }

                .assessment-actions {
                    display: flex;
                    gap: 8px;
                }

                .action-btn {
                    padding: 8px 16px;
                    border-radius: 6px;
                    font-size: 13px;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .action-btn.primary {
                    background: #409EFF;
                    color: white;
                    border: none;
                }

                .action-btn.primary:hover {
                    background: #66B1FF;
                }

                /* ========================================
                   加载状态
                   ======================================== */
                .loading-state {
                    text-align: center;
                    padding: 60px 20px;
                }

                .loading-spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid #EBEEF5;
                    border-top-color: #409EFF;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 16px;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                .loading-state p {
                    font-size: 14px;
                    color: #909399;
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
                @media (max-width: 992px) {
                    .stats-cards {
                        grid-template-columns: 1fr;
                    }

                    .type-stats {
                        flex-wrap: wrap;
                    }

                    .type-stat-item {
                        flex: 1 1 calc(50% - 8px);
                        min-width: 140px;
                    }
                }

                @media (max-width: 768px) {
                    .doctor-header-left {
                        padding-left: 16px;
                    }

                    .doctor-header-right {
                        padding-right: 16px;
                    }

                    .assessment-main {
                        padding: 16px;
                    }

                    .filter-toolbar {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .filter-tabs {
                        flex-wrap: wrap;
                    }

                    .search-box {
                        width: 100%;
                    }

                    .assessment-item {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .assessment-meta {
                        flex-wrap: wrap;
                    }

                    .assessment-actions {
                        width: 100%;
                        margin-top: 12px;
                    }

                    .action-btn {
                        flex: 1;
                        text-align: center;
                    }
                }
            </style>
        `;
    }

    // 加载数据
    async loadData() {
        try {
            // 并行加载统计数据和评估记录
            const [statsResponse, assessmentsResponse] = await Promise.all([
                this.fetchStats(),
                this.fetchAssessments()
            ]);

            this.stats = statsResponse || {};
            this.assessments = assessmentsResponse?.data || [];

            this.updateStatsUI();
            this.renderAssessmentList();
        } catch (error) {
            console.error('加载数据失败:', error);
            this.showError('加载数据失败，请稍后重试');
        }
    }

    // 获取统计数据
    async fetchStats() {
        const response = await fetch('/api/v1/doctor/assessments/stats', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('child_care_token')}`
            }
        });

        if (!response.ok) {
            throw new Error('获取统计数据失败');
        }

        return response.json();
    }

    // 获取评估记录
    async fetchAssessments(type = null) {
        let url = '/api/v1/doctor/assessments';
        if (type && type !== 'all') {
            url += `?type=${type}`;
        }

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('child_care_token')}`
            }
        });

        if (!response.ok) {
            throw new Error('获取评估记录失败');
        }

        return response.json();
    }

    // 更新统计UI
    updateStatsUI() {
        const stats = this.stats || {};

        document.getElementById('totalCount').textContent = stats.total_count || 0;
        document.getElementById('todayCount').textContent = stats.today_count || 0;
        document.getElementById('abnormalCount').textContent = stats.abnormal_count || 0;
        document.getElementById('depressionCount').textContent = stats.depression_count || 0;
        document.getElementById('anxietyCount').textContent = stats.anxiety_count || 0;
        document.getElementById('painCount').textContent = stats.pain_count || 0;
    }

    // 渲染评估记录列表
    renderAssessmentList() {
        const listContainer = document.getElementById('assessmentList');
        const emptyState = document.getElementById('emptyState');

        if (!listContainer) return;

        // 应用筛选
        let filteredList = this.assessments;

        // 按类型筛选
        if (this.currentFilter !== 'all') {
            filteredList = filteredList.filter(a => a.assessment_type === this.currentFilter);
        }

        // 按关键词搜索
        if (this.searchKeyword) {
            const keyword = this.searchKeyword.toLowerCase();
            filteredList = filteredList.filter(a => {
                const patientName = a.patient?.nickname || a.patient?.username || '';
                return patientName.toLowerCase().includes(keyword);
            });
        }

        if (filteredList.length === 0) {
            listContainer.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        listContainer.style.display = 'flex';
        emptyState.style.display = 'none';

        listContainer.innerHTML = filteredList.map(assessment => this.renderAssessmentItem(assessment)).join('');
    }

    // 渲染单个评估记录
    renderAssessmentItem(assessment) {
        const patient = assessment.patient || {};
        const initial = (patient.nickname || patient.username || '?').charAt(0).toUpperCase();
        const avatarHTML = patient.avatar_url
            ? `<img src="${patient.avatar_url}?t=${Date.now()}" alt="头像">`
            : initial;

        const typeInfo = this.getTypeInfo(assessment.assessment_type);
        const scoreLevel = this.getScoreLevel(assessment.assessment_type, assessment.score);
        const isAbnormal = this.isAbnormalScore(assessment.assessment_type, assessment.score);
        const isDanger = this.isDangerScore(assessment.assessment_type, assessment.score);

        const itemClass = isDanger ? 'danger' : (isAbnormal ? 'abnormal' : '');
        const scoreClass = isDanger ? 'danger' : (isAbnormal ? 'abnormal' : '');

        return `
            <div class="assessment-item ${itemClass}" data-id="${assessment.id}">
                <div class="patient-avatar">${avatarHTML}</div>
                <div class="assessment-info">
                    <div class="assessment-header">
                        <span class="patient-name">${patient.nickname || patient.username || '未知患者'}</span>
                        <span class="assessment-type-tag ${assessment.assessment_type}">${typeInfo.name}</span>
                    </div>
                    <div class="assessment-meta">
                        <span class="assessment-score">
                            得分：<span class="score-value ${scoreClass}">${assessment.score}</span>分
                        </span>
                        <span class="assessment-level ${scoreLevel.class}">${assessment.level || scoreLevel.label}</span>
                        <span class="assessment-time">${this.formatDateTime(assessment.created_at)}</span>
                    </div>
                </div>
                <div class="assessment-actions">
                    <button class="action-btn primary" data-patient-id="${patient.id}">查看患者</button>
                </div>
            </div>
        `;
    }

    // 获取量表类型信息
    getTypeInfo(type) {
        const types = {
            'depression': { name: '抑郁量表', icon: '😢' },
            'anxiety': { name: '焦虑量表', icon: '😰' },
            'pain': { name: '疼痛量表', icon: '🤕' }
        };
        return types[type] || { name: '未知量表', icon: '📊' };
    }

    // 根据分数获取等级
    getScoreLevel(type, score) {
        if (type === 'depression') {
            if (score <= 15) return { label: '正常', class: '' };
            if (score <= 20) return { label: '轻度抑郁', class: 'mild' };
            if (score <= 25) return { label: '中度抑郁', class: 'moderate' };
            return { label: '重度抑郁', class: 'severe' };
        } else if (type === 'anxiety') {
            if (score < 23) return { label: '正常', class: '' };
            if (score <= 29) return { label: '轻度焦虑', class: 'mild' };
            if (score <= 39) return { label: '中度焦虑', class: 'moderate' };
            return { label: '重度焦虑', class: 'severe' };
        } else if (type === 'pain') {
            if (score <= 2) return { label: '正常', class: '' };
            if (score === 4) return { label: '轻度疼痛', class: 'mild' };
            if (score === 6) return { label: '中度疼痛', class: 'moderate' };
            return { label: '严重疼痛', class: 'severe' };
        }
        return { label: '未知', class: '' };
    }

    // 判断是否异常
    isAbnormalScore(type, score) {
        if (type === 'depression') return score > 15;
        if (type === 'anxiety') return score >= 23;
        if (type === 'pain') return score >= 4;
        return false;
    }

    // 判断是否危险（重度）
    isDangerScore(type, score) {
        if (type === 'depression') return score > 25;
        if (type === 'anxiety') return score >= 40;
        if (type === 'pain') return score >= 8;
        return false;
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

        // 筛选标签点击
        const filterTabs = document.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', async (e) => {
                // 更新激活状态
                filterTabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');

                // 更新筛选
                this.currentFilter = e.target.dataset.type;

                // 重新加载数据
                try {
                    const response = await this.fetchAssessments(this.currentFilter);
                    this.assessments = response?.data || [];
                    this.renderAssessmentList();
                } catch (error) {
                    console.error('加载评估记录失败:', error);
                }
            });
        });

        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchKeyword = e.target.value.trim();
                this.renderAssessmentList();
            });
        }

        // 查看患者按钮点击
        const listContainer = document.getElementById('assessmentList');
        if (listContainer) {
            listContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.action-btn');
                if (btn) {
                    const patientId = btn.dataset.patientId;
                    if (patientId && typeof router !== 'undefined') {
                        // 跳转到患者详情页（可以扩展）
                        router.navigate(`/doctor/patients`);
                    }
                }
            });
        }
    }

    // 格式化日期时间
    formatDateTime(dateString) {
        if (!dateString) return '--';
        const date = new Date(dateString);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    // 显示错误
    showError(message) {
        const listContainer = document.getElementById('assessmentList');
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
window.AssessmentRecordsPage = AssessmentRecordsPage;
export { AssessmentRecordsPage };
