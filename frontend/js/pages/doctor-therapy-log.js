/**
 * 医生端疗愈日志页面
 * 查看患者的AI叙事疗愈记录
 */

class DoctorTherapyLogPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.sessions = [];
        this.analyses = {};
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

        // 隐藏患儿端导航栏
        const navigation = document.getElementById('navigation');
        if (navigation) {
            navigation.style.display = 'none';
        }

        this.container.innerHTML = this.getHTML();
        await this.loadSessions();
        this.attachEventListeners();
    }

    getHTML() {
        return `
            <div class="doctor-therapy-log-page">
                <!-- 主内容区域 -->
                <main class="therapy-log-main">
                    <!-- 页面标题区域 -->
                    <div class="page-title-section">
                        <h1 class="page-title">🌱 疗愈日志</h1>
                        <p class="page-subtitle">查看患者的AI叙事疗愈记录和分析报告</p>
                    </div>
                    <!-- 筛选工具栏 -->
                    <div class="therapy-toolbar">
                        <div class="filter-group">
                            <select id="statusFilter" class="filter-select">
                                <option value="">全部状态</option>
                                <option value="active">进行中</option>
                                <option value="completed">已完成</option>
                            </select>
                            <select id="riskFilter" class="filter-select">
                                <option value="">全部风险</option>
                                <option value="high">高风险</option>
                                <option value="medium">中风险</option>
                                <option value="low">低风险</option>
                            </select>
                        </div>
                        <div class="session-count">
                            共 <span id="sessionCount">0</span> 条疗愈记录
                        </div>
                    </div>

                    <!-- 疗愈记录列表 -->
                    <div class="therapy-sessions-list" id="sessionsList">
                        <!-- 将通过JS动态生成 -->
                    </div>

                    <!-- 空状态 -->
                    <div class="empty-state" id="emptyState" style="display: none;">
                        <span class="empty-icon">🌱</span>
                        <p>暂无疗愈记录</p>
                    </div>
                </main>

                <!-- 底部版权信息 -->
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

                <!-- 疗愈详情弹窗 -->
                <div class="therapy-detail-modal" id="therapyDetailModal" style="display: none;">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>疗愈详情</h3>
                            <div class="header-actions">
                                <button class="export-text-btn" id="exportTextBtn" style="display: none;">
                                    <span class="export-icon">📄</span>
                                    <span class="export-text">导出报告</span>
                                </button>
                                <button class="close-btn" id="closeModal">×</button>
                            </div>
                        </div>
                        <div class="modal-body" id="modalBody">
                            <!-- 将通过JS动态生成 -->
                        </div>
                    </div>
                </div>
            </div>

            <style>
                /* ========================================
                   医生端疗愈日志页面样式
                   ======================================== */

                .doctor-therapy-log-page {
                    min-height: 100vh;
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                    display: flex;
                    flex-direction: column;
                }

                /* 主内容区域 */
                .therapy-log-main {
                    flex: 1;
                    padding: 24px;
                    max-width: 1200px;
                    margin: 0 auto;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* 页面标题 */
                .page-title-section {
                    margin-bottom: 24px;
                    text-align: center;
                }

                .page-title {
                    font-size: 28px;
                    color: #2C3E50;
                    margin: 0 0 8px;
                }

                .page-subtitle {
                    font-size: 14px;
                    color: #8B7E9B;
                    margin: 0;
                }

                /* 工具栏 */
                .therapy-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                }

                .filter-group {
                    display: flex;
                    gap: 12px;
                }

                .filter-select {
                    padding: 8px 12px;
                    border: 1px solid #DCDFE6;
                    border-radius: 6px;
                    font-size: 14px;
                    background: white;
                }

                .session-count {
                    font-size: 14px;
                    color: #909399;
                }

                /* 疗愈记录卡片 */
                .therapy-session-card {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    margin-bottom: 16px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                    display: flex;
                    gap: 20px;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .therapy-session-card:hover {
                    box-shadow: 0 4px 16px rgba(0,0,0,0.1);
                    transform: translateY(-2px);
                }

                .session-thumbnail {
                    width: 100px;
                    height: 100px;
                    border-radius: 8px;
                    overflow: hidden;
                    flex-shrink: 0;
                }

                .session-thumbnail img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .session-info {
                    flex: 1;
                }

                .session-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 12px;
                }

                .session-title {
                    font-size: 16px;
                    font-weight: 600;
                    color: #2C3E50;
                    margin: 0 0 4px;
                }

                .session-patient {
                    font-size: 14px;
                    color: #606266;
                }

                .session-status {
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 12px;
                }

                .status-active {
                    background: #E6F7FF;
                    color: #1890FF;
                }

                .status-completed {
                    background: #F6FFED;
                    color: #52C41A;
                }

                .session-meta {
                    display: flex;
                    gap: 16px;
                    font-size: 13px;
                    color: #909399;
                    margin-bottom: 8px;
                }

                .session-summary {
                    font-size: 14px;
                    color: #606266;
                    line-height: 1.5;
                }

                .emotion-tag {
                    display: inline-block;
                    padding: 2px 8px;
                    background: #FFF0F5;
                    color: #EB2F96;
                    border-radius: 4px;
                    font-size: 12px;
                    margin-left: 8px;
                }

                .risk-badge {
                    display: inline-block;
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    margin-left: 8px;
                }

                .risk-high {
                    background: #FFF1F0;
                    color: #F5222D;
                }

                .risk-medium {
                    background: #FFF7E6;
                    color: #FA8C16;
                }

                .risk-low {
                    background: #F6FFED;
                    color: #52C41A;
                }

                .session-actions {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    gap: 8px;
                }

                .btn-analyze {
                    padding: 8px 16px;
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border: none;
                    border-radius: 6px;
                    font-size: 13px;
                    cursor: pointer;
                    white-space: nowrap;
                }

                .btn-analyze:hover {
                    opacity: 0.9;
                }

                /* 空状态 */
                .empty-state {
                    text-align: center;
                    padding: 60px 20px;
                    color: #909399;
                }

                .empty-icon {
                    font-size: 48px;
                    display: block;
                    margin-bottom: 16px;
                }

                /* 弹窗样式 */
                .therapy-detail-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                }

                .therapy-detail-modal .modal-content {
                    background: white;
                    border-radius: 12px;
                    width: 90%;
                    max-width: 800px;
                    max-height: 80vh;
                    overflow-y: auto;
                }

                .therapy-detail-modal .modal-header {
                    padding: 16px 20px;
                    border-bottom: 1px solid #EBEEF5;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .therapy-detail-modal .modal-header h3 {
                    margin: 0;
                    font-size: 18px;
                }

                .close-btn {
                    width: 32px;
                    height: 32px;
                    border: none;
                    background: #F5F7FA;
                    border-radius: 50%;
                    font-size: 18px;
                    cursor: pointer;
                }

                .header-actions {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .export-text-btn {
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    border: none;
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    transition: all 0.2s;
                }

                .export-text-btn:hover {
                    opacity: 0.9;
                    transform: translateY(-1px);
                }

                .export-text-btn.loading {
                    opacity: 0.7;
                    cursor: not-allowed;
                    pointer-events: none;
                }

                .export-icon {
                    font-size: 16px;
                }

                .therapy-detail-modal .modal-body {
                    padding: 20px;
                }

                /* 对话记录样式 */
                .dialogue-history {
                    margin-bottom: 24px;
                }

                .dialogue-history h4 {
                    font-size: 16px;
                    color: #2C3E50;
                    margin: 0 0 16px;
                }

                .dialogue-messages {
                    max-height: 300px;
                    overflow-y: auto;
                    padding: 12px;
                    background: #F5F7FA;
                    border-radius: 8px;
                }

                .dialogue-message {
                    margin-bottom: 12px;
                    display: flex;
                    flex-direction: column;
                }

                .dialogue-message.ai {
                    align-items: flex-start;
                }

                .dialogue-message.patient {
                    align-items: flex-end;
                }

                .message-role {
                    font-size: 12px;
                    color: #909399;
                    margin-bottom: 4px;
                }

                .dialogue-message .message-content {
                    max-width: 80%;
                    padding: 10px 14px;
                    border-radius: 12px;
                    font-size: 14px;
                    line-height: 1.5;
                }

                .dialogue-message.ai .message-content {
                    background: white;
                    color: #2C3E50;
                }

                .dialogue-message.patient .message-content {
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                }

                /* 分析报告样式 */
                .analysis-report {
                    background: #F5F7FA;
                    border-radius: 8px;
                    padding: 16px;
                }

                .analysis-report h4 {
                    font-size: 16px;
                    color: #2C3E50;
                    margin: 0 0 16px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .analysis-section {
                    margin-bottom: 16px;
                }

                .analysis-section:last-child {
                    margin-bottom: 0;
                }

                .analysis-section label {
                    font-size: 13px;
                    color: #909399;
                    display: block;
                    margin-bottom: 4px;
                }

                .analysis-section p {
                    font-size: 14px;
                    color: #2C3E50;
                    margin: 0;
                    line-height: 1.6;
                }

                .themes-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .theme-tag {
                    padding: 4px 12px;
                    background: #E6F7FF;
                    color: #1890FF;
                    border-radius: 12px;
                    font-size: 13px;
                }

                .analyze-btn {
                    width: 100%;
                    padding: 12px;
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 15px;
                    cursor: pointer;
                    margin-top: 16px;
                }

                .analyze-btn:hover {
                    opacity: 0.9;
                }

                .analyze-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                /* 底部样式 */
                .page-footer {
                    padding: 20px 32px;
                    text-align: center;
                    color: #909399;
                    font-size: 13px;
                    border-top: none;
                    background: transparent;
                }

                .copyright {
                    margin: 0 0 8px;
                }

                .icp-info {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                .icp-info a {
                    color: #909399;
                    text-decoration: none;
                    font-size: 12px;
                }

                .icp-info a:hover {
                    color: #666;
                }

                .police-record {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .police-icon {
                    width: 14px;
                    height: 14px;
                }

                /* 响应式设计 */
                @media (max-width: 768px) {
                    html, body { overflow-x: hidden; max-width: 100vw; }
                    .doctor-therapy-log-page { overflow-x: hidden; }
                    .therapy-log-main { padding: 16px; overflow-x: hidden; }
                    .page-title { font-size: 22px; }
                    .page-subtitle { font-size: 13px; }
                    .therapy-toolbar {
                        flex-direction: column;
                        gap: 12px;
                        align-items: stretch;
                    }
                    .filter-group { flex-wrap: wrap; }
                    .filter-select { flex: 1; min-width: 0; }
                    .session-count { text-align: center; }
                    .therapy-session-card {
                        flex-direction: column;
                        gap: 12px;
                    }
                    .session-thumbnail { width: 100%; height: 150px; }
                    .session-header { flex-direction: column; gap: 8px; }
                    .session-meta { flex-wrap: wrap; gap: 8px; }
                    .session-actions { flex-direction: row; justify-content: flex-start; }
                    .therapy-detail-modal .modal-content { width: 95%; max-height: 90vh; }
                    .therapy-detail-modal .modal-body { padding: 16px; }
                    .dialogue-message .message-content { max-width: 90%; }
                }

                @media (max-width: 480px) {
                    .therapy-log-main { padding: 12px; }
                    .page-title { font-size: 18px; }
                    .page-title-section { margin-bottom: 16px; }
                    .filter-select { padding: 6px 10px; font-size: 13px; }
                    .therapy-session-card { padding: 12px; }
                    .session-thumbnail { height: 120px; }
                    .session-title { font-size: 14px; }
                    .session-patient { font-size: 13px; }
                    .session-meta { font-size: 12px; }
                    .session-summary { font-size: 13px; }
                    .btn-analyze { padding: 6px 12px; font-size: 12px; }
                    .therapy-detail-modal .modal-header { padding: 12px 16px; }
                    .therapy-detail-modal .modal-header h3 { font-size: 16px; }
                    .dialogue-messages { padding: 10px; }
                    .dialogue-message .message-content { font-size: 13px; padding: 8px 12px; }
                }
            </style>
        `;
    }

    async loadSessions() {
        try {
            const statusFilter = document.getElementById('statusFilter')?.value || '';
            const riskFilter = document.getElementById('riskFilter')?.value || '';

            let url = '/doctor/therapy/sessions';
            const params = [];
            if (statusFilter) params.push(`status=${statusFilter}`);
            if (params.length > 0) url += '?' + params.join('&');

            const response = await window.authService.request(url);
            this.sessions = response.data || [];

            // 始终加载分析报告，用于显示风险等级标签
            await this.loadAnalyses();

            // 如果有风险筛选，过滤会话
            if (riskFilter) {
                this.sessions = this.sessions.filter(session => {
                    const analysis = this.analyses[session.id];
                    return analysis && analysis.risk_level === riskFilter;
                });
            }

            this.renderSessions();
        } catch (error) {
            console.error('加载疗愈记录失败:', error);
            this.sessions = [];
            this.renderSessions();
        }
    }

    async loadAnalyses() {
        try {
            const response = await window.authService.request('/doctor/therapy/analyses');
            const analyses = response.data || [];
            this.analyses = {};
            analyses.forEach(a => {
                this.analyses[a.session_id] = a;
            });
        } catch (error) {
            console.error('加载分析报告失败:', error);
            this.analyses = {};
        }
    }

    renderSessions() {
        const listContainer = document.getElementById('sessionsList');
        const emptyState = document.getElementById('emptyState');
        const countSpan = document.getElementById('sessionCount');

        if (!listContainer) return;

        countSpan.textContent = this.sessions.length;

        if (this.sessions.length === 0) {
            listContainer.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        listContainer.innerHTML = this.sessions.map((session, index) => this.renderSessionCard(session, index)).join('');
    }

    renderSessionCard(session, index) {
        const statusClass = session.status === 'active' ? 'status-active' : 'status-completed';
        const statusText = session.status === 'active' ? '进行中' : '已完成';

        const analysis = this.analyses[session.id];
        const riskBadge = analysis
            ? `<span class="risk-badge risk-${analysis.risk_level}">${analysis.risk_level === 'high' ? '高风险' : analysis.risk_level === 'medium' ? '中风险' : '低风险'}</span>`
            : '';

        const patientName = session.user?.nickname || session.user?.username || '未知患者';
        const date = session.created_at ? new Date(session.created_at).toLocaleString('zh-CN') : '未知时间';

        return `
            <div class="therapy-session-card" data-session-id="${session.id}" data-index="${index}">
                <div class="session-thumbnail">
                    ${session.drawing?.image_data
                        ? `<img src="${session.drawing.image_data}" alt="画作">`
                        : '<div style="width:100%;height:100%;background:#F5F7FA;display:flex;align-items:center;justify-content:center;">🎨</div>'
                    }
                </div>
                <div class="session-info">
                    <div class="session-header">
                        <div>
                            <h3 class="session-title">${session.title || '疗愈对话'}</h3>
                            <p class="session-patient">患者：${patientName}</p>
                        </div>
                        <span class="session-status ${statusClass}">${statusText}</span>
                    </div>
                    <div class="session-meta">
                        <span>📅 ${date}</span>
                        <span>💬 ${session.messages?.length || 0} 条消息</span>
                        ${session.emotion_tag ? `<span class="emotion-tag">${session.emotion_tag}</span>` : ''}
                        ${riskBadge}
                    </div>
                    ${session.summary ? `<p class="session-summary">${session.summary}</p>` : ''}
                </div>
                <div class="session-actions">
                    <button class="btn-analyze" data-session-id="${session.id}">查看详情</button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // 筛选器变化
        document.getElementById('statusFilter')?.addEventListener('change', () => this.loadSessions());
        document.getElementById('riskFilter')?.addEventListener('change', () => this.loadSessions());

        // 查看详情按钮
        this.container.querySelectorAll('.btn-analyze').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const sessionId = parseInt(e.target.dataset.sessionId);
                this.showSessionDetail(sessionId);
            });
        });

        // 卡片点击
        this.container.querySelectorAll('.therapy-session-card').forEach(card => {
            card.addEventListener('click', () => {
                const sessionId = parseInt(card.dataset.sessionId);
                this.showSessionDetail(sessionId);
            });
        });

        // 关闭弹窗
        document.getElementById('closeModal')?.addEventListener('click', () => {
            document.getElementById('therapyDetailModal').style.display = 'none';
        });
    }

    async showSessionDetail(sessionId) {
        const modal = document.getElementById('therapyDetailModal');
        const modalBody = document.getElementById('modalBody');

        if (!modal || !modalBody) return;

        modal.style.display = 'flex';
        modalBody.innerHTML = '<p style="text-align:center;padding:20px;">加载中...</p>';

        try {
            // 获取会话详情
            const response = await window.authService.request(`/doctor/therapy/sessions/${sessionId}`);
            const session = response.data;
            let analysis = response.analysis;

            // 如果会话已完成但没有分析报告，自动生成
            if (session.status === 'completed' && !analysis && session.messages && session.messages.length > 0) {
                // 显示正在生成的状态
                modalBody.innerHTML = `
                    ${session.drawing?.image_data ? `
                        <div style="text-align:center;margin-bottom:20px;">
                            <img src="${session.drawing.image_data}" alt="画作" style="max-width:200px;border-radius:8px;">
                        </div>
                    ` : ''}

                    <div class="dialogue-history">
                        <h4>对话记录</h4>
                        <div class="dialogue-messages">
                            ${session.messages?.map(msg => `
                                <div class="dialogue-message ${msg.role === 'ai' ? 'ai' : 'patient'}">
                                    <span class="message-role">${msg.role === 'ai' ? '🌱 小语' : '👤 患者'}</span>
                                    <div class="message-content">${this.escapeHtml(msg.content)}</div>
                                </div>
                            `).join('') || '<p>暂无对话记录</p>'}
                        </div>
                    </div>

                    <div class="analysis-report">
                        <h4>📊 AI分析报告</h4>
                        <div style="text-align:center;padding:30px;">
                            <div class="analysis-loading">
                                <div class="loading-spinner"></div>
                                <p style="color:#667eea;margin-top:12px;">正在生成AI分析报告...</p>
                                <p style="color:#909399;font-size:12px;margin-top:4px;">请稍候，AI正在分析对话内容</p>
                            </div>
                        </div>
                    </div>

                    <style>
                        .analysis-loading .loading-spinner {
                            width: 40px;
                            height: 40px;
                            border: 3px solid #E6E8EB;
                            border-top-color: #667eea;
                            border-radius: 50%;
                            animation: spin 1s linear infinite;
                            margin: 0 auto;
                        }
                        @keyframes spin {
                            to { transform: rotate(360deg); }
                        }
                    </style>
                `;

                // 调用API生成分析报告
                try {
                    const analyzeResult = await window.authService.request(`/doctor/therapy/sessions/${sessionId}/analyze`, {
                        method: 'POST'
                    });
                    analysis = analyzeResult.data;
                    console.log('AI分析报告生成成功:', analysis);
                } catch (error) {
                    console.error('自动生成分析报告失败:', error);
                }
            }

            // 渲染最终内容
            modalBody.innerHTML = `
                ${session.drawing?.image_data ? `
                    <div style="text-align:center;margin-bottom:20px;">
                        <img src="${session.drawing.image_data}" alt="画作" style="max-width:200px;border-radius:8px;">
                    </div>
                ` : ''}

                <div class="dialogue-history">
                    <h4>对话记录</h4>
                    <div class="dialogue-messages">
                        ${session.messages?.map(msg => `
                            <div class="dialogue-message ${msg.role === 'ai' ? 'ai' : 'patient'}">
                                <span class="message-role">${msg.role === 'ai' ? '🌱 小语' : '👤 患者'}</span>
                                <div class="message-content">${this.escapeHtml(msg.content)}</div>
                            </div>
                        `).join('') || '<p>暂无对话记录</p>'}
                    </div>
                </div>

                <div class="analysis-report">
                    <h4>📊 AI分析报告</h4>
                    ${analysis ? this.renderAnalysis(analysis) : `
                        <div style="text-align:center;padding:20px;">
                            <p style="color:#909399;">${session.status !== 'completed' ? '会话尚未完成，无法生成分析报告' : '暂无足够对话内容进行分析'}</p>
                        </div>
                    `}
                </div>
            `;

            // 更新分析报告缓存
            if (analysis) {
                this.analyses[sessionId] = analysis;
            }

            // 控制导出按钮显示/隐藏，并绑定事件
            const exportBtn = document.getElementById('exportTextBtn');
            if (exportBtn) {
                // 只有在有分析报告时才显示导出按钮
                exportBtn.style.display = analysis ? 'flex' : 'none';
                // 绑定导出事件
                exportBtn.onclick = () => this.exportAnalysisToPDF(session, analysis);
            }

        } catch (error) {
            console.error('获取会话详情失败:', error);
            modalBody.innerHTML = '<p style="text-align:center;color:#F56C6C;">加载失败，请稍后重试</p>';
        }
    }

    renderAnalysis(analysis) {
        let themes = [];
        try {
            themes = JSON.parse(analysis.key_themes || '[]');
        } catch (e) {
            themes = [];
        }

        return `
            <div class="analysis-section">
                <label>情绪状态</label>
                <p>${this.escapeHtml(analysis.emotional_state || '未分析')}</p>
            </div>
            <div class="analysis-section">
                <label>关键主题</label>
                <div class="themes-list">
                    ${themes.length > 0
                        ? themes.map(t => `<span class="theme-tag">${this.escapeHtml(t)}</span>`).join('')
                        : '<span class="theme-tag">暂无</span>'
                    }
                </div>
            </div>
            <div class="analysis-section">
                <label>叙事模式</label>
                <p>${this.escapeHtml(analysis.narrative_pattern || '未分析')}</p>
            </div>
            <div class="analysis-section">
                <label>干预建议</label>
                <p>${this.escapeHtml(analysis.suggestions || '暂无建议')}</p>
            </div>
            <div class="analysis-section">
                <label>风险等级</label>
                <p><span class="risk-badge risk-${analysis.risk_level}">${
                    analysis.risk_level === 'high' ? '高风险' :
                    analysis.risk_level === 'medium' ? '中风险' : '低风险'
                }</span></p>
            </div>
        `;
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 导出分析报告为PDF（使用html2pdf.js）
    async exportAnalysisToPDF(session, analysis) {
        const exportBtn = document.getElementById('exportTextBtn');
        const exportText = exportBtn?.querySelector('.export-text');
        const originalText = exportText?.textContent;

        let tempContainer = null;

        try {
            // 显示加载状态
            if (exportBtn) exportBtn.classList.add('loading');
            if (exportText) exportText.textContent = '正在生成...';

            // 1. 动态加载 html2pdf.js
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default || html2pdfModule;

            // 2. 构建PDF内容
            const patientName = session.user?.nickname || session.user?.username || '未知患者';
            const date = session.created_at ? new Date(session.created_at).toLocaleString('zh-CN') : '未知时间';

            // 创建临时容器
            tempContainer = document.createElement('div');
            tempContainer.id = 'pdf-export-container';
            tempContainer.style.cssText = `
                position: absolute;
                left: -9999px;
                top: -9999px;
                width: 700px;
                background-color: #ffffff;
                z-index: -1;
                overflow: visible;
            `;

            // 构建HTML内容
            const pdfContent = document.createElement('div');
            pdfContent.className = 'therapy-analysis-pdf';
            pdfContent.innerHTML = `
                <div class="pdf-header" style="text-align: center; padding: 20px 0; border-bottom: 2px solid #667eea;">
                    <h1 style="font-size: 28px; font-weight: 700; color: #000000; margin: 0;">
                        🌱 AI叙事疗愈分析报告
                    </h1>
                    <p style="font-size: 14px; color: #6b7280; margin-top: 8px;">
                        童心画语 - 华北理工大学
                    </p>
                </div>

                <div class="pdf-section" style="padding: 20px 0;">
                    <h2 style="font-size: 18px; font-weight: 700; color: #667eea; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;">
                        📋 基本信息
                    </h2>
                    <div class="info-grid" style="display: grid; grid-template-columns: 140px auto; gap: 10px;">
                        <div style="font-weight: 600; color: #374151;">患者姓名：</div>
                        <div style="color: #1f2937;">${patientName}</div>
                        <div style="font-weight: 600; color: #374151;">疗愈时间：</div>
                        <div style="color: #1f2937;">${date}</div>
                        <div style="font-weight: 600; color: #374151;">会话状态：</div>
                        <div style="color: ${session.status === 'active' ? '#f59e0b' : '#10b981'}; font-weight: 600;">
                            ${session.status === 'active' ? '⚡ 进行中' : '✅ 已完成'}
                        </div>
                        <div style="font-weight: 600; color: #374151;">消息数量：</div>
                        <div style="color: #1f2937;">${session.messages?.length || 0} 条</div>
                    </div>
                </div>

                ${session.drawing?.image_data ? `
                    <div class="pdf-section" style="padding: 20px 0;">
                        <h2 style="font-size: 18px; font-weight: 700; color: #667eea; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;">
                            🎨 画作信息
                        </h2>
                        <div style="text-align: center; padding: 20px; background: #f3f4f6; border-radius: 12px;">
                            <img src="${session.drawing.image_data}" style="max-width: 400px; max-height: 300px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                        </div>
                    </div>
                ` : ''}

                ${session.messages && session.messages.length > 0 ? `
                    <div class="pdf-section" style="padding: 20px 0;">
                        <h2 style="font-size: 18px; font-weight: 700; color: #667eea; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;">
                            💬 对话记录
                        </h2>
                        ${session.messages.map(msg => `
                            <div class="message-block" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                                <div style="font-size: 14px; font-weight: 600; color: ${msg.role === 'ai' ? '#667eea' : '#10b981'}; margin-bottom: 6px;">
                                    ${msg.role === 'ai' ? '🌱 小语' : '👤 患者'}
                                </div>
                                <div style="padding: 12px 16px; border-radius: 12px; font-size: 15px; line-height: 1.7; background-color: ${msg.role === 'ai' ? '#f3f4f6' : '#e8f5e9'}; border: 1px solid #d1d5db;">
                                    ${this.escapeHtml(msg.content)}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${analysis ? `
                    <div class="pdf-section" style="padding: 20px 0;">
                        <h2 style="font-size: 18px; font-weight: 700; color: #667eea; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;">
                            📊 AI分析报告
                        </h2>

                        <div class="analysis-item" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                            <div style="font-weight: 600; color: #374151; margin-bottom: 8px;">情绪状态：</div>
                            <div style="padding: 12px; background: #f3f4f6; border-radius: 8px; color: #1f2937;">
                                ${analysis.emotional_state || '未分析'}
                            </div>
                        </div>

                        <div class="analysis-item" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                            <div style="font-weight: 600; color: #374151; margin-bottom: 8px;">关键主题：</div>
                            <div style="padding: 12px; background: #fef3c7; border-radius: 8px; color: #92400e;">
                                ${(() => {
                                    let themes = [];
                                    try {
                                        themes = JSON.parse(analysis.key_themes || '[]');
                                    } catch (e) {
                                        themes = [];
                                    }
                                    return themes.length > 0 ? themes.join('、') : '暂无';
                                })()}
                            </div>
                        </div>

                        <div class="analysis-item" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                            <div style="font-weight: 600; color: #374151; margin-bottom: 8px;">叙事模式：</div>
                            <div style="padding: 12px; background: #f3f4f6; border-radius: 8px; color: #1f2937;">
                                ${analysis.narrative_pattern || '未分析'}
                            </div>
                        </div>

                        <div class="analysis-item" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                            <div style="font-weight: 600; color: #374151; margin-bottom: 8px;">干预建议：</div>
                            <div style="padding: 12px; background: #e0f2fe; border-radius: 8px; color: #075985; line-height: 1.7;">
                                ${analysis.suggestions || '暂无建议'}
                            </div>
                        </div>

                        <div class="analysis-item" style="page-break-inside: avoid; break-inside: avoid;">
                            <div style="font-weight: 600; color: #374151; margin-bottom: 8px;">风险等级：</div>
                            <div style="display: inline-block; padding: 8px 20px; border-radius: 20px; font-weight: 700;
                                background-color: ${analysis.risk_level === 'high' ? '#fee2e2' : analysis.risk_level === 'medium' ? '#fef3c7' : '#d1fae5'};
                                color: ${analysis.risk_level === 'high' ? '#dc2626' : analysis.risk_level === 'medium' ? '#d97706' : '#059669'};">
                                ${analysis.risk_level === 'high' ? '⚠️ 高风险' : analysis.risk_level === 'medium' ? '⚡ 中风险' : '✅ 低风险'}
                            </div>
                        </div>
                    </div>
                ` : ''}

                <div class="pdf-footer" style="margin-top: 24px; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; text-align: center; color: white;">
                    <p style="font-size: 12px; margin: 0;">
                        报告生成时间：${new Date().toLocaleString('zh-CN')} | 童心画语情绪疗愈系统
                    </p>
                </div>
            `;

            // 3. 样式固化
            this.forceSolidStylesForPDF(pdfContent);

            // 4. 放入临时容器并添加到body
            tempContainer.appendChild(pdfContent);
            document.body.appendChild(tempContainer);

            // 5. 配置PDF参数
            const options = {
                margin: [15, 10, 15, 10],
                filename: `疗愈分析报告_${patientName}_${this.formatDate(new Date())}.pdf`,
                image: { type: 'jpeg', quality: 1.0 },
                html2canvas: {
                    scale: 3,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    windowWidth: 700,
                    scrollY: 0,
                    scrollX: 0
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                },
                pagebreak: { mode: 'css', avoid: '.message-block, .analysis-item' }
            };

            // 6. 生成PDF
            await html2pdf().set(options).from(pdfContent).save();

            this.showToast('PDF报告已成功导出 📄');

        } catch (error) {
            console.error('导出PDF失败:', error);
            this.showToast('导出PDF失败，请稍后重试 😢');
        } finally {
            // 清理临时容器
            if (tempContainer && tempContainer.parentNode) {
                document.body.removeChild(tempContainer);
            }
            // 恢复按钮状态
            if (exportBtn) exportBtn.classList.remove('loading');
            if (exportText) exportText.textContent = originalText;
        }
    }

    /**
     * 样式固化方法 - PDF导出专用
     * 解决PDF导出时颜色变淡、布局错乱等问题
     */
    forceSolidStylesForPDF(rootElement) {
        const allElements = rootElement.querySelectorAll('*');

        allElements.forEach(el => {
            // 强制透明度为1，解决颜色变淡问题
            el.style.setProperty('opacity', '1', 'important');
            el.style.setProperty('overflow', 'visible', 'important');
            el.style.setProperty('max-height', 'none', 'important');

            const tagName = el.tagName.toLowerCase();
            const className = el.className || '';

            // 标题样式固化
            if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
                el.style.setProperty('font-weight', '700', 'important');
            }

            // 消息块和内容块样式固化
            if (className.includes('message-block') || className.includes('analysis-item')) {
                el.style.setProperty('page-break-inside', 'avoid', 'important');
                el.style.setProperty('break-inside', 'avoid', 'important');
            }

            // 图片样式固化
            if (tagName === 'img') {
                el.style.setProperty('max-width', '400px', 'important');
                el.style.setProperty('max-height', '300px', 'important');
            }
        });

        // 最后：强制容器背景纯白
        rootElement.style.cssText = `
            width: 700px;
            overflow: visible;
            background-color: #ffffff;
            opacity: 1;
            padding: 20px;
        `;
    }

    /**
     * 显示提示消息
     * @param {string} message - 提示消息
     */
    showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 12px 24px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            border-radius: 8px;
            font-size: 14px;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        document.body.appendChild(toast);

        // 显示动画
        setTimeout(() => {
            toast.style.opacity = '1';
        }, 10);

        // 3秒后移除
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                if (toast.parentNode) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // 格式化日期
    formatDate(date) {
        return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    }

    destroy() {
        // 恢复患儿端导航栏
        const navigation = document.getElementById('navigation');
        if (navigation) {
            navigation.style.display = '';
        }
        console.log('医生端疗愈日志页面已销毁');
    }
}

window.DoctorTherapyLogPage = DoctorTherapyLogPage;
export { DoctorTherapyLogPage };
