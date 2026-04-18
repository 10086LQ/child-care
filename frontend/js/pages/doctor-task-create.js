// ========================================
// 医生发布新任务页面
// ========================================
// 功能：创建任务、分配给患者
// ========================================

class DoctorTaskCreatePage {
    constructor(container) {
        this.container = container;
        this.user = null;
        this.patients = [];
        this.selectedPatients = [];
        this.selectedCompletionReward = 0;
        this.selectedVideoReward = 0;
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

        // 加载患者列表
        await this.loadPatients();

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    async loadPatients() {
        try {
            const res = await window.authService.getDoctorPatients().catch(() => ({ data: [] }));
            this.patients = res.data || [];
        } catch (error) {
            console.error('加载患者列表失败:', error);
            this.patients = [];
        }
    }

    getHTML() {
        return `
            <div class="task-create-page">
                <!-- 主内容区域 -->
                <main class="create-main">
                    <!-- 页面标题 -->
                    <div class="page-title-section">
                        <button class="btn-back" id="btnBack">
                            <span>←</span> 返回
                        </button>
                        <h1>📋 发布新任务</h1>
                        <p class="page-subtitle">为患者分配疗愈任务</p>
                    </div>

                    <!-- 表单区域 -->
                    <div class="form-container">
                        <form id="createTaskForm">
                            <div class="form-section">
                                <h3 class="section-title">📝 任务信息</h3>

                                <div class="form-group">
                                    <label>任务标题 <span class="required">*</span></label>
                                    <input type="text" id="taskTitle" class="form-input" placeholder="例如：画一幅我的家" required maxlength="100">
                                </div>

                                <div class="form-group">
                                    <label>任务描述 <span class="required">*</span></label>
                                    <textarea id="taskDescription" class="form-textarea" placeholder="描述任务的具体内容，让患儿更容易理解..." required rows="4" maxlength="500"></textarea>
                                    <div class="char-count"><span id="descCharCount">0</span>/500</div>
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

                                <div class="form-row">
                                    <div class="form-group">
                                        <label>截止日期（可选）</label>
                                        <input type="date" id="taskDueDate" class="form-input">
                                    </div>
                                    <div class="form-group">
                                        <label>完成奖励勋章</label>
                                        <div class="flower-reward-selector">
                                            <button type="button" class="flower-reward-btn active" data-reward="0">无</button>
                                            <button type="button" class="flower-reward-btn" data-reward="1"><span class="medal-icon medal-icon-sm"></span> 1</button>
                                            <button type="button" class="flower-reward-btn" data-reward="2"><span class="medal-icon medal-icon-sm"></span> 2</button>
                                            <button type="button" class="flower-reward-btn" data-reward="3"><span class="medal-icon medal-icon-sm"></span> 3</button>
                                            <button type="button" class="flower-reward-btn" data-reward="5"><span class="medal-icon medal-icon-sm"></span> 5</button>
                                        </div>
                                        <p class="reward-tip">患儿完成任务后立即获得的勋章</p>
                                    </div>
                                    <div class="form-group">
                                        <label>免费解锁视频</label>
                                        <div class="video-reward-selector">
                                            <button type="button" class="video-reward-btn active" data-reward="0">无</button>
                                            <button type="button" class="video-reward-btn" data-reward="1">🎬 1个</button>
                                            <button type="button" class="video-reward-btn" data-reward="2">🎬 2个</button>
                                            <button type="button" class="video-reward-btn" data-reward="3">🎬 3个</button>
                                        </div>
                                        <p class="reward-tip">患儿完成任务后可免费解锁的视频数量</p>
                                    </div>
                                </div>
                            </div>

                            <div class="form-section">
                                <h3 class="section-title">
                                    👥 选择患者
                                    <span class="required">*</span>
                                </h3>

                                <div class="patient-selector">
                                    <div class="selector-header">
                                        <div class="search-box">
                                            <input type="text" id="patientSearch" class="search-input" placeholder="搜索患者...">
                                        </div>
                                        <div class="selector-actions">
                                            <button type="button" class="btn-select-all" id="selectAllPatients">全选</button>
                                            <button type="button" class="btn-clear" id="clearPatients">清空</button>
                                        </div>
                                    </div>

                                    <div class="patient-list" id="patientList">
                                        ${this.patients.length > 0 ? this.patients.map(p => `
                                            <label class="patient-option" data-name="${(p.nickname || p.username || '').toLowerCase()}">
                                                <input type="checkbox" name="patient_ids" value="${p.id}">
                                                <div class="patient-avatar">
                                                    ${p.avatar_url
                                                        ? `<img src="${p.avatar_url}?t=${Date.now()}" alt="">`
                                                        : `<span>${this.getInitial(p.nickname || p.username)}</span>`
                                                    }
                                                </div>
                                                <div class="patient-info">
                                                    <span class="patient-name">${p.nickname || p.username}</span>
                                                    <span class="patient-meta">${p.age || '--'}岁 ${p.gender || ''}</span>
                                                </div>
                                            </label>
                                        `).join('') : `
                                            <div class="no-patients">
                                                <p>暂无可分配的患者</p>
                                                <p class="tip">请先在患者管理中添加患者</p>
                                            </div>
                                        `}
                                    </div>

                                    <div class="selected-count-bar">
                                        <span>已选择 <strong id="selectedCount">0</strong> 位患者</span>
                                    </div>
                                </div>
                            </div>

                            <!-- 操作按钮 -->
                            <div class="form-actions">
                                <button type="button" class="btn-cancel" id="cancelCreate">取消</button>
                                <button type="submit" class="btn-submit" id="submitCreate">
                                    <span>🚀</span> 发布任务
                                </button>
                            </div>
                        </form>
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

    getStyles() {
        return `
            .task-create-page {
                min-height: 100vh;
                background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                display: flex;
                flex-direction: column;
            }

            .create-main {
                flex: 1;
                padding: 24px 40px;
                max-width: 1400px;
                margin: 0 auto;
                width: 100%;
                box-sizing: border-box;
            }

            .page-title-section {
                margin-bottom: 24px;
            }

            .btn-back {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 8px 16px;
                background: white;
                border: 1px solid #E0E0E0;
                border-radius: 20px;
                font-size: 14px;
                color: #606266;
                cursor: pointer;
                margin-bottom: 16px;
                transition: all 0.2s;
            }

            .btn-back:hover {
                background: #F5F7FA;
                border-color: #3498DB;
                color: #3498DB;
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

            .form-container {
                background: white;
                border-radius: 16px;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
                padding: 24px;
            }

            .form-section {
                margin-bottom: 32px;
                padding-bottom: 24px;
                border-bottom: 1px solid #EBEEF5;
            }

            .form-section:last-of-type {
                border-bottom: none;
                margin-bottom: 24px;
            }

            .section-title {
                font-size: 16px;
                font-weight: 600;
                color: #2C3E50;
                margin: 0 0 20px 0;
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .form-group {
                margin-bottom: 20px;
            }

            .form-group:last-child {
                margin-bottom: 0;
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
                padding: 12px 14px;
                border: 1px solid #DCDFE6;
                border-radius: 8px;
                font-size: 14px;
                transition: border-color 0.2s, box-shadow 0.2s;
                box-sizing: border-box;
            }

            .form-input:focus, .form-textarea:focus, .form-select:focus {
                outline: none;
                border-color: #3498DB;
                box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
            }

            .form-textarea {
                resize: none;
                line-height: 1.6;
            }

            .char-count {
                text-align: right;
                font-size: 12px;
                color: #909399;
                margin-top: 4px;
            }

            .form-row {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 16px;
            }

            /* 小红花选择器 */
            .flower-reward-selector {
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
            }

            .flower-reward-btn {
                padding: 8px 16px;
                border: 2px solid #E0E0E0;
                background: white;
                border-radius: 20px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .flower-reward-btn:hover {
                border-color: #FF69B4;
            }

            .flower-reward-btn.active {
                border-color: #FF69B4;
                background: #FFE4EC;
                color: #E91E63;
            }

            .reward-tip {
                font-size: 12px;
                color: #909399;
                margin: 6px 0 0 0;
            }

            /* 视频解锁选择器 */
            .video-reward-selector {
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
            }

            .video-reward-btn {
                padding: 8px 16px;
                border: 2px solid #E0E0E0;
                background: white;
                border-radius: 20px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .video-reward-btn:hover {
                border-color: #9B59B6;
            }

            .video-reward-btn.active {
                border-color: #9B59B6;
                background: #F5EEF8;
                color: #8E44AD;
            }

            /* 患者选择器 */
            .patient-selector {
                border: 1px solid #EBEEF5;
                border-radius: 12px;
                overflow: hidden;
            }

            .selector-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 12px;
                padding: 12px 16px;
                background: #F5F7FA;
                border-bottom: 1px solid #EBEEF5;
            }

            .search-box {
                flex: 1;
            }

            .search-input {
                width: 100%;
                padding: 8px 12px;
                border: 1px solid #DCDFE6;
                border-radius: 6px;
                font-size: 13px;
                box-sizing: border-box;
            }

            .search-input:focus {
                outline: none;
                border-color: #3498DB;
            }

            .selector-actions {
                display: flex;
                gap: 8px;
            }

            .btn-select-all, .btn-clear {
                padding: 6px 12px;
                font-size: 12px;
                border: 1px solid #DCDFE6;
                background: white;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.2s;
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
                max-height: 300px;
                overflow-y: auto;
                padding: 12px;
            }

            .patient-option {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border-radius: 10px;
                cursor: pointer;
                transition: background 0.2s;
                margin-bottom: 8px;
                border: 2px solid transparent;
            }

            .patient-option:hover {
                background: #F5F7FA;
            }

            .patient-option:has(input:checked) {
                background: #E8F4FD;
                border-color: #3498DB;
            }

            .patient-option input[type="checkbox"] {
                width: 20px;
                height: 20px;
                cursor: pointer;
                accent-color: #3498DB;
            }

            .patient-option .patient-avatar {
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

            .patient-option .patient-avatar img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .patient-option .patient-avatar span {
                color: white;
                font-size: 14px;
                font-weight: 600;
            }

            .patient-option .patient-info {
                flex: 1;
                display: flex;
                flex-direction: column;
            }

            .patient-option .patient-name {
                font-size: 14px;
                font-weight: 500;
                color: #303133;
            }

            .patient-option .patient-meta {
                font-size: 12px;
                color: #909399;
                margin-top: 2px;
            }

            .no-patients {
                text-align: center;
                padding: 40px 20px;
                color: #909399;
            }

            .no-patients .tip {
                font-size: 12px;
                margin-top: 8px;
            }

            .selected-count-bar {
                padding: 12px 16px;
                background: #F5F7FA;
                font-size: 13px;
                color: #606266;
                text-align: center;
                border-top: 1px solid #EBEEF5;
            }

            .selected-count-bar strong {
                color: #3498DB;
                font-size: 16px;
            }

            /* 操作按钮 */
            .form-actions {
                display: flex;
                justify-content: flex-end;
                gap: 12px;
                padding-top: 24px;
                border-top: 1px solid #EBEEF5;
            }

            .btn-cancel {
                padding: 12px 24px;
                border: 1px solid #DCDFE6;
                background: white;
                border-radius: 8px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .btn-cancel:hover {
                background: #F5F7FA;
            }

            .btn-submit {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 12px 32px;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
                transition: all 0.2s;
            }

            .btn-submit:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
            }

            .btn-submit:disabled {
                opacity: 0.6;
                cursor: not-allowed;
                transform: none;
            }

            @media (max-width: 768px) {
                .form-row {
                    grid-template-columns: 1fr;
                }

                .selector-header {
                    flex-direction: column;
                    align-items: stretch;
                }

                .form-actions {
                    flex-direction: column;
                }

                .btn-cancel, .btn-submit {
                    width: 100%;
                    justify-content: center;
                }
            }
        `;
    }

    attachEventListeners() {
        // 返回按钮
        const backBtn = this.container.querySelector('#btnBack');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor/tasks');
                }
            });
        }

        // 取消按钮
        const cancelBtn = this.container.querySelector('#cancelCreate');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor/tasks');
                }
            });
        }

        // 描述字数统计
        const descTextarea = this.container.querySelector('#taskDescription');
        const charCount = this.container.querySelector('#descCharCount');
        if (descTextarea && charCount) {
            descTextarea.addEventListener('input', () => {
                charCount.textContent = descTextarea.value.length;
            });
        }

        // 小红花选择器
        const flowerBtns = this.container.querySelectorAll('.flower-reward-btn');
        flowerBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                flowerBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedCompletionReward = parseInt(btn.dataset.reward);
            });
        });

        // 视频解锁选择器
        const videoBtns = this.container.querySelectorAll('.video-reward-btn');
        videoBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                videoBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedVideoReward = parseInt(btn.dataset.reward);
            });
        });

        // 患者搜索
        const searchInput = this.container.querySelector('#patientSearch');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                const keyword = searchInput.value.toLowerCase().trim();
                const options = this.container.querySelectorAll('.patient-option');
                options.forEach(opt => {
                    const name = opt.dataset.name || '';
                    opt.style.display = name.includes(keyword) ? '' : 'none';
                });
            });
        }

        // 更新选中计数
        const updateSelectedCount = () => {
            const checked = this.container.querySelectorAll('input[name="patient_ids"]:checked');
            const countEl = this.container.querySelector('#selectedCount');
            if (countEl) {
                countEl.textContent = checked.length;
            }
        };

        // 患者选择事件
        this.container.querySelectorAll('input[name="patient_ids"]').forEach(cb => {
            cb.addEventListener('change', updateSelectedCount);
        });

        // 全选按钮
        const selectAllBtn = this.container.querySelector('#selectAllPatients');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => {
                this.container.querySelectorAll('input[name="patient_ids"]').forEach(cb => {
                    cb.checked = true;
                });
                updateSelectedCount();
            });
        }

        // 清空按钮
        const clearBtn = this.container.querySelector('#clearPatients');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.container.querySelectorAll('input[name="patient_ids"]').forEach(cb => {
                    cb.checked = false;
                });
                updateSelectedCount();
            });
        }

        // 表单提交
        const form = this.container.querySelector('#createTaskForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.handleSubmit();
            });
        }
    }

    async handleSubmit() {
        const title = this.container.querySelector('#taskTitle').value.trim();
        const description = this.container.querySelector('#taskDescription').value.trim();
        const difficulty = this.container.querySelector('#taskDifficulty').value;
        const duration = this.container.querySelector('#taskDuration').value.trim();
        const icon = this.container.querySelector('#taskIcon').value;
        const dueDate = this.container.querySelector('#taskDueDate').value;

        const checkedPatients = this.container.querySelectorAll('input[name="patient_ids"]:checked');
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

        const submitBtn = this.container.querySelector('#submitCreate');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>⏳</span> 发布中...';
        }

        try {
            const taskData = {
                title,
                description,
                difficulty,
                duration,
                icon,
                patient_ids: patientIds,
                completion_reward: this.selectedCompletionReward,
                video_reward: this.selectedVideoReward
            };

            if (dueDate) {
                taskData.due_date = new Date(dueDate).toISOString();
            }

            await window.authService.createDoctorTask(taskData);
            this.showNotification('任务发布成功！', 'success');

            // 跳转回任务列表页
            setTimeout(() => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor/tasks');
                }
            }, 1000);

        } catch (error) {
            console.error('创建任务失败:', error);
            this.showNotification('发布失败: ' + error.message, 'error');

            // 恢复按钮状态
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>🚀</span> 发布任务';
            }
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

window.DoctorTaskCreatePage = DoctorTaskCreatePage;
export { DoctorTaskCreatePage };
