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
        this.filter = 'all'; // all, pending, completed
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

        // 加载数据
        await this.loadData();

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    // 加载任务和患者数据
    async loadData() {
        try {
            const [tasksRes, patientsRes] = await Promise.all([
                window.authService.getDoctorTasks().catch(() => ({ data: [] })),
                window.authService.getDoctorPatients().catch(() => ({ data: [] }))
            ]);

            this.tasks = tasksRes.data || [];
            this.patients = patientsRes.data || [];
        } catch (error) {
            console.error('加载数据失败:', error);
            this.tasks = [];
            this.patients = [];
        }
    }

    getHTML() {
        return `
            <div class="doctor-task-page">
                <!-- 顶部导航栏 -->
                <header class="doctor-header">
                    <div class="doctor-header-left">
                        <button class="back-btn" id="backBtn">← 返回</button>
                        <div class="doctor-logo">
                            <span class="logo-icon">🏥</span>
                            <span class="logo-text">童心陪诊·医生端</span>
                        </div>
                    </div>
                    <div class="doctor-header-right">
                        <div class="doctor-avatar-container">
                            <span class="doctor-user-label">医生</span>
                            <div class="doctor-avatar">
                                ${this.user?.avatar_url
                                    ? `<img src="${this.user.avatar_url}?t=${Date.now()}" alt="头像">`
                                    : `<span class="avatar-placeholder">${this.getInitial(this.user?.nickname || this.user?.username)}</span>`
                                }
                            </div>
                        </div>
                    </div>
                </header>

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
                            <button class="filter-tab ${this.filter === 'completed' ? 'active' : ''}" data-filter="completed">已完成</button>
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

                <style>
                    ${this.getStyles()}
                </style>
            </div>
        `;
    }

    // 渲染任务列表
    renderTaskList() {
        // 根据筛选条件过滤任务
        let filteredTasks = this.tasks;
        if (this.filter === 'pending') {
            filteredTasks = this.tasks.filter(t => t.pending_count > 0);
        } else if (this.filter === 'completed') {
            filteredTasks = this.tasks.filter(t => t.pending_count === 0);
        }

        if (filteredTasks.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>暂无任务</p>
                    <button class="btn-create-task" onclick="document.getElementById('createTaskBtn').click()">
                        发布第一个任务
                    </button>
                </div>
            `;
        }

        return `
            <div class="task-list">
                ${filteredTasks.map(task => this.renderTaskCard(task)).join('')}
            </div>
        `;
    }

    // 渲染单个任务卡片
    renderTaskCard(task) {
        const progress = task.total_assignments > 0
            ? Math.round(task.completed_count / task.total_assignments * 100)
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
                    <div class="task-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <div class="progress-text">
                            ${task.completed_count}/${task.total_assignments} 已完成 (${progress}%)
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
            }

            .doctor-header-left {
                display: flex;
                align-items: center;
                gap: 16px;
                padding-left: 24px;
            }

            .back-btn {
                background: none;
                border: none;
                font-size: 14px;
                color: #3498DB;
                cursor: pointer;
                padding: 8px 12px;
                border-radius: 8px;
                transition: background 0.2s;
            }

            .back-btn:hover {
                background: #F5F7FA;
            }

            .doctor-logo {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .logo-icon {
                font-size: 24px;
            }

            .logo-text {
                font-size: 16px;
                font-weight: 600;
                color: #2C3E50;
            }

            .doctor-header-right {
                padding-right: 24px;
            }

            .doctor-user-label {
                font-size: 14px;
                font-weight: 600;
                color: #2C3E50;
                margin-right: 12px;
            }

            .doctor-avatar {
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                display: inline-flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
            }

            .doctor-avatar img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .avatar-placeholder {
                color: white;
                font-size: 14px;
                font-weight: 600;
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
        // 返回按钮
        const backBtn = this.container.querySelector('#backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor');
                }
            });
        }

        // 创建任务按钮
        const createBtn = this.container.querySelector('#createTaskBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                this.showCreateTaskDialog();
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
    }

    // 显示创建任务对话框
    showCreateTaskDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'modal-overlay';
        dialog.innerHTML = `
            <div class="modal create-task-modal">
                <div class="modal-header">
                    <h3>📋 发布新任务</h3>
                    <button class="modal-close-btn" id="closeModal">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="createTaskForm">
                        <div class="form-group">
                            <label>任务标题 <span class="required">*</span></label>
                            <input type="text" id="taskTitle" class="form-input" placeholder="例如：画一幅我的家" required maxlength="100">
                        </div>

                        <div class="form-group">
                            <label>任务描述 <span class="required">*</span></label>
                            <textarea id="taskDescription" class="form-textarea" placeholder="描述任务的具体内容..." required rows="3" maxlength="500"></textarea>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label>难度</label>
                                <select id="taskDifficulty" class="form-select">
                                    <option value="简单">简单</option>
                                    <option value="中等">中等</option>
                                    <option value="困难">困难</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>预计时长</label>
                                <input type="text" id="taskDuration" class="form-input" placeholder="20分钟" value="20分钟">
                            </div>
                            <div class="form-group">
                                <label>图标</label>
                                <select id="taskIcon" class="form-select">
                                    <option value="🎨">🎨 绘画</option>
                                    <option value="📖">📖 阅读</option>
                                    <option value="🎵">🎵 音乐</option>
                                    <option value="🧘">🧘 放松</option>
                                    <option value="📝">📝 写作</option>
                                    <option value="🏃">🏃 运动</option>
                                    <option value="🎭">🎭 表演</option>
                                    <option value="🧩">🧩 拼图</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-group">
                            <label>截止日期（可选）</label>
                            <input type="date" id="taskDueDate" class="form-input">
                        </div>

                        <div class="form-group">
                            <label>选择患者 <span class="required">*</span></label>
                            <div class="patient-selector">
                                <div class="selector-header">
                                    <button type="button" class="btn-select-all" id="selectAllPatients">全选</button>
                                    <button type="button" class="btn-clear" id="clearPatients">清空</button>
                                </div>
                                <div class="patient-list" id="patientList">
                                    ${this.patients.map(p => `
                                        <label class="patient-option">
                                            <input type="checkbox" name="patient_ids" value="${p.id}">
                                            <span class="patient-info">
                                                <span class="patient-name">${p.nickname || p.username}</span>
                                                <span class="patient-meta">${p.age || '--'}岁</span>
                                            </span>
                                        </label>
                                    `).join('')}
                                </div>
                                <div class="selected-count">
                                    已选择 <span id="selectedCount">0</span> 位患者
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn-cancel" id="cancelCreate">取消</button>
                    <button type="button" class="btn-submit" id="submitCreate">发布任务</button>
                </div>
            </div>
            <style>
                .modal-overlay {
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

                .create-task-modal {
                    background: white;
                    border-radius: 16px;
                    width: 90%;
                    max-width: 600px;
                    max-height: 90vh;
                    overflow-y: auto;
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px;
                    border-bottom: 1px solid #EBEEF5;
                }

                .modal-header h3 {
                    margin: 0;
                    font-size: 18px;
                    color: #2C3E50;
                }

                .modal-close-btn {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #909399;
                }

                .modal-body {
                    padding: 20px;
                }

                .form-group {
                    margin-bottom: 16px;
                }

                .form-group label {
                    display: block;
                    font-size: 14px;
                    font-weight: 500;
                    color: #606266;
                    margin-bottom: 8px;
                }

                .required {
                    color: #F56C6C;
                }

                .form-input, .form-textarea, .form-select {
                    width: 100%;
                    padding: 10px 12px;
                    border: 1px solid #DCDFE6;
                    border-radius: 8px;
                    font-size: 14px;
                    transition: border-color 0.2s;
                    box-sizing: border-box;
                }

                .form-input:focus, .form-textarea:focus, .form-select:focus {
                    outline: none;
                    border-color: #3498DB;
                }

                .form-row {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 12px;
                }

                .patient-selector {
                    border: 1px solid #EBEEF5;
                    border-radius: 8px;
                    overflow: hidden;
                }

                .selector-header {
                    display: flex;
                    justify-content: flex-end;
                    gap: 8px;
                    padding: 8px 12px;
                    background: #F5F7FA;
                }

                .btn-select-all, .btn-clear {
                    padding: 4px 12px;
                    font-size: 12px;
                    border: 1px solid #DCDFE6;
                    background: white;
                    border-radius: 4px;
                    cursor: pointer;
                }

                .btn-select-all:hover {
                    background: #3498DB;
                    color: white;
                    border-color: #3498DB;
                }

                .btn-clear:hover {
                    background: #F56C6C;
                    color: white;
                    border-color: #F56C6C;
                }

                .patient-list {
                    max-height: 200px;
                    overflow-y: auto;
                    padding: 8px;
                }

                .patient-option {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 12px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: background 0.2s;
                }

                .patient-option:hover {
                    background: #F5F7FA;
                }

                .patient-option input[type="checkbox"] {
                    width: 18px;
                    height: 18px;
                    cursor: pointer;
                }

                .patient-name {
                    font-size: 14px;
                    color: #303133;
                }

                .patient-meta {
                    font-size: 12px;
                    color: #909399;
                    margin-left: 8px;
                }

                .selected-count {
                    padding: 10px 12px;
                    background: #F5F7FA;
                    font-size: 13px;
                    color: #606266;
                    text-align: center;
                }

                .modal-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 12px;
                    padding: 16px 20px;
                    border-top: 1px solid #EBEEF5;
                }

                .btn-cancel {
                    padding: 10px 20px;
                    border: 1px solid #DCDFE6;
                    background: white;
                    border-radius: 8px;
                    font-size: 14px;
                    cursor: pointer;
                }

                .btn-submit {
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 14px;
                    cursor: pointer;
                }

                .btn-submit:hover {
                    opacity: 0.9;
                }
            </style>
        `;

        document.body.appendChild(dialog);

        // 更新选中计数
        const updateSelectedCount = () => {
            const checked = dialog.querySelectorAll('input[name="patient_ids"]:checked');
            const countEl = dialog.querySelector('#selectedCount');
            if (countEl) {
                countEl.textContent = checked.length;
            }
        };

        // 患者选择事件
        dialog.querySelectorAll('input[name="patient_ids"]').forEach(cb => {
            cb.addEventListener('change', updateSelectedCount);
        });

        // 全选按钮
        dialog.querySelector('#selectAllPatients').addEventListener('click', () => {
            dialog.querySelectorAll('input[name="patient_ids"]').forEach(cb => {
                cb.checked = true;
            });
            updateSelectedCount();
        });

        // 清空按钮
        dialog.querySelector('#clearPatients').addEventListener('click', () => {
            dialog.querySelectorAll('input[name="patient_ids"]').forEach(cb => {
                cb.checked = false;
            });
            updateSelectedCount();
        });

        // 关闭弹窗
        const closeModal = () => dialog.remove();
        dialog.querySelector('#closeModal').addEventListener('click', closeModal);
        dialog.querySelector('#cancelCreate').addEventListener('click', closeModal);
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) closeModal();
        });

        // 提交创建
        dialog.querySelector('#submitCreate').addEventListener('click', async () => {
            const title = dialog.querySelector('#taskTitle').value.trim();
            const description = dialog.querySelector('#taskDescription').value.trim();
            const difficulty = dialog.querySelector('#taskDifficulty').value;
            const duration = dialog.querySelector('#taskDuration').value.trim();
            const icon = dialog.querySelector('#taskIcon').value;
            const dueDate = dialog.querySelector('#taskDueDate').value;

            const checkedPatients = dialog.querySelectorAll('input[name="patient_ids"]:checked');
            const patientIds = Array.from(checkedPatients).map(cb => parseInt(cb.value));

            // 验证
            if (!title) {
                this.showNotification('请输入任务标题', 'warning');
                return;
            }
            if (!description) {
                this.showNotification('请输入任务描述', 'warning');
                return;
            }
            if (patientIds.length === 0) {
                this.showNotification('请至少选择一位患者', 'warning');
                return;
            }

            try {
                const taskData = {
                    title,
                    description,
                    difficulty,
                    duration,
                    icon,
                    patient_ids: patientIds
                };

                if (dueDate) {
                    taskData.due_date = new Date(dueDate).toISOString();
                }

                await window.authService.createDoctorTask(taskData);
                this.showNotification('任务发布成功！', 'success');
                dialog.remove();
                await this.loadData();
                this.container.querySelector('.tasks-container').innerHTML = this.renderTaskList();
                this.bindTaskEvents();
            } catch (error) {
                console.error('创建任务失败:', error);
                this.showNotification('发布失败: ' + error.message, 'error');
            }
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
                                ${task.assignments?.map(a => `
                                    <div class="assignment-item ${a.status}">
                                        <div class="patient-avatar">
                                            ${a.patient?.avatar_url
                                                ? `<img src="${a.patient.avatar_url}?t=${Date.now()}" alt="">`
                                                : `<span>${this.getInitial(a.patient?.nickname || a.patient?.username)}</span>`
                                            }
                                        </div>
                                        <div class="assignment-info">
                                            <div class="patient-name">${a.patient?.nickname || a.patient?.username || '未知患者'}</div>
                                            <div class="assignment-status">
                                                ${a.status === 'completed'
                                                    ? `<span class="status-completed">✅ 已完成 - ${a.completed_at ? new Date(a.completed_at).toLocaleDateString('zh-CN') : ''}</span>`
                                                    : `<span class="status-pending">⏳ 待完成</span>`
                                                }
                                            </div>
                                            ${a.patient_note ? `<div class="patient-note">💬 ${a.patient_note}</div>` : ''}
                                        </div>
                                        ${a.artwork ? `
                                            <div class="artwork-preview">
                                                <img src="${a.artwork.image_data}" alt="作品" onclick="window.open('${a.artwork.image_data}', '_blank')">
                                            </div>
                                        ` : ''}
                                    </div>
                                `).join('') || '<p class="empty-message">暂无分配记录</p>'}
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

                    .assignment-item.completed {
                        background: #F0F9EB;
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
                        color: #E6A23C;
                    }

                    .patient-note {
                        font-size: 12px;
                        color: #909399;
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
