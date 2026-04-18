// ========================================
// 医生任务批阅页面
// ========================================
// 功能：批阅患儿提交的任务，评分、写评语、发小红花
// 路由：/doctor/tasks/review/:id
// ========================================

class DoctorTaskReviewPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.user = null;
        this.assignmentId = params.id;
        this.reviewData = null;
        this.selectedScore = 0;
        this.selectedFlowers = 0;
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

        // 加载待批阅数据
        await this.loadData();

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    async loadData() {
        try {
            // 从待批阅列表中获取数据
            const res = await window.authService.getPendingReviews();
            const pendingReviews = res.data || [];
            this.reviewData = pendingReviews.find(r => r.assignment_id === parseInt(this.assignmentId));

            // 如果在待批阅列表找不到，尝试从任务详情获取
            if (!this.reviewData) {
                // 尝试获取任务详情，看看是否已经有评分
                const taskRes = await window.authService.getDoctorTasks();
                const tasks = taskRes.data || [];

                for (const task of tasks) {
                    const detailRes = await window.authService.getDoctorTaskDetail(task.id);
                    const detail = detailRes.data;
                    if (detail && detail.assignments) {
                        const assignment = detail.assignments.find(a => a.id === parseInt(this.assignmentId));
                        if (assignment) {
                            this.reviewData = {
                                assignment_id: assignment.id,
                                task_id: task.id,
                                task_title: task.title,
                                task_icon: task.icon,
                                patient: assignment.patient,
                                artwork: assignment.artwork,
                                patient_note: assignment.patient_note,
                                status: assignment.status,
                                score: assignment.score,
                                doctor_comment: assignment.doctor_comment,
                                reward_flowers: assignment.reward_flowers
                            };
                            break;
                        }
                    }
                }
            }
        } catch (error) {
            console.error('加载数据失败:', error);
            this.reviewData = null;
        }
    }

    getHTML() {
        if (!this.reviewData) {
            return `
                <div class="review-page">
                    <main class="doctor-main">
                        <div class="empty-state">
                            <div class="empty-icon">📭</div>
                            <p>找不到任务信息</p>
                            <button class="btn-back" id="goBackBtn">返回任务列表</button>
                        </div>
                    </main>
                    <style>${this.getStyles()}</style>
                </div>
            `;
        }

        const review = this.reviewData;
        const isReviewed = review.status === 'reviewed';
        const patientName = review.patient?.nickname || review.patient?.username || '未知患者';

        return `
            <div class="review-page">
                <!-- 主内容区域 -->
                <main class="review-main">
                    <div class="review-container">
                        <!-- 左侧：作品展示 -->
                        <div class="artwork-section">
                            <h2 class="section-title">🎨 提交的作品</h2>
                            ${review.artwork ? `
                                <div class="artwork-display" id="artworkDisplay">
                                    <img src="${review.artwork.image_data}" alt="作品" id="artworkImage">
                                    <button class="btn-zoom" id="zoomBtn">🔍 放大查看</button>
                                </div>
                                ${review.artwork.title ? `<p class="artwork-title">作品名称：${review.artwork.title}</p>` : ''}
                            ` : `
                                <div class="no-artwork">
                                    <div class="no-artwork-icon">🖼️</div>
                                    <p>患儿未提交作品</p>
                                </div>
                            `}
                        </div>

                        <!-- 右侧：评分区域 -->
                        <div class="review-section">
                            <!-- 患者信息 -->
                            <div class="patient-card">
                                <div class="patient-avatar-large">
                                    ${review.patient?.avatar_url
                                        ? `<img src="${review.patient.avatar_url}?t=${Date.now()}" alt="">`
                                        : `<span>${this.getInitial(patientName)}</span>`
                                    }
                                </div>
                                <div class="patient-info-text">
                                    <div class="patient-name-large">${patientName}</div>
                                    <div class="task-info-text">${review.task_icon || '📋'} ${review.task_title}</div>
                                </div>
                            </div>

                            <!-- 患儿留言 -->
                            ${review.patient_note ? `
                                <div class="note-card">
                                    <h3>💬 患儿留言</h3>
                                    <p class="note-content">${review.patient_note}</p>
                                </div>
                            ` : ''}

                            ${isReviewed ? `
                                <!-- 已批阅状态 -->
                                <div class="reviewed-result">
                                    <div class="result-badge">✅ 已批阅</div>

                                    <div class="result-item">
                                        <label>评分</label>
                                        <div class="score-display">
                                            ${[1,2,3,4,5].map(i => `
                                                <span class="star ${i <= review.score ? 'filled' : ''}">${i <= review.score ? '★' : '☆'}</span>
                                            `).join('')}
                                            <span class="score-number">${review.score} 分</span>
                                        </div>
                                    </div>

                                    <div class="result-item">
                                        <label>评语</label>
                                        <p class="comment-text">${review.doctor_comment || '无评语'}</p>
                                    </div>

                                    <div class="result-item">
                                        <label>勋章奖励</label>
                                        <div class="flower-display">
                                            ${review.reward_flowers > 0 ? `
                                                <span class="medal-icon"></span>
                                                <span class="flower-count">+${review.reward_flowers}</span>
                                            ` : '无奖励'}
                                        </div>
                                    </div>
                                </div>
                            ` : `
                                <!-- 评分组件 -->
                                <div class="score-card">
                                    <h3>⭐ 评分 <span class="required">*</span></h3>
                                    <div class="star-rating" id="starRating">
                                        ${[1,2,3,4,5].map(i => `
                                            <span class="star" data-score="${i}">☆</span>
                                        `).join('')}
                                    </div>
                                    <p class="score-hint">点击星星进行评分（1-5分）</p>
                                </div>

                                <!-- 评语 -->
                                <div class="comment-card">
                                    <h3>📝 评语</h3>
                                    <textarea id="doctorComment" class="comment-textarea"
                                        placeholder="写下对患儿的鼓励和建议..."
                                        rows="4" maxlength="200"></textarea>
                                    <p class="char-count"><span id="charCount">0</span>/200</p>
                                </div>

                                <!-- 勋章奖励 -->
                                <div class="flower-card">
                                    <h3><span class="medal-icon"></span> 勋章奖励</h3>
                                    <div class="flower-selector" id="flowerSelector">
                                        ${[0,1,2,3,5].map(n => `
                                            <button class="flower-btn ${n === 0 ? 'active' : ''}" data-flowers="${n}">
                                                ${n > 0 ? `<span class="medal-icon medal-icon-sm"></span> ${n}` : '无'}
                                            </button>
                                        `).join('')}
                                    </div>
                                    <p class="flower-hint">建议：简单任务1-2个，中等任务2-3个，困难任务3-5个</p>
                                </div>
                            `}
                        </div>
                    </div>

                    <!-- 底部操作栏 -->
                    <div class="review-footer">
                        <button class="btn-cancel" id="cancelBtn">取消</button>
                        ${isReviewed ? `
                            <button class="btn-edit" id="editBtn">修改批阅</button>
                        ` : `
                            <button class="btn-submit" id="submitBtn" disabled>提交批阅</button>
                        `}
                    </div>
                </main>

                <!-- 图片放大弹窗 -->
                <div class="image-modal" id="imageModal">
                    <div class="image-modal-content">
                        <button class="modal-close-btn" id="closeModal">&times;</button>
                        <img src="${review.artwork?.image_data || ''}" alt="作品放大" id="modalImage">
                        <div class="image-modal-actions">
                            <button class="btn-download" id="downloadBtn">📥 下载图片</button>
                        </div>
                    </div>
                </div>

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

                <style>${this.getStyles()}</style>
            </div>
        `;
    }

    getStyles() {
        return `
            .review-page {
                min-height: 100vh;
                background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                display: flex;
                flex-direction: column;
            }

            .review-main {
                flex: 1;
                display: flex;
                flex-direction: column;
                padding-bottom: 80px;
            }

            .review-container {
                display: flex;
                gap: 24px;
                padding: 24px;
                max-width: 1200px;
                margin: 0 auto;
                width: 100%;
                box-sizing: border-box;
            }

            .section-title {
                font-size: 18px;
                font-weight: 600;
                color: #2C3E50;
                margin: 0 0 16px 0;
            }

            /* 左侧作品区域 */
            .artwork-section {
                flex: 1;
                min-width: 0;
            }

            .artwork-display {
                background: white;
                border-radius: 16px;
                padding: 20px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                position: relative;
            }

            .artwork-display img {
                width: 100%;
                max-height: 500px;
                object-fit: contain;
                border-radius: 8px;
                cursor: pointer;
            }

            .btn-zoom {
                position: absolute;
                top: 30px;
                right: 30px;
                padding: 8px 16px;
                background: rgba(0, 0, 0, 0.6);
                color: white;
                border: none;
                border-radius: 20px;
                cursor: pointer;
                font-size: 13px;
                transition: background 0.2s;
            }

            .btn-zoom:hover {
                background: rgba(0, 0, 0, 0.8);
            }

            .artwork-title {
                margin-top: 12px;
                font-size: 14px;
                color: #606266;
            }

            .no-artwork {
                background: white;
                border-radius: 16px;
                padding: 60px 20px;
                text-align: center;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            }

            .no-artwork-icon {
                font-size: 64px;
                margin-bottom: 16px;
            }

            /* 右侧评分区域 */
            .review-section {
                width: 400px;
                flex-shrink: 0;
            }

            .patient-card {
                display: flex;
                align-items: center;
                gap: 16px;
                background: white;
                padding: 20px;
                border-radius: 16px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                margin-bottom: 16px;
            }

            .patient-avatar-large {
                width: 56px;
                height: 56px;
                border-radius: 50%;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
            }

            .patient-avatar-large img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .patient-avatar-large span {
                color: white;
                font-size: 20px;
                font-weight: 600;
            }

            .patient-name-large {
                font-size: 16px;
                font-weight: 600;
                color: #2C3E50;
            }

            .task-info-text {
                font-size: 13px;
                color: #909399;
                margin-top: 4px;
            }

            .note-card {
                background: #FFF9E6;
                border-radius: 12px;
                padding: 16px;
                margin-bottom: 16px;
            }

            .note-card h3 {
                font-size: 14px;
                font-weight: 600;
                color: #2C3E50;
                margin: 0 0 8px 0;
            }

            .note-content {
                font-size: 14px;
                color: #606266;
                margin: 0;
                line-height: 1.6;
            }

            .score-card, .comment-card, .flower-card {
                background: white;
                border-radius: 16px;
                padding: 20px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                margin-bottom: 16px;
            }

            .score-card h3, .comment-card h3, .flower-card h3 {
                font-size: 14px;
                font-weight: 600;
                color: #2C3E50;
                margin: 0 0 12px 0;
            }

            .required {
                color: #F56C6C;
            }

            .star-rating {
                display: flex;
                gap: 8px;
            }

            .star {
                font-size: 40px;
                cursor: pointer;
                color: #DCDFE6;
                transition: all 0.2s;
            }

            .star:hover {
                transform: scale(1.1);
            }

            .star.active {
                color: #F7BA2A;
            }

            .score-hint {
                font-size: 12px;
                color: #909399;
                margin: 8px 0 0 0;
            }

            .comment-textarea {
                width: 100%;
                padding: 12px;
                border: 1px solid #DCDFE6;
                border-radius: 8px;
                font-size: 14px;
                resize: none;
                box-sizing: border-box;
                font-family: inherit;
            }

            .comment-textarea:focus {
                outline: none;
                border-color: #3498DB;
            }

            .char-count {
                text-align: right;
                font-size: 12px;
                color: #909399;
                margin: 4px 0 0 0;
            }

            .flower-selector {
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
            }

            .flower-btn {
                padding: 10px 20px;
                border: 2px solid #E0E0E0;
                background: white;
                border-radius: 25px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .flower-btn:hover {
                border-color: #FF69B4;
            }

            .flower-btn.active {
                border-color: #FF69B4;
                background: #FFE4EC;
                color: #E91E63;
            }

            .flower-hint {
                font-size: 12px;
                color: #909399;
                margin: 8px 0 0 0;
            }

            /* 已批阅状态 */
            .reviewed-result {
                background: white;
                border-radius: 16px;
                padding: 20px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            }

            .result-badge {
                display: inline-block;
                padding: 6px 16px;
                background: #F0F9EB;
                color: #67C23A;
                border-radius: 20px;
                font-size: 14px;
                font-weight: 500;
                margin-bottom: 20px;
            }

            .result-item {
                margin-bottom: 20px;
            }

            .result-item:last-child {
                margin-bottom: 0;
            }

            .result-item label {
                display: block;
                font-size: 13px;
                color: #909399;
                margin-bottom: 8px;
            }

            .score-display {
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .score-display .star {
                font-size: 28px;
                cursor: default;
            }

            .score-display .star.filled {
                color: #F7BA2A;
            }

            .score-number {
                margin-left: 8px;
                font-size: 16px;
                font-weight: 600;
                color: #E6A23C;
            }

            .comment-text {
                font-size: 14px;
                color: #606266;
                margin: 0;
                line-height: 1.6;
                background: #F5F7FA;
                padding: 12px;
                border-radius: 8px;
            }

            .flower-display {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 20px;
            }

            .flower-count {
                font-size: 24px;
                font-weight: 600;
                color: #E91E63;
            }

            /* 底部操作栏 */
            .review-footer {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                background: white;
                padding: 16px 24px;
                box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
                display: flex;
                justify-content: flex-end;
                gap: 12px;
                z-index: 100;
            }

            .btn-cancel {
                padding: 12px 24px;
                border: 1px solid #DCDFE6;
                background: white;
                border-radius: 25px;
                font-size: 14px;
                cursor: pointer;
            }

            .btn-submit, .btn-edit {
                padding: 12px 32px;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                color: white;
                border: none;
                border-radius: 25px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                box-shadow: 0 2px 8px rgba(52, 152, 219, 0.3);
            }

            .btn-submit:disabled {
                background: #C0C4CC;
                cursor: not-allowed;
                box-shadow: none;
            }

            /* 图片放大弹窗 */
            .image-modal {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.9);
                z-index: 1000;
                align-items: center;
                justify-content: center;
            }

            .image-modal.show {
                display: flex;
            }

            .image-modal-content {
                position: relative;
                max-width: 90vw;
                max-height: 90vh;
            }

            .image-modal-content img {
                max-width: 100%;
                max-height: 85vh;
                object-fit: contain;
            }

            .modal-close-btn {
                position: absolute;
                top: -40px;
                right: 0;
                background: none;
                border: none;
                color: white;
                font-size: 32px;
                cursor: pointer;
            }

            .image-modal-actions {
                text-align: center;
                margin-top: 16px;
            }

            .btn-download {
                padding: 10px 24px;
                background: white;
                border: none;
                border-radius: 20px;
                font-size: 14px;
                cursor: pointer;
            }

            /* 空状态 */
            .empty-state {
                text-align: center;
                padding: 100px 20px;
            }

            .empty-icon {
                font-size: 64px;
                margin-bottom: 16px;
            }

            .btn-back {
                padding: 10px 24px;
                background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                color: white;
                border: none;
                border-radius: 25px;
                font-size: 14px;
                cursor: pointer;
            }

            @media (max-width: 900px) {
                .review-container {
                    flex-direction: column;
                }

                .review-section {
                    width: 100%;
                }
            }
        `;
    }

    attachEventListeners() {
        // 取消按钮
        const cancelBtn = this.container.querySelector('#cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor/tasks');
                }
            });
        }

        // 图片放大功能
        const artworkImage = this.container.querySelector('#artworkImage');
        const zoomBtn = this.container.querySelector('#zoomBtn');
        const imageModal = this.container.querySelector('#imageModal');
        const closeModal = this.container.querySelector('#closeModal');
        const downloadBtn = this.container.querySelector('#downloadBtn');

        if (artworkImage && imageModal) {
            artworkImage.addEventListener('click', () => {
                imageModal.classList.add('show');
            });
        }

        if (zoomBtn && imageModal) {
            zoomBtn.addEventListener('click', () => {
                imageModal.classList.add('show');
            });
        }

        if (closeModal && imageModal) {
            closeModal.addEventListener('click', () => {
                imageModal.classList.remove('show');
            });
        }

        if (imageModal) {
            imageModal.addEventListener('click', (e) => {
                if (e.target === imageModal) {
                    imageModal.classList.remove('show');
                }
            });
        }

        if (downloadBtn && this.reviewData?.artwork) {
            downloadBtn.addEventListener('click', () => {
                const link = document.createElement('a');
                link.href = this.reviewData.artwork.image_data;
                link.download = `作品_${this.reviewData.patient?.nickname || '患儿'}_${Date.now()}.png`;
                link.click();
            });
        }

        // 评分星星
        const stars = this.container.querySelectorAll('.star-rating .star');
        if (stars.length > 0) {
            stars.forEach(star => {
                star.addEventListener('click', () => {
                    this.selectedScore = parseInt(star.dataset.score);
                    stars.forEach((s, idx) => {
                        s.textContent = idx < this.selectedScore ? '★' : '☆';
                        s.classList.toggle('active', idx < this.selectedScore);
                    });
                    this.updateSubmitButton();
                });

                star.addEventListener('mouseenter', () => {
                    const hoverScore = parseInt(star.dataset.score);
                    stars.forEach((s, idx) => {
                        s.textContent = idx < hoverScore ? '★' : '☆';
                    });
                });

                star.addEventListener('mouseleave', () => {
                    stars.forEach((s, idx) => {
                        s.textContent = idx < this.selectedScore ? '★' : '☆';
                    });
                });
            });
        }

        // 小红花选择
        const flowerBtns = this.container.querySelectorAll('.flower-btn');
        if (flowerBtns.length > 0) {
            flowerBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.selectedFlowers = parseInt(btn.dataset.flowers);
                    flowerBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
            });
        }

        // 评语字数统计
        const commentTextarea = this.container.querySelector('#doctorComment');
        const charCount = this.container.querySelector('#charCount');
        if (commentTextarea && charCount) {
            commentTextarea.addEventListener('input', () => {
                charCount.textContent = commentTextarea.value.length;
            });
        }

        // 提交批阅
        const submitBtn = this.container.querySelector('#submitBtn');
        if (submitBtn) {
            submitBtn.addEventListener('click', async () => {
                if (this.selectedScore === 0) {
                    this.showNotification('请选择评分', 'warning');
                    return;
                }

                const comment = this.container.querySelector('#doctorComment')?.value.trim() || '';

                submitBtn.disabled = true;
                submitBtn.textContent = '提交中...';

                try {
                    await window.authService.reviewTask(this.assignmentId, {
                        score: this.selectedScore,
                        comment: comment,
                        reward_flowers: this.selectedFlowers
                    });

                    this.showNotification('批阅成功！', 'success');

                    // 跳转回任务列表
                    setTimeout(() => {
                        if (typeof router !== 'undefined') {
                            router.navigate('/doctor/tasks');
                        }
                    }, 1000);
                } catch (error) {
                    console.error('批阅失败:', error);
                    this.showNotification('批阅失败: ' + error.message, 'error');
                    submitBtn.disabled = false;
                    submitBtn.textContent = '提交批阅';
                }
            });
        }

        // 修改批阅按钮
        const editBtn = this.container.querySelector('#editBtn');
        if (editBtn) {
            editBtn.addEventListener('click', () => {
                // 切换到编辑模式
                if (this.reviewData) {
                    this.reviewData.status = 'submitted';
                    this.selectedScore = this.reviewData.score || 0;
                    this.selectedFlowers = this.reviewData.reward_flowers || 0;
                    this.container.innerHTML = this.getHTML();
                    this.attachEventListeners();
                }
            });
        }
    }

    updateSubmitButton() {
        const submitBtn = this.container.querySelector('#submitBtn');
        if (submitBtn) {
            submitBtn.disabled = this.selectedScore === 0;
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

window.DoctorTaskReviewPage = DoctorTaskReviewPage;
export { DoctorTaskReviewPage };
