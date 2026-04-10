/**
 * 绘画板页面 - 数字绘画创作
 */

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
        // 监听保存事件
        if (typeof EventBus !== 'undefined') {
            EventBus.on('toolbar:save', this.handleSave.bind(this));
            EventBus.on('toolbar:export', this.handleExport.bind(this));
            EventBus.on('toolbar:audio-recorded', this.handleAudioRecorded.bind(this));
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
            const artwork = storageService.getArtwork(artworkId);
            
            if (!artwork) {
                this.showToast('作品不存在 😢');
                return;
            }
            
            // 加载图片数据到画布
            if (artwork.imageData && this.drawingService) {
                const success = await this.drawingService.loadImageData(artwork.imageData);
                
                if (success) {
                    this.showToast('作品已加载! 🎉');
                } else {
                    this.showToast('作品加载失败 😢');
                }
            }
            
            // 加载录音数据到工具栏组件
            if (artwork.audioData && this.toolbarComponent) {
                this.toolbarComponent.setAudioData(artwork.audioData);
                console.log('录音数据已加载');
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
                title: doctorTaskTitle || (taskId ? this.getTaskTitle(taskId) : '我的作品'),
                image_data: imageData,
                description: audioData ? '包含语音故事' : '',
                is_public: false
            };

            // 保存到后端
            const response = await window.authService.createDrawing(artworkData);
            const backendArtworkId = response.data?.id;

            if (backendArtworkId) {
                this.showToast('作品保存成功! 🎉');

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
        // 移除事件监听
        if (typeof EventBus !== 'undefined') {
            EventBus.off('toolbar:save', this.handleSave.bind(this));
            EventBus.off('toolbar:export', this.handleExport.bind(this));
            EventBus.off('toolbar:audio-recorded', this.handleAudioRecorded.bind(this));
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
        
        console.log('绘画板页面已销毁');
    }
}

// 导出供其他模块使用
window.DrawingBoardPage = DrawingBoardPage;
export { DrawingBoardPage };
