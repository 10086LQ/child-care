// ========================================
// 医生任务管理页面
// ========================================
// 功能：创建任务、分配给患者、查看完成情况
// ========================================

class DoctorTaskManagementPage {
    constructor(container) {
        this.container = container;
        this.user = null;
        this.tasks = [];
        this.patients = [];
        this.pendingReviews = []; // 待批阅任务
        this.filter = 'all'; // all, pending, submitted, reviewed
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

        // 加载数据
        await this.loadData();

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    // 加载任务和患者数据
    async loadData() {
        try {
            const [tasksRes, patientsRes, pendingReviewsRes] = await Promise.all([
                window.authService.getDoctorTasks().catch(() => ({ data: [] })),
                window.authService.getDoctorPatients().catch(() => ({ data: [] })),
                window.authService.getPendingReviews().catch(() => ({ data: [] }))
            ]);

            this.tasks = tasksRes.data || [];
            this.patients = patientsRes.data || [];
            this.pendingReviews = pendingReviewsRes.data || [];
        } catch (error) {
            console.error('加载数据失败:', error);
            this.tasks = [];
            this.patients = [];
            this.pendingReviews = [];
        }
    }

    getHTML() {
        return `
            <div class="doctor-task-page">
                <!-- 主内容区域 -->
                <main class="doctor-main">
                    <!-- 页面标题 -->
                    <div class="page-title-section">
                        <h1>📋 任务发布</h1>
                        <p class="page-subtitle">为患者分配疗愈任务，追踪完成情况</p>
                    </div>

                    <!-- 操作栏 -->
                    <div class="action-bar">
                        <div class="filter-tabs">
                            <button class="filter-tab ${this.filter === 'all' ? 'active' : ''}" data-filter="all">全部</button>
                            <button class="filter-tab ${this.filter === 'pending' ? 'active' : ''}" data-filter="pending">进行中</button>
                            <button class="filter-tab ${this.filter === 'submitted' ? 'active' : ''}" data-filter="submitted">待批阅 ${this.pendingReviews.length > 0 ? `(${this.pendingReviews.length})` : ''}</button>
                            <button class="filter-tab ${this.filter === 'reviewed' ? 'active' : ''}" data-filter="reviewed">已批阅</button>
                        </div>
                        <button class="btn-create-task" id="createTaskBtn">
                            <span>➕</span> 发布新任务
                        </button>
                    </div>

                    <!-- 任务列表 -->
                    <div class="tasks-container">
                        ${this.renderTaskList()}
                    </div>
                </main>

                <!-- 底部 -->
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

                <style>
                    ${this.getStyles()}
                </style>
            </div>
        `;
    }

    // 渲染任务列表
    renderTaskList() {
        // 如果是待批阅筛选，直接渲染待批阅任务
        if (this.filter === 'submitted') {
            return this.renderPendingReviews();
        }

        // 根据筛选条件过滤任务
        let filteredTasks = this.tasks;
        if (this.filter === 'pending') {
            filteredTasks = this.tasks.filter(t => t.pending_count > 0);
        } else if (this.filter === 'reviewed') {
            // 已批阅：所有任务都有完成记录，且没有待批阅的
            filteredTasks = this.tasks.filter(t => t.pending_count === 0 && t.completed_count > 0);
        }

        if (filteredTasks.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>${this.filter === 'reviewed' ? '暂无已批阅的任务' : '暂无任务'}</p>
                    ${this.filter === 'all' ? `
                        <button class="btn-create-task" onclick="document.getElementById('createTaskBtn').click()">
                            发布第一个任务
                        </button>
                    ` : ''}
                </div>
            `;
        }

        return `
            <div class="task-list">
                ${filteredTasks.map(task => this.renderTaskCard(task)).join('')}
            </div>
        `;
    }

    // 渲染待批阅任务列表
    renderPendingReviews() {
        if (this.pendingReviews.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">✅</div>
                    <p>暂无待批阅的任务</p>
                </div>
            `;
        }

        return `
            <div class="pending-reviews-list">
                ${this.pendingReviews.map(review => this.renderPendingReviewCard(review)).join('')}
            </div>
        `;
    }

    // 渲染待批阅任务卡片
    renderPendingReviewCard(review) {
        const submittedAt = review.submitted_at ? new Date(review.submitted_at).toLocaleString('zh-CN') : '';

        return `
            <div class="pending-review-card">
                <div class="review-card-header">
                    <div class="patient-info">
                        <div class="patient-avatar">
                            ${review.patient?.avatar_url
                                ? `<img src="${review.patient.avatar_url}?t=${Date.now()}" alt="">`
                                : `<span>${this.getInitial(review.patient?.nickname || review.patient?.username)}</span>`
                            }
                        </div>
                        <div class="patient-details">
                            <div class="patient-name">${review.patient?.nickname || review.patient?.username || '未知患者'}</div>
                            <div class="task-title">${review.task_icon || '📋'} ${review.task_title}</div>
                        </div>
                    </div>
                    <div class="submitted-time">
                        <span class="time-icon">📅</span>
                        <span>${submittedAt}</span>
                    </div>
                </div>

                ${review.artwork ? `
                    <div class="artwork-preview">
                        <img src="${review.artwork.image_data}" alt="作品" onclick="window.open('${review.artwork.image_data}', '_blank')">
                    </div>
                ` : ''}

                ${review.patient_note ? `
                    <div class="patient-note-section">
                        <span class="note-icon">💬</span>
                        <span class="note-text">${review.patient_note}</span>
                    </div>
                ` : ''}

                <div class="review-card-actions">
                    <button class="btn-review" data-assignment-id="${review.assignment_id}">
                        📝 批阅任务
                    </button>
                </div>
            </div>
        `;
    }

    // 渲染单个任务卡片
    renderTaskCard(task) {
        const progress = task.total_assignments > 0
            ? Math.round((task.submitted_count + task.reviewed_count) / task.total_assignments * 100)
            : 0;

        const dueDate = task.due_date ? new Date(task.due_date) : null;
        const isOverdue = dueDate && dueDate < new Date() && task.pending_count > 0;

        return `
            <div class="task-card" data-task-id="${task.id}">
                <div class="task-card-header">
                    <div class="task-icon">${task.icon || '📋'}</div>
                    <div class="task-info">
                        <h3 class="task-title">${task.title}</h3>
                        <p class="task-description">${task.description || '暂无描述'}</p>
                    </div>
                    <div class="task-actions">
                        <button class="btn-view-detail" data-task-id="${task.id}">查看详情</button>
                        <button class="btn-delete-task" data-task-id="${task.id}">🗑️</button>
                    </div>
                </div>
                <div class="task-card-body">
                    <div class="task-meta">
                        <span class="meta-item">
                            <span class="meta-icon">📊</span>
                            ${task.difficulty || '简单'}
                        </span>
                        <span class="meta-item">
                            <span class="meta-icon">⏱️</span>
                            ${task.duration || '20分钟'}
                        </span>
                        ${dueDate ? `
                            <span class="meta-item ${isOverdue ? 'overdue' : ''}">
                                <span class="meta-icon">📅</span>
                                ${dueDate.toLocaleDateString('zh-CN')}
                                ${isOverdue ? ' (已逾期)' : ''}
                            </span>
                        ` : ''}
                    </div>
                    <div class="task-status-counts">
                        <span class="status-count pending">
                            <span class="count">${task.pending_count}</span> 待完成
                        </span>
                        <span class="status-count submitted">
                            <span class="count">${task.submitted_count}</span> 待批阅
                        </span>
                        <span class="status-count reviewed">
                            <span class="count">${task.reviewed_count}</span> 已批阅
                        </span>
                    </div>
                    <div class="task-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <div class="progress-text">
                            ${task.submitted_count + task.reviewed_count}/${task.total_assignments} 已提交 (${progress}%)
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getStyles() {
        return `
            .doctor-task-page {
                min-height: 100vh;
                background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                display: flex;
                flex-direction: column;
            }

            .doctor-main {
                flex: 1;
                padding: 24px;
                max-width: 1000px;
                margin: 0 auto;
                width: 100%;
                box-sizing: border-box;
            }

            .page-title-section {
                margin-bottom: 24px;
            }

            .page-title-section h1 {
                font-size: 24px;
                font-weight: 600;
                color: #2C3E50;
                margin: 0 0 8px 0;
            }

            .page-subtitle {
                font-size: 14px;
                color: #8B7E9B;
                margin: 0;
            }

            .action-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
            }

            .filter-tabs {
                display: flex;
                gap: 8px;
            }

            .filter-tab {
                padding: 8px 16px;
                border: 1px solid #E0E0E0;
                background: white;
                border-radius: 20px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .filter-tab:hover {
                border-color: #3498DB;
            }

            .filter-tab.active {
                background: #3498DB;
                color: white;
                border-color: #3498DB;
            }

            .btn-create-task {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 10px 20px;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                color: white;
                border: none;
                border-radius: 25px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                box-shadow: 0 2px 8px rgba(52, 152, 219, 0.3);
                transition: transform 0.2s, box-shadow 0.2s;
            }

            .btn-create-task:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(52, 152, 219, 0.4);
            }

            .tasks-container {
                min-height: 300px;
            }

            .empty-state {
                text-align: center;
                padding: 60px 20px;
                background: white;
                border-radius: 16px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            }

            .empty-icon {
                font-size: 64px;
                margin-bottom: 16px;
            }

            .empty-state p {
                font-size: 16px;
                color: #909399;
                margin-bottom: 24px;
            }

            .task-list {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }

            .task-card {
                background: white;
                border-radius: 16px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                overflow: hidden;
                transition: box-shadow 0.2s;
            }

            .task-card:hover {
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
            }

            .task-card-header {
                display: flex;
                align-items: flex-start;
                gap: 16px;
                padding: 20px;
                border-bottom: 1px solid #F0F0F0;
            }

            .task-icon {
                width: 48px;
                height: 48px;
                background: #F5F7FA;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
            }

            .task-info {
                flex: 1;
            }

            .task-title {
                font-size: 16px;
                font-weight: 600;
                color: #2C3E50;
                margin: 0 0 4px 0;
            }

            .task-description {
                font-size: 13px;
                color: #909399;
                margin: 0;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .task-actions {
                display: flex;
                gap: 8px;
            }

            .btn-view-detail {
                padding: 6px 12px;
                background: #3498DB;
                color: white;
                border: none;
                border-radius: 6px;
                font-size: 12px;
                cursor: pointer;
                transition: background 0.2s;
            }

            .btn-view-detail:hover {
                background: #2980B9;
            }

            .btn-delete-task {
                padding: 6px 10px;
                background: #F5F7FA;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                transition: background 0.2s;
            }

            .btn-delete-task:hover {
                background: #FDE2E2;
            }

            .task-card-body {
                padding: 16px 20px;
            }

            .task-meta {
                display: flex;
                flex-wrap: wrap;
                gap: 16px;
                margin-bottom: 12px;
            }

            .meta-item {
                font-size: 13px;
                color: #606266;
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .meta-item.overdue {
                color: #F56C6C;
            }

            .task-progress {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .progress-bar {
                flex: 1;
                height: 8px;
                background: #EBEEF5;
                border-radius: 4px;
                overflow: hidden;
            }

            .progress-fill {
                height: 100%;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                border-radius: 4px;
                transition: width 0.3s;
            }

            .progress-text {
                font-size: 12px;
                color: #909399;
                white-space: nowrap;
            }

            /* 状态数量显示 */
            .task-status-counts {
                display: flex;
                gap: 12px;
                margin-bottom: 12px;
            }

            .status-count {
                display: flex;
                align-items: center;
                gap: 4px;
                padding: 4px 10px;
                border-radius: 12px;
                font-size: 12px;
            }

            .status-count .count {
                font-weight: 600;
            }

            .status-count.pending {
                background: #F5F7FA;
                color: #909399;
            }

            .status-count.submitted {
                background: #FFF9E6;
                color: #E6A23C;
            }

            .status-count.reviewed {
                background: #F0F9EB;
                color: #67C23A;
            }

            /* 待批阅任务样式 */
            .pending-reviews-list {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }

            .pending-review-card {
                background: white;
                border-radius: 16px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                overflow: hidden;
                border-left: 4px solid #E6A23C;
            }

            .review-card-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 16px 20px;
                background: #FFF9E6;
            }

            .patient-info {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .review-card-header .patient-avatar {
                width: 44px;
                height: 44px;
            }

            .review-card-header .patient-name {
                font-size: 15px;
                font-weight: 600;
                color: #2C3E50;
            }

            .review-card-header .task-title {
                font-size: 13px;
                color: #909399;
                margin-top: 2px;
            }

            .submitted-time {
                display: flex;
                align-items: center;
                gap: 4px;
                font-size: 12px;
                color: #909399;
            }

            .pending-review-card .artwork-preview {
                padding: 16px 20px;
            }

            .pending-review-card .artwork-preview img {
                width: 100%;
                max-height: 200px;
                object-fit: contain;
                border-radius: 8px;
                cursor: pointer;
            }

            .patient-note-section {
                display: flex;
                align-items: flex-start;
                gap: 8px;
                padding: 12px 20px;
                background: #F5F7FA;
                font-size: 13px;
                color: #606266;
            }

            .note-icon {
                flex-shrink: 0;
            }

            .note-text {
                flex: 1;
            }

            .review-card-actions {
                padding: 16px 20px;
                display: flex;
                justify-content: flex-end;
            }

            .btn-review {
                display: flex;
                align-items: center;
                gap: 6px;
                padding: 10px 20px;
                background: linear-gradient(135deg, #E6A23C 0%, #F56C6C 100%);
                color: white;
                border: none;
                border-radius: 25px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                box-shadow: 0 2px 8px rgba(230, 162, 60, 0.3);
                transition: all 0.3s;
            }

            .btn-review:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(230, 162, 60, 0.4);
            }

            @media (max-width: 768px) {
                .action-bar {
                    flex-direction: column;
                    gap: 16px;
                }

                .task-card-header {
                    flex-direction: column;
                }

                .task-actions {
                    width: 100%;
                    justify-content: flex-end;
                }
            }
        `;
    }

    attachEventListeners() {
        // 创建任务按钮 - 跳转到新页面
        const createBtn = this.container.querySelector('#createTaskBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor/tasks/create');
                }
            });
        }

        // 筛选标签
        const filterTabs = this.container.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.filter = tab.dataset.filter;
                // 更新活动状态
                filterTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                // 重新渲染任务列表
                const container = this.container.querySelector('.tasks-container');
                if (container) {
                    container.innerHTML = this.renderTaskList();
                }
                // 重新绑定事件
                this.bindTaskEvents();
            });
        });

        // 任务卡片事件
        this.bindTaskEvents();
    }

    // 绑定任务卡片事件
    bindTaskEvents() {
        // 查看详情按钮
        const detailBtns = this.container.querySelectorAll('.btn-view-detail');
        detailBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const taskId = btn.dataset.taskId;
                this.showTaskDetailDialog(taskId);
            });
        });

        // 删除按钮
        const deleteBtns = this.container.querySelectorAll('.btn-delete-task');
        deleteBtns.forEach(btn => {
            btn.addEventListener('click', async () => {
                const taskId = btn.dataset.taskId;
                if (confirm('确定要删除这个任务吗？删除后无法恢复。')) {
                    try {
                        await window.authService.deleteDoctorTask(taskId);
                        this.showNotification('任务已删除', 'success');
                        await this.loadData();
                        this.container.querySelector('.tasks-container').innerHTML = this.renderTaskList();
                        this.bindTaskEvents();
                    } catch (error) {
                        console.error('删除任务失败:', error);
                        this.showNotification('删除失败: ' + error.message, 'error');
                    }
                }
            });
        });

        // 批阅按钮 - 跳转到批阅页面
        const reviewBtns = this.container.querySelectorAll('.btn-review');
        reviewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const assignmentId = btn.dataset.assignmentId;
                if (typeof router !== 'undefined') {
                    router.navigate(`/doctor/tasks/review/${assignmentId}`);
                }
            });
        });
    }

    // 显示任务详情对话框
    async showTaskDetailDialog(taskId) {
        try {
            const res = await window.authService.getDoctorTaskDetail(taskId);
            const task = res.data;

            if (!task) {
                this.showNotification('任务不存在', 'error');
                return;
            }

            const dialog = document.createElement('div');
            dialog.className = 'modal-overlay';
            dialog.innerHTML = `
                <div class="modal task-detail-modal">
                    <div class="modal-header">
                        <h3>${task.icon || '📋'} ${task.title}</h3>
                        <button class="modal-close-btn" id="closeDetailModal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="detail-section">
                            <p class="detail-description">${task.description || '暂无描述'}</p>
                            <div class="detail-meta">
                                <span>📊 ${task.difficulty || '简单'}</span>
                                <span>⏱️ ${task.duration || '20分钟'}</span>
                                ${task.due_date ? `<span>📅 ${new Date(task.due_date).toLocaleDateString('zh-CN')}</span>` : ''}
                            </div>
                        </div>

                        <div class="assignments-section">
                            <h4>分配情况 (${task.assignments?.length || 0} 位患者)</h4>
                            <div class="assignments-list">
                                ${task.assignments?.map(a => {
                                    let statusText = '';
                                    let statusClass = '';
                                    let actionBtn = '';

                                    switch (a.status) {
                                        case 'pending':
                                            statusText = '⏳ 待完成';
                                            statusClass = 'pending';
                                            break;
                                        case 'submitted':
                                            statusText = '📋 等待批阅';
                                            statusClass = 'submitted';
                                            actionBtn = `<button class="btn-go-review" data-assignment-id="${a.id}">去批阅</button>`;
                                            break;
                                        case 'reviewed':
                                            statusText = `✅ 已批阅 ⭐${a.score || 0}分`;
                                            statusClass = 'reviewed';
                                            actionBtn = `<button class="btn-view-review" data-assignment-id="${a.id}">查看</button>`;
                                            break;
                                    }

                                    return `
                                        <div class="assignment-item ${statusClass}">
                                            <div class="patient-avatar">
                                                ${a.patient?.avatar_url
                                                    ? `<img src="${a.patient.avatar_url}?t=${Date.now()}" alt="">`
                                                    : `<span>${this.getInitial(a.patient?.nickname || a.patient?.username)}</span>`
                                                }
                                            </div>
                                            <div class="assignment-info">
                                                <div class="patient-name">${a.patient?.nickname || a.patient?.username || '未知患者'}</div>
                                                <div class="assignment-status">
                                                    <span class="status-${statusClass}">${statusText}</span>
                                                    ${a.submitted_at ? `<span class="submit-time">提交于 ${new Date(a.submitted_at).toLocaleDateString('zh-CN')}</span>` : ''}
                                                </div>
                                                ${a.patient_note ? `<div class="patient-note">💬 ${a.patient_note}</div>` : ''}
                                                ${a.doctor_comment ? `<div class="doctor-comment">👨‍⚕️ 医生评语：${a.doctor_comment}</div>` : ''}
                                            </div>
                                            ${a.artwork ? `
                                                <div class="artwork-preview">
                                                    <img src="${a.artwork.image_data}" alt="作品" onclick="window.open('${a.artwork.image_data}', '_blank')">
                                                </div>
                                            ` : ''}
                                            ${actionBtn}
                                        </div>
                                    `;
                                }).join('') || '<p class="empty-message">暂无分配记录</p>'}
                            </div>
                        </div>
                    </div>
                </div>
                <style>
                    .task-detail-modal {
                        background: white;
                        border-radius: 16px;
                        width: 90%;
                        max-width: 700px;
                        max-height: 90vh;
                        overflow-y: auto;
                    }

                    .detail-section {
                        margin-bottom: 24px;
                        padding-bottom: 16px;
                        border-bottom: 1px solid #EBEEF5;
                    }

                    .detail-description {
                        font-size: 14px;
                        color: #606266;
                        margin: 0 0 12px 0;
                        line-height: 1.6;
                    }

                    .detail-meta {
                        display: flex;
                        gap: 16px;
                        font-size: 13px;
                        color: #909399;
                    }

                    .assignments-section h4 {
                        font-size: 15px;
                        font-weight: 600;
                        color: #2C3E50;
                        margin: 0 0 12px 0;
                    }

                    .assignments-list {
                        display: flex;
                        flex-direction: column;
                        gap: 12px;
                    }

                    .assignment-item {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        padding: 12px;
                        background: #F5F7FA;
                        border-radius: 12px;
                    }

                    .assignment-item.submitted {
                        background: #FFF9E6;
                        border-left: 3px solid #E6A23C;
                    }

                    .assignment-item.reviewed {
                        background: #F0F9EB;
                        border-left: 3px solid #67C23A;
                    }

                    .patient-avatar {
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        overflow: hidden;
                        flex-shrink: 0;
                    }

                    .patient-avatar img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                    }

                    .patient-avatar span {
                        color: white;
                        font-size: 14px;
                        font-weight: 600;
                    }

                    .assignment-info {
                        flex: 1;
                    }

                    .patient-name {
                        font-size: 14px;
                        font-weight: 500;
                        color: #303133;
                    }

                    .assignment-status {
                        font-size: 12px;
                        margin-top: 4px;
                    }

                    .status-completed {
                        color: #67C23A;
                    }

                    .status-pending {
                        color: #909399;
                    }

                    .status-submitted {
                        color: #E6A23C;
                        font-weight: 500;
                    }

                    .status-reviewed {
                        color: #67C23A;
                    }

                    .submit-time {
                        color: #909399;
                        margin-left: 8px;
                    }

                    .patient-note {
                        font-size: 12px;
                        color: #909399;
                        margin-top: 4px;
                    }

                    .doctor-comment {
                        font-size: 12px;
                        color: #3498DB;
                        margin-top: 4px;
                    }

                    .artwork-preview {
                        width: 60px;
                        height: 60px;
                        border-radius: 8px;
                        overflow: hidden;
                        cursor: pointer;
                    }

                    .artwork-preview img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                    }

                    .btn-go-review, .btn-view-review {
                        padding: 6px 12px;
                        border: none;
                        border-radius: 6px;
                        font-size: 12px;
                        cursor: pointer;
                        white-space: nowrap;
                    }

                    .btn-go-review {
                        background: #E6A23C;
                        color: white;
                    }

                    .btn-view-review {
                        background: #67C23A;
                        color: white;
                    }

                    .empty-message {
                        text-align: center;
                        color: #909399;
                        padding: 20px;
                    }
                </style>
            `;

            document.body.appendChild(dialog);

            // 关闭弹窗
            const closeModal = () => dialog.remove();
            dialog.querySelector('#closeDetailModal').addEventListener('click', closeModal);
            dialog.addEventListener('click', (e) => {
                if (e.target === dialog) closeModal();
            });

            // 批阅按钮 - 跳转到批阅页面
            const goReviewBtns = dialog.querySelectorAll('.btn-go-review, .btn-view-review');
            goReviewBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const assignmentId = btn.dataset.assignmentId;
                    closeModal();
                    if (typeof router !== 'undefined') {
                        router.navigate(`/doctor/tasks/review/${assignmentId}`);
                    }
                });
            });

        } catch (error) {
            console.error('获取任务详情失败:', error);
            this.showNotification('获取任务详情失败', 'error');
        }
    }

    getInitial(name) {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    }

    showNotification(message, type = 'info') {
        if (window.NotificationManager) {
            window.NotificationManager.show(message, type);
        } else {
            alert(message);
        }
    }

    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

window.DoctorTaskManagementPage = DoctorTaskManagementPage;
export { DoctorTaskManagementPage };
