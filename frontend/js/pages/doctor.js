/**
 * 医生端页面组件
 * 专业简洁风格
 */

class DoctorPage {
    constructor(container) {
        this.container = container;
        this.user = null;
        this.alertData = null;
        this.statsData = null;
    }

    async render() {
        // 检查登录状态和角色
        if (!window.authService || !authService.isAuthenticated()) {
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        this.user = authService.getCurrentUser();

        // 检查是否是医生角色
        if (this.user?.role !== 'doctor' && this.user?.role !== 'admin') {
            alert('此页面仅限医生访问');
            if (typeof router !== 'undefined') {
                router.navigate('/');
            }
            return;
        }

        // 立即隐藏患儿端导航栏（在任何异步操作之前）
        const navigation = document.getElementById('navigation');
        if (navigation) {
            navigation.style.display = 'none';
        }

        // 加载警报数据
        await this.loadAlertData();

        // 加载统计数据
        await this.loadStatsData();

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    // 加载警报数据
    async loadAlertData() {
        try {
            const response = await window.authService.getDoctorAlerts();
            this.alertData = response || { data: [], unread_count: 0 };
        } catch (error) {
            console.error('加载警报数据失败:', error);
            this.alertData = { data: [], unread_count: 0 };
        }
    }

    // 加载统计数据
    async loadStatsData() {
        try {
            const response = await window.authService.getAssessmentStats();
            this.statsData = response || {};
        } catch (error) {
            console.error('加载统计数据失败:', error);
            this.statsData = {};
        }
    }

    getHTML() {
        const user = this.user || {};
        const greeting = this.getGreeting();
        const unreadCount = this.alertData?.unread_count || 0;
        const stats = this.statsData || {};
        const patientCount = stats.total_count || 0;
        const todayCount = stats.today_count || 0;

        return `
            <div class="doctor-page">
                <!-- 主内容区域 -->
                <main class="doctor-main">
                    <!-- 欢迎区域 -->
                    <section class="doctor-welcome">
                        <div class="welcome-content">
                            <h1 class="welcome-greeting">${greeting}，${user.nickname || user.username || '医生'}</h1>
                            <p class="welcome-subtitle">欢迎使用童心陪诊医生工作台</p>
                        </div>
                        <div class="welcome-stats">
                            <div class="stat-item">
                                <span class="stat-number">${patientCount}</span>
                                <span class="stat-label">总评估</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${todayCount}</span>
                                <span class="stat-label">今日评估</span>
                            </div>
                            <div class="stat-item highlight">
                                <span class="stat-number">${unreadCount}</span>
                                <span class="stat-label">异常警报</span>
                            </div>
                        </div>
                    </section>

                    <!-- 异常警报区域 -->
                    ${unreadCount > 0 ? this.renderAlertSection() : ''}

                    <!-- 功能卡片区域 -->
                    <section class="doctor-functions">
                        <h2 class="section-title">工作台</h2>
                        <div class="function-cards">
                            <div class="function-card alert-card" data-function="alerts">
                                <div class="card-icon">${unreadCount > 0 ? '🔔' : '📊'}</div>
                                <div class="card-content">
                                    <h3 class="card-title">
                                        异常警报
                                        ${unreadCount > 0 ? `<span class="alert-badge">${unreadCount}</span>` : ''}
                                    </h3>
                                    <p class="card-desc">${unreadCount > 0 ? '有新的异常评估需要关注' : '暂无异常评估记录'}</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>

                            <div class="function-card" data-function="patients">
                                <div class="card-icon">👥</div>
                                <div class="card-content">
                                    <h3 class="card-title">患者管理</h3>
                                    <p class="card-desc">查看和管理患者列表</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>

                            <div class="function-card" data-function="assessments">
                                <div class="card-icon">📊</div>
                                <div class="card-content">
                                    <h3 class="card-title">评估记录</h3>
                                    <p class="card-desc">查看患者评估数据</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>

                            <div class="function-card" data-function="emotions">
                                <div class="card-icon">💝</div>
                                <div class="card-content">
                                    <h3 class="card-title">情绪追踪</h3>
                                    <p class="card-desc">分析患者情绪变化</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>

                            <div class="function-card" data-function="messages">
                                <div class="card-icon">💬</div>
                                <div class="card-content">
                                    <h3 class="card-title">家庭沟通</h3>
                                    <p class="card-desc">与家属交流互动</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>

                            <div class="function-card" data-function="tasks">
                                <div class="card-icon">📋</div>
                                <div class="card-content">
                                    <h3 class="card-title">任务发布</h3>
                                    <p class="card-desc">为患者分配疗愈任务</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>

                            <div class="function-card" data-function="therapy-log">
                                <div class="card-icon">🌱</div>
                                <div class="card-content">
                                    <h3 class="card-title">疗愈日志</h3>
                                    <p class="card-desc">查看AI叙事疗愈记录</p>
                                </div>
                                <div class="card-arrow">→</div>
                            </div>
                        </div>
                    </section>
                </main>

                <!-- 底部信息 -->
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
                   医生端页面样式
                   ======================================== */

                .doctor-page {
                    min-height: 100vh;
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                    display: flex;
                    flex-direction: column;
                    overflow-x: hidden;
                    max-width: 100vw;
                }

                /* ========================================
                   主内容区域
                   ======================================== */
                .doctor-main {
                    flex: 1;
                    padding: 24px 32px;
                    max-width: 1200px;
                    margin: 0 auto;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* ========================================
                   欢迎区域
                   ======================================== */
                .doctor-welcome {
                    background: linear-gradient(135deg, #E8F4FD 0%, #FFF5F7 100%);
                    border-radius: 16px;
                    padding: 32px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    color: #5D4E6D;
                    border: 1px solid rgba(93, 78, 109, 0.1);
                }

                .welcome-content {
                    flex: 1;
                }

                .welcome-greeting {
                    font-size: 24px;
                    font-weight: 600;
                    margin: 0 0 8px 0;
                }

                .welcome-subtitle {
                    font-size: 14px;
                    color: #8B7E9B;
                    margin: 0;
                }

                .welcome-stats {
                    display: flex;
                    gap: 40px;
                }

                .stat-item {
                    text-align: center;
                }

                .stat-item.highlight .stat-number {
                    color: #FFD700;
                }

                .stat-number {
                    display: block;
                    font-size: 28px;
                    font-weight: 700;
                }

                .stat-label {
                    font-size: 12px;
                    opacity: 0.8;
                }

                /* ========================================
                   异常警报区域
                   ======================================== */
                .alerts-section {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    margin-bottom: 24px;
                    border: 1px solid #EBEEF5;
                }

                .alerts-section .section-title {
                    color: #E6A23C;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .alerts-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .alert-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px;
                    background: #FDF6EC;
                    border-radius: 8px;
                    border-left: 3px solid #E6A23C;
                }

                .alert-item.danger {
                    background: #FEF0F0;
                    border-left-color: #F56C6C;
                }

                .alert-icon {
                    font-size: 24px;
                }

                .alert-info {
                    flex: 1;
                }

                .alert-patient {
                    font-weight: 600;
                    color: #303133;
                }

                .alert-detail {
                    font-size: 13px;
                    color: #606266;
                }

                .alert-time {
                    font-size: 12px;
                    color: #909399;
                }

                /* ========================================
                   功能卡片
                   ======================================== */
                .doctor-functions {
                    margin-bottom: 24px;
                }

                .section-title {
                    font-size: 16px;
                    font-weight: 600;
                    color: #2C3E50;
                    margin: 0 0 16px 0;
                }

                .function-cards {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                }

                .function-card {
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

                .function-card.alert-card {
                    border-color: #E6A23C;
                    background: linear-gradient(135deg, #FFF8E6 0%, #FFFFFF 100%);
                }

                .function-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    border-color: #3498DB;
                }

                .function-card .card-icon {
                    font-size: 32px;
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #F5F7FA;
                    border-radius: 12px;
                }

                .function-card .card-content {
                    flex: 1;
                }

                .function-card .card-title {
                    font-size: 15px;
                    font-weight: 600;
                    color: #2C3E50;
                    margin: 0 0 4px 0;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .alert-badge {
                    background: #F56C6C;
                    color: white;
                    font-size: 12px;
                    padding: 2px 8px;
                    border-radius: 10px;
                    font-weight: normal;
                }

                .function-card .card-desc {
                    font-size: 13px;
                    color: #909399;
                    margin: 0;
                }

                .function-card .card-arrow {
                    font-size: 18px;
                    color: #C0C4CC;
                    transition: transform 0.3s;
                }

                .function-card:hover .card-arrow {
                    transform: translateX(4px);
                    color: #667eea;
                }

                /* ========================================
                   底部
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
                    .function-cards {
                        grid-template-columns: repeat(2, 1fr);
                    }

                    .welcome-stats {
                        gap: 24px;
                    }
                }

                @media (max-width: 768px) {
                    .doctor-main {
                        padding: 16px;
                    }

                    .doctor-welcome {
                        flex-direction: column;
                        text-align: center;
                        gap: 20px;
                        padding: 24px;
                    }

                    .function-cards {
                        grid-template-columns: 1fr;
                    }
                }
            </style>
        `;
    }

    // 渲染警报列表区域
    renderAlertSection() {
        const alerts = this.alertData?.data || [];
        // 只显示未读的警报，最多3条
        const unreadAlerts = alerts.filter(a => !a.is_read).slice(0, 3);

        if (unreadAlerts.length === 0) {
            return '';
        }

        return `
            <section class="alerts-section">
                <h2 class="section-title">⚠️ 最新异常警报</h2>
                <div class="alerts-list">
                    ${unreadAlerts.map(alert => this.renderAlertItem(alert)).join('')}
                </div>
            </section>
        `;
    }

    // 渲染单个警报项
    renderAlertItem(alert) {
        const patient = alert.patient || {};
        const typeNames = {
            'depression': '抑郁量表',
            'anxiety': '焦虑量表',
            'pain': '疼痛量表'
        };
        const typeName = typeNames[alert.assessment_type] || '量表';
        const isDanger = alert.alert_level === 'danger';
        const time = new Date(alert.created_at).toLocaleString('zh-CN');

        return `
            <div class="alert-item ${isDanger ? 'danger' : ''}">
                <span class="alert-icon">${isDanger ? '🚨' : '⚠️'}</span>
                <div class="alert-info">
                    <div class="alert-patient">${patient.nickname || patient.username || '未知患者'} - ${typeName}</div>
                    <div class="alert-detail">得分：${alert.score}分 - ${alert.level}</div>
                    <div class="alert-time">${time}</div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // 功能卡片点击
        const functionCards = this.container.querySelectorAll('.function-card');
        functionCards.forEach(card => {
            card.addEventListener('click', () => {
                const func = card.dataset.function;

                // 异常警报 - 显示警报列表弹窗
                if (func === 'alerts') {
                    this.showAlertsDialog();
                    return;
                }

                // 患者管理 - 跳转到患者管理页面
                if (func === 'patients') {
                    if (typeof router !== 'undefined') {
                        router.navigate('/doctor/patients');
                    }
                    return;
                }

                // 评估记录 - 跳转到评估记录页面
                if (func === 'assessments') {
                    if (typeof router !== 'undefined') {
                        router.navigate('/doctor/assessments');
                    }
                    return;
                }

                // 情绪追踪 - 跳转到情绪追踪页面
                if (func === 'emotions') {
                    if (typeof router !== 'undefined') {
                        router.navigate('/doctor/emotions');
                    }
                    return;
                }

                // 任务发布 - 跳转到任务管理页面
                if (func === 'tasks') {
                    if (typeof router !== 'undefined') {
                        router.navigate('/doctor/tasks');
                    }
                    return;
                }

                // 家庭沟通 - 跳转到消息页面
                if (func === 'messages') {
                    if (typeof router !== 'undefined') {
                        router.navigate('/doctor/messages');
                    }
                    return;
                }

                // 疗愈日志 - 跳转到疗愈日志页面
                if (func === 'therapy-log') {
                    if (typeof router !== 'undefined') {
                        router.navigate('/doctor/therapy-log');
                    }
                    return;
                }

                // 其他功能 - 提示开发中
                alert(`「${card.querySelector('.card-title').textContent.replace(/\d+/g, '').trim()}」功能开发中，敬请期待`);
            });
        });
    }

    // 显示警报列表弹窗
    async showAlertsDialog() {
        const alerts = this.alertData?.data || [];

        const dialog = document.createElement('div');
        dialog.className = 'modal-overlay';
        dialog.innerHTML = `
            <div class="modal alerts-dialog">
                <div class="modal-header">
                    <h3>🔔 异常评估警报</h3>
                    <button class="close-btn" id="close-alerts-dialog">✕</button>
                </div>
                <div class="modal-body">
                    ${alerts.length > 0 ? `
                        <div class="alerts-full-list">
                            ${alerts.map(alert => `
                                <div class="alert-item-full ${alert.alert_level === 'danger' ? 'danger' : ''} ${alert.is_read ? 'read' : ''}" data-id="${alert.id}">
                                    <div class="alert-header">
                                        <span class="alert-type-icon">${alert.alert_level === 'danger' ? '🚨' : '⚠️'}</span>
                                        <span class="alert-patient-name">${alert.patient?.nickname || alert.patient?.username || '未知患者'}</span>
                                        <span class="alert-time">${new Date(alert.created_at).toLocaleString('zh-CN')}</span>
                                        ${alert.is_read ? '<span class="read-tag">已读</span>' : ''}
                                    </div>
                                    <div class="alert-body">
                                        <span class="alert-type">${this.getTypeName(alert.assessment_type)}</span>
                                        <span class="alert-score">得分：${alert.score}分</span>
                                        <span class="alert-level">${alert.level}</span>
                                    </div>
                                    <div class="alert-actions">
                                        ${!alert.is_read ? `<button class="btn-mark-read" data-id="${alert.id}">标记已读</button>` : `<button class="btn-delete-alert" data-id="${alert.id}">删除</button>`}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p class="empty-message">暂无异常评估记录</p>'}
                </div>
            </div>
            <style>
                .alerts-dialog {
                    max-width: 600px;
                    max-height: 80vh;
                    overflow-y: auto;
                }
                .alerts-full-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .alert-item-full {
                    background: #FDF6EC;
                    border-radius: 8px;
                    padding: 16px;
                    border-left: 4px solid #E6A23C;
                }
                .alert-item-full.danger {
                    background: #FEF0F0;
                    border-left-color: #F56C6C;
                }
                .alert-item-full.read {
                    opacity: 0.7;
                }
                .alert-item-full .alert-header {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 8px;
                }
                .alert-patient-name {
                    font-weight: 600;
                    color: #303133;
                }
                .alert-time {
                    font-size: 12px;
                    color: #909399;
                    margin-left: auto;
                }
                .read-tag {
                    background: #909399;
                    color: white;
                    font-size: 11px;
                    padding: 2px 6px;
                    border-radius: 4px;
                }
                .alert-item-full .alert-body {
                    display: flex;
                    gap: 12px;
                    font-size: 14px;
                    color: #606266;
                    margin-bottom: 12px;
                }
                .alert-type {
                    background: #E6A23C;
                    color: white;
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                }
                .alert-item-full.danger .alert-type {
                    background: #F56C6C;
                }
                .alert-actions {
                    display: flex;
                    justify-content: flex-end;
                }
                .btn-mark-read {
                    padding: 6px 12px;
                    background: #409EFF;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 13px;
                }
                .btn-mark-read:hover {
                    background: #66B1FF;
                }
                .btn-delete-alert {
                    padding: 6px 12px;
                    background: #F56C6C;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 13px;
                }
                .btn-delete-alert:hover {
                    background: #F78989;
                }
            </style>
        `;

        document.body.appendChild(dialog);

        // 关闭按钮
        dialog.querySelector('#close-alerts-dialog').addEventListener('click', () => {
            dialog.remove();
        });

        // 点击遮罩关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                dialog.remove();
            }
        });

        // 标记已读按钮
        dialog.querySelectorAll('.btn-mark-read').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                try {
                    await window.authService.markAlertRead(id);
                    // 重新加载数据
                    await this.loadAlertData();
                    // 更新首页统计和警报区域
                    this.updateAlertsUI();
                    // 关闭当前弹窗
                    dialog.remove();
                    // 重新打开弹窗显示最新数据
                    this.showAlertsDialog();
                } catch (error) {
                    console.error('标记已读失败:', error);
                    alert('标记已读失败');
                }
            });
        });

        // 删除按钮
        dialog.querySelectorAll('.btn-delete-alert').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                if (!confirm('确定要删除这条警报吗？')) {
                    return;
                }
                try {
                    await window.authService.deleteAlert(id);
                    // 重新加载数据
                    await this.loadAlertData();
                    // 更新首页统计和警报区域
                    this.updateAlertsUI();
                    // 关闭当前弹窗
                    dialog.remove();
                    // 重新打开弹窗显示最新数据
                    this.showAlertsDialog();
                } catch (error) {
                    console.error('删除警报失败:', error);
                    alert('删除警报失败');
                }
            });
        });
    }

    // 更新首页警报相关的UI
    updateAlertsUI() {
        const unreadCount = this.alertData?.unread_count || 0;
        const alerts = this.alertData?.data || [];

        // 更新统计数字
        const statNumber = this.container.querySelector('.stat-item.highlight .stat-number');
        if (statNumber) {
            statNumber.textContent = unreadCount;
        }

        // 更新警报卡片的徽章
        const alertBadge = this.container.querySelector('.alert-badge');
        if (alertBadge) {
            if (unreadCount > 0) {
                alertBadge.textContent = unreadCount;
                alertBadge.style.display = 'inline';
            } else {
                alertBadge.style.display = 'none';
            }
        }

        // 更新警报卡片的描述
        const alertCardDesc = this.container.querySelector('.alert-card .card-desc');
        if (alertCardDesc) {
            alertCardDesc.textContent = unreadCount > 0 ? '有新的异常评估需要关注' : '暂无异常评估记录';
        }

        // 更新最新异常警报区域
        const alertsSection = this.container.querySelector('.alerts-section');
        if (alertsSection) {
            if (unreadCount > 0) {
                alertsSection.outerHTML = this.renderAlertSection();
            } else {
                alertsSection.remove();
            }
        } else if (unreadCount > 0) {
            // 如果之前没有警报区域，现在有了，需要插入
            const functionsSection = this.container.querySelector('.doctor-functions');
            if (functionsSection) {
                functionsSection.insertAdjacentHTML('beforebegin', this.renderAlertSection());
            }
        }
    }

    // 获取量表类型名称
    getTypeName(type) {
        const names = {
            'depression': '抑郁量表',
            'anxiety': '焦虑量表',
            'pain': '疼痛量表'
        };
        return names[type] || '量表';
    }

    getGreeting() {
        const hour = new Date().getHours();
        if (hour < 6) return '夜深了';
        if (hour < 12) return '早上好';
        if (hour < 14) return '中午好';
        if (hour < 18) return '下午好';
        return '晚上好';
    }

    getInitial(name) {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    }

    destroy() {
        // 清理
    }
}

// 导出
window.DoctorPage = DoctorPage;
export { DoctorPage };
