/**
 * 绘画板页面 - 数字绘画创作
 */

// 动态导入疗愈对话组件
let TherapyDialogComponent = null;

class DrawingBoardPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.name = 'drawing-board';

        // 组件实例
        this.drawingService = null;
        this.canvasComponent = null;
        this.toolbarComponent = null;

        // 加载作品ID(如果是编辑模式)
        this.artworkId = params.artworkId || null;

        // 编辑模式下的作品信息
        this.editingArtwork = null;

        // 绑定事件处理器（保存引用以便正确移除）
        this.boundHandleSave = this.handleSave.bind(this);
        this.boundHandleExport = this.handleExport.bind(this);
        this.boundHandleAudioRecorded = this.handleAudioRecorded.bind(this);
    }

    /**
     * 渲染绘画板页面
     */
    async render() {
        if (!this.container) {
            console.error('绘画板页面容器不存在');
            return;
        }

        // 创建页面结构
        this.container.innerHTML = `
            <div class="page drawing-board-page">
                <div class="page-subtitle-banner">
                    <span class="subtitle-icon">✨</span>
                    <span class="subtitle-text">发挥你的创意,画出心中的故事!</span>
                </div>

                <!-- 工具栏容器 -->
                <div id="toolbar-container" class="toolbar-container"></div>

                <!-- 画布容器 -->
                <div id="canvas-wrapper" class="canvas-wrapper">
                    <div id="canvas-container" class="canvas-container"></div>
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
        `;

        // 初始化组件
        await this.initComponents();
        
        // 如果是编辑模式,加载作品
        if (this.artworkId) {
            await this.loadArtwork(this.artworkId);
        }
        
        // 设置事件监听
        this.setupEventListeners();
        
        console.log('绘画板页面已渲染');
    }

    /**
     * 初始化组件
     */
    async initComponents() {
        // 获取容器
        const canvasContainer = document.getElementById('canvas-container');
        const toolbarContainer = document.getElementById('toolbar-container');
        
        if (!canvasContainer || !toolbarContainer) {
            console.error('找不到画布或工具栏容器');
            return;
        }

        // 创建绘画服务
        this.drawingService = new DrawingService(null);
        
        // 将绘画服务暴露到全局，供录音组件使用
        window.drawingService = this.drawingService;
        
        // 创建画布组件
        this.canvasComponent = new CanvasComponent(canvasContainer, this.drawingService);
        this.canvasComponent.init();
        
        // 等待画布完全初始化
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // 创建工具栏组件
        this.toolbarComponent = new ToolbarComponent(
            toolbarContainer,
            this.drawingService,
            resourceLoader,
            storageService
        );
        await this.toolbarComponent.init();
    }

    /**
     * 设置事件监听
     */
    setupEventListeners() {
        // 监听保存事件（使用预绑定的方法引用）
        if (typeof EventBus !== 'undefined') {
            EventBus.on('toolbar:save', this.boundHandleSave);
            EventBus.on('toolbar:export', this.boundHandleExport);
            EventBus.on('toolbar:audio-recorded', this.boundHandleAudioRecorded);
        }
    }

    /**
     * 处理录音完成事件
     * @param {Object} data - 录音数据
     */
    handleAudioRecorded(data) {
        console.log('收到录音数据:', data);
        // 录音数据会在保存作品时一起保存
    }

    /**
     * 加载作品(编辑模式)
     * @param {string} artworkId - 作品ID
     */
    async loadArtwork(artworkId) {
        try {
            // 从后端API获取作品数据
            const response = await window.authService.request(`/drawings/${artworkId}`);
            const artwork = response.data;

            if (!artwork) {
                this.showToast('作品不存在 😢');
                return;
            }

            // 保存当前编辑的作品信息
            this.editingArtwork = {
                id: artwork.id,
                title: artwork.title
            };

            // 加载图片数据到画布
            if (artwork.image_data && this.drawingService) {
                const success = await this.drawingService.loadImageData(artwork.image_data);

                if (success) {
                    this.showToast('作品已加载，编辑后保存将更新原作品 🎉');
                } else {
                    this.showToast('作品加载失败 😢');
                }
            }
        } catch (error) {
            console.error('加载作品失败:', error);
            this.showToast('加载作品时出错了 😢');
        }
    }

    /**
     * 处理保存
     */
    async handleSave() {
        try {
            // 导出画布数据
            if (!this.drawingService) {
                this.showToast('绘画服务未初始化 😢');
                return;
            }

            const imageData = this.drawingService.exportAsImage();

            if (!imageData) {
                this.showToast('导出画布数据失败 😢');
                return;
            }

            // 显示保存中提示
            this.showToast('正在保存作品... ⏳');

            // 获取录音数据（如果有）
            let audioData = null;
            if (this.toolbarComponent && this.toolbarComponent.getAudioData) {
                audioData = this.toolbarComponent.getAudioData();
            }

            // 检查是否是任务作品
            const taskId = sessionStorage.getItem('current_task_id');
            // 检查是否是医生任务
            const doctorTaskAssignmentId = sessionStorage.getItem('doctor_task_assignment_id');
            const doctorTaskTitle = sessionStorage.getItem('doctor_task_title');

            // 构建作品数据
            const artworkData = {
                title: doctorTaskTitle || (taskId ? this.getTaskTitle(taskId) : this.editingArtwork?.title || '我的作品'),
                image_data: imageData,
                description: audioData ? '包含语音故事' : '',
                is_public: false
            };

            let response;
            let backendArtworkId;

            // 判断是编辑模式还是新建模式
            if (this.editingArtwork?.id) {
                // 编辑模式：更新已有作品
                response = await window.authService.request(`/drawings/${this.editingArtwork.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(artworkData)
                });
                backendArtworkId = this.editingArtwork.id;
                this.showToast('作品更新成功! 🎉');
            } else {
                // 新建模式：创建新作品
                response = await window.authService.createDrawing(artworkData);
                backendArtworkId = response.data?.id;
                this.showToast('作品保存成功! 🎉');
            }

            if (backendArtworkId) {
                // 如果是医生任务作品,记录医生任务完成
                if (doctorTaskAssignmentId) {
                    await this.saveDoctorTaskCompletion(parseInt(doctorTaskAssignmentId), backendArtworkId);
                    sessionStorage.removeItem('doctor_task_assignment_id');
                    sessionStorage.removeItem('doctor_task_title');
                } else if (taskId) {
                    // 如果是普通任务作品,记录任务完成
                    await this.saveTaskCompletion(parseInt(taskId), backendArtworkId);
                    sessionStorage.removeItem('current_task_id');
                }

                // 只在新建模式下询问是否开始AI疗愈对话
                const wasEditing = !!this.editingArtwork;
                this.editingArtwork = null;

                if (!wasEditing) {
                    this.showTherapyDialogPrompt(backendArtworkId, artworkData.title);
                }
            } else {
                this.showToast('作品保存失败,请重试 😢');
            }
        } catch (error) {
            console.error('保存作品失败:', error);
            this.showToast('保存时出错了: ' + error.message + ' 😢');
        }
    }
    
    /**
     * 获取任务标题
     */
    getTaskTitle(taskId) {
        const taskTitles = {
            1: '画一幅"我的家"',
            2: '讲一个勇敢的故事',
            3: '制作感恩卡片',
            5: '放松小练习'
        };
        return taskTitles[taskId] || '我的作品';
    }
    
    /**
     * 保存任务完成记录
     */
    async saveTaskCompletion(taskId, artworkId) {
        try {
            await window.authService.completeTask(taskId, artworkId ? parseInt(artworkId) : null);
            console.log('任务完成记录已保存:', { taskId, artworkId });
        } catch (error) {
            console.error('保存任务完成记录失败:', error);
        }
    }

    /**
     * 保存医生任务完成记录
     */
    async saveDoctorTaskCompletion(assignmentId, artworkId) {
        try {
            // 标记医生任务完成（使用已经保存的作品ID）
            const completeResponse = await window.authService.completeDoctorTask(assignmentId, artworkId);

            // 检查是否获得勋章
            const rewardReceived = completeResponse.data?.completion_reward_received || 0;
            const videoRewardReceived = completeResponse.data?.video_reward_received || 0;

            let message = '任务已完成! 🎉';
            if (rewardReceived > 0 && videoRewardReceived > 0) {
                message = `任务完成！获得 ${rewardReceived} 个勋章和 ${videoRewardReceived} 次免费视频解锁！ 🎉`;
            } else if (rewardReceived > 0) {
                message = `任务完成！获得 ${rewardReceived} 个勋章！ 🎉`;
            } else if (videoRewardReceived > 0) {
                message = `任务完成！获得 ${videoRewardReceived} 次免费视频解锁！ 🎉`;
            }
            this.showToast(message);

            // 更新导航栏勋章显示
            if (rewardReceived > 0 && window.updateNavigationFlowers) {
                window.updateNavigationFlowers(rewardReceived);
            }

            console.log('医生任务完成记录已保存:', { assignmentId, artworkId, rewardReceived, videoRewardReceived });
        } catch (error) {
            console.error('保存医生任务完成记录失败:', error);
            this.showToast('任务保存失败,但作品已保存 😢');
        }
    }

    /**
     * 显示AI疗愈对话提示
     * @param {number} drawingId - 画作ID
     * @param {string} title - 画作标题
     */
    async showTherapyDialogPrompt(drawingId, title) {
        // 创建确认弹窗
        const promptDiv = document.createElement('div');
        promptDiv.id = 'therapy-prompt-overlay';
        promptDiv.innerHTML = `
            <div class="therapy-prompt-dialog">
                <button class="prompt-close-btn" id="close-prompt"></button>
                <div class="prompt-icon-wrapper">
                    <div class="prompt-icon">🌱</div>
                    <div class="prompt-sparkle"></div>
                </div>
                <h3>想和小语聊聊你的画吗？</h3>
                <p>小语想听你讲讲画里的故事，<br>一起分享创作的心情吧！</p>
                <div class="prompt-features">
                    <div class="feature-item">
                        <span class="feature-icon">💬</span>
                        <span>轻松聊天</span>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">🎨</span>
                        <span>分享故事</span>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">💚</span>
                        <span>温暖陪伴</span>
                    </div>
                </div>
                <div class="prompt-buttons">
                    <button class="btn-secondary" id="skip-therapy">下次再说</button>
                    <button class="btn-primary" id="start-therapy">
                        <span class="btn-icon">✨</span>
                        开始聊天
                    </button>
                </div>
            </div>
            <style>
                /* 遮罩层 */
                #therapy-prompt-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0, 0, 0, 0.6);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 9999;
                    animation: overlayFadeIn 0.3s ease;
                    backdrop-filter: blur(4px);
                }

                @keyframes overlayFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                /* 弹窗主体 - 更大更美观 */
                .therapy-prompt-dialog {
                    position: relative;
                    background: white;
                    padding: 40px 32px 32px;
                    border-radius: 28px;
                    text-align: center;
                    max-width: 420px;
                    width: 90%;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
                    animation: dialogSlideUp 0.4s ease;
                }

                @keyframes dialogSlideUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px) scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                /* 关闭按钮 - 重新设计 */
                .prompt-close-btn {
                    position: absolute;
                    top: 16px;
                    right: 16px;
                    width: 36px;
                    height: 36px;
                    border: none;
                    background: #F5F7FA;
                    border-radius: 50%;
                    font-size: 0;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .prompt-close-btn::before,
                .prompt-close-btn::after {
                    content: '';
                    position: absolute;
                    width: 14px;
                    height: 2px;
                    background: #909399;
                    border-radius: 1px;
                    transition: all 0.3s ease;
                }

                .prompt-close-btn::before {
                    transform: rotate(45deg);
                }

                .prompt-close-btn::after {
                    transform: rotate(-45deg);
                }

                .prompt-close-btn:hover {
                    background: #EBEEF5;
                }

                .prompt-close-btn:hover::before,
                .prompt-close-btn:hover::after {
                    background: #606266;
                }

                .prompt-close-btn:hover {
                    transform: rotate(90deg);
                }

                /* 图标区域 */
                .prompt-icon-wrapper {
                    position: relative;
                    display: inline-block;
                    margin-bottom: 20px;
                }

                .prompt-icon {
                    font-size: 64px;
                    animation: iconBounce 2s ease-in-out infinite;
                }

                @keyframes iconBounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-8px); }
                }

                .prompt-sparkle {
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    width: 24px;
                    height: 24px;
                    background: linear-gradient(135deg, #FFD700, #FFA500);
                    border-radius: 50%;
                    animation: sparkle 1.5s ease-in-out infinite;
                }

                .prompt-sparkle::before {
                    content: '✨';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    font-size: 14px;
                }

                @keyframes sparkle {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(0.8); }
                }

                /* 标题和描述 */
                .therapy-prompt-dialog h3 {
                    margin: 0 0 12px;
                    color: #2C3E50;
                    font-size: 22px;
                    font-weight: 600;
                }

                .therapy-prompt-dialog p {
                    margin: 0 0 24px;
                    color: #909399;
                    font-size: 15px;
                    line-height: 1.6;
                }

                /* 特性标签 */
                .prompt-features {
                    display: flex;
                    justify-content: center;
                    gap: 16px;
                    margin-bottom: 28px;
                }

                .feature-item {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 6px;
                    padding: 12px 16px;
                    background: linear-gradient(135deg, #F8F9FF 0%, #FFF5F8 100%);
                    border-radius: 12px;
                    font-size: 12px;
                    color: #606266;
                }

                .feature-icon {
                    font-size: 20px;
                }

                /* 按钮区域 */
                .prompt-buttons {
                    display: flex;
                    gap: 12px;
                }

                .btn-secondary, .btn-primary {
                    flex: 1;
                    padding: 14px 20px;
                    border-radius: 14px;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    border: none;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                }

                .btn-secondary {
                    background: #F5F7FA;
                    color: #606266;
                }

                .btn-secondary:hover {
                    background: #EBEEF5;
                    transform: translateY(-2px);
                }

                .btn-primary {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
                }

                .btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
                }

                .btn-primary:active {
                    transform: translateY(0);
                }

                .btn-icon {
                    font-size: 16px;
                }
            </style>
        `;

        document.body.appendChild(promptDiv);

        // 绑定关闭按钮事件
        document.getElementById('close-prompt')?.addEventListener('click', () => {
            promptDiv.remove();
        });

        // 绑定事件
        document.getElementById('skip-therapy')?.addEventListener('click', () => {
            promptDiv.remove();
        });

        document.getElementById('start-therapy')?.addEventListener('click', async () => {
            promptDiv.remove();

            // 动态加载疗愈对话组件
            if (!TherapyDialogComponent && window.TherapyDialogComponent) {
                TherapyDialogComponent = window.TherapyDialogComponent;
            }

            if (!TherapyDialogComponent) {
                // 尝试动态导入
                try {
                    const module = await import('../components/therapy-dialog.js');
                    TherapyDialogComponent = module.TherapyDialogComponent;
                } catch (e) {
                    console.error('加载疗愈对话组件失败:', e);
                    this.showToast('无法启动对话，请稍后重试 😢');
                    return;
                }
            }

            const dialog = new TherapyDialogComponent({
                drawingId: drawingId,
                drawingTitle: title,
                onComplete: (session) => {
                    this.showToast('对话已保存！医生会看到你的分享 🌟');
                }
            });
            dialog.open();
        });
    }

    /**
     * 处理导出
     */
    async handleExport() {
        try {
            if (!this.drawingService) {
                this.showToast('绘画服务未初始化 😢');
                return;
            }
            
            // 导出画布数据
            const imageData = this.drawingService.exportAsImage();
            
            if (!imageData) {
                this.showToast('导出画布数据失败 😢');
                return;
            }
            
            // 创建下载链接
            const link = document.createElement('a');
            link.download = `我的作品_${this.formatDate(new Date())}.webp`;
            link.href = imageData;
            
            // 触发下载
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            this.showToast('作品已导出! 📥');
        } catch (error) {
            console.error('导出作品失败:', error);
            this.showToast('导出时出错了 😢');
        }
    }

    /**
     * 生成唯一ID
     * @returns {string} UUID
     */
    generateId() {
        return 'artwork_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 格式化日期
     * @param {Date} date - 日期对象
     * @returns {string} 格式化的日期字符串
     */
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}${month}${day}_${hours}${minutes}${seconds}`;
    }

    /**
     * 显示提示消息
     * @param {string} message - 提示消息
     */
    showToast(message) {
        // 创建提示元素
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // 显示动画
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        // 3秒后移除
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    /**
     * 销毁页面
     */
    destroy() {
        // 移除事件监听（使用预绑定的方法引用）
        if (typeof EventBus !== 'undefined') {
            EventBus.off('toolbar:save', this.boundHandleSave);
            EventBus.off('toolbar:export', this.boundHandleExport);
            EventBus.off('toolbar:audio-recorded', this.boundHandleAudioRecorded);
        }

        // 销毁组件
        if (this.canvasComponent) {
            this.canvasComponent.destroy();
            this.canvasComponent = null;
        }

        if (this.toolbarComponent) {
            this.toolbarComponent.destroy();
            this.toolbarComponent = null;
        }

        this.drawingService = null;
        this.editingArtwork = null;

        console.log('绘画板页面已销毁');
    }
}

// 导出供其他模块使用
window.DrawingBoardPage = DrawingBoardPage;
export { DrawingBoardPage };
