/**
 * 情绪疗愈页面 - 合并画册导读和绘画板功能
 */

class EmotionHealingPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.name = 'emotion-healing';
        
        // 画册相关
        this.videos = [];
        this.imageViewer = null;
        this.videoPlayers = new Map();
        
        // 绘画板相关
        this.drawingService = null;
        this.canvasComponent = null;
        this.toolbarComponent = null;
        this.artworkId = params.artworkId || null;
        
        // 当前激活的标签页 - 优先使用params.tab
        this.activeTab = params.tab || 'gallery';
        console.log('情绪疗愈页面初始化, 激活标签:', this.activeTab);
    }

    /**
     * 渲染情绪疗愈页面
     */
    async render() {
        if (!this.container) {
            console.error('情绪疗愈页面容器不存在');
            return;
        }

        // 显示加载状态
        this.container.innerHTML = `
            <div class="page emotion-healing-page">
                <div class="loading-indicator">
                    <div class="spinner"></div>
                    <p>正在加载内容...</p>
                </div>
            </div>
        `;

        try {
            // 加载视频列表
            this.videos = await resourceLoader.loadVideos();

            // 渲染完整页面
            this._renderContent();

            // 初始化当前标签页的内容
            if (this.activeTab === 'drawing') {
                await this.initDrawingComponents();
            } else {
                this._initGalleryLazyLoad();
            }

            console.log('情绪疗愈页面已渲染');
        } catch (error) {
            console.error('加载内容失败:', error);
            this._renderError();
        }
    }

    /**
     * 渲染页面内容
     * @private
     */
    _renderContent() {
        this.container.innerHTML = `
            <div class="page emotion-healing-page">
                <h1 class="page-title">💝 情绪疗愈</h1>
                <p class="page-subtitle">通过故事和创作,舒缓情绪,建立积极心态</p>
                
                <!-- 标签页切换 -->
                <div class="tabs-container">
                    <button class="tab-button ${this.activeTab === 'gallery' ? 'active' : ''}" data-tab="gallery">
                        📚 画册导读
                    </button>
                    <button class="tab-button ${this.activeTab === 'drawing' ? 'active' : ''}" data-tab="drawing">
                        🎨 创意绘画
                    </button>
                </div>
                
                <!-- 标签页内容 -->
                <div class="tabs-content">
                    <!-- 画册导读内容 -->
                    <div class="tab-panel ${this.activeTab === 'gallery' ? 'active' : ''}" data-panel="gallery">
                        ${this._renderGalleryContent()}
                    </div>
                    
                    <!-- 绘画板内容 -->
                    <div class="tab-panel ${this.activeTab === 'drawing' ? 'active' : ''}" data-panel="drawing">
                        ${this._renderDrawingContent()}
                    </div>
                </div>
            </div>
        `;

        // 绑定事件
        this._bindEvents();
    }

    /**
     * 渲染画册导读内容
     * @private
     */
    _renderGalleryContent() {
        return `
            <!-- 画册故事卡片 -->
            <section class="gallery-section">
                <h2 class="section-title">🎨 画册故事</h2>
                <div class="story-cards">
                    <div class="story-card" data-story="checkup">
                        <div class="story-card-cover">
                            <img src="画册图片/03.jpg" alt="检查不可怕" />
                            <div class="story-card-overlay">
                                <h3 class="story-card-title">检查不可怕</h3>
                                <p class="story-card-subtitle">点击翻开故事书 📖</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="story-card" data-story="treatment">
                        <div class="story-card-cover">
                            <img src="画册图片/13.jpg" alt="治疗小勇士" />
                            <div class="story-card-overlay">
                                <h3 class="story-card-title">治疗小勇士</h3>
                                <p class="story-card-subtitle">点击翻开故事书 📖</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- 医疗场景视频 -->
            <section class="video-section">
                <h2 class="section-title">🎬 医疗场景视频</h2>
                <div class="video-grid" id="video-grid">
                    ${this._renderVideoGrid()}
                </div>
            </section>
        `;
    }

    /**
     * 渲染绘画板内容
     * @private
     */
    _renderDrawingContent() {
        return `
            <div class="drawing-board-section">
                <div class="drawing-header">
                    <h2 class="section-title">发挥你的创意,画出心中的故事!</h2>
                </div>

                <!-- 工具栏容器 -->
                <div id="toolbar-container" class="toolbar-container"></div>

                <!-- 画布容器 -->
                <div id="canvas-wrapper" class="canvas-wrapper">
                    <div id="canvas-container" class="canvas-container"></div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染视频网格
     * @private
     */
    _renderVideoGrid() {
        if (!this.videos || this.videos.length === 0) {
            return '<p class="empty-message">暂无视频内容</p>';
        }

        return this.videos.map(video => `
            <div class="video-card" data-video-id="${video.id}">
                <div class="video-thumbnail">
                    <img src="${video.thumbnail}" alt="${video.title}" loading="lazy" />
                    <div class="play-button">▶</div>
                </div>
                <div class="video-info">
                    <h3 class="video-title">${video.title}</h3>
                    <p class="video-description">${video.description || ''}</p>
                </div>
            </div>
        `).join('');
    }

    /**
     * 渲染错误信息
     * @private
     */
    _renderError() {
        this.container.innerHTML = `
            <div class="page emotion-healing-page">
                <div class="error-message">
                    <p>😔 内容加载失败,请刷新页面重试</p>
                </div>
            </div>
        `;
    }

    /**
     * 绑定事件
     * @private
     */
    _bindEvents() {
        // 标签页切换事件
        const tabButtons = this.container.querySelectorAll('.tab-button');
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tab = button.getAttribute('data-tab');
                this.switchTab(tab);
            });
        });

        // 画册故事卡片点击事件
        const storyCards = this.container.querySelectorAll('.story-card');
        storyCards.forEach(card => {
            card.addEventListener('click', () => {
                const story = card.getAttribute('data-story');
                this._openStoryGuide(story);
            });
        });

        // 视频卡片点击事件
        const videoCards = this.container.querySelectorAll('.video-card');
        videoCards.forEach(card => {
            card.addEventListener('click', () => {
                const videoId = card.getAttribute('data-video-id');
                this._playVideo(videoId);
            });
        });
    }

    /**
     * 切换标签页
     */
    async switchTab(tab) {
        if (this.activeTab === tab) return;

        this.activeTab = tab;

        // 更新标签按钮状态
        const tabButtons = this.container.querySelectorAll('.tab-button');
        tabButtons.forEach(button => {
            if (button.getAttribute('data-tab') === tab) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });

        // 更新标签面板状态
        const tabPanels = this.container.querySelectorAll('.tab-panel');
        tabPanels.forEach(panel => {
            if (panel.getAttribute('data-panel') === tab) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        });

        // 初始化绘画板组件(如果切换到绘画标签)
        if (tab === 'drawing' && !this.drawingService) {
            await this.initDrawingComponents();
        }
    }

    /**
     * 初始化绘画板组件
     */
    async initDrawingComponents() {
        const canvasContainer = document.getElementById('canvas-container');
        const toolbarContainer = document.getElementById('toolbar-container');
        
        if (!canvasContainer || !toolbarContainer) {
            console.error('找不到画布或工具栏容器');
            return;
        }

        // 创建绘画服务
        this.drawingService = new DrawingService(null);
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

        // 监听保存和导出事件
        if (typeof EventBus !== 'undefined') {
            EventBus.on('toolbar:save', this.handleSave.bind(this));
            EventBus.on('toolbar:export', this.handleExport.bind(this));
        }

        // 如果是编辑模式,加载作品
        if (this.artworkId) {
            await this.loadArtwork(this.artworkId);
        }
    }

    /**
     * 加载作品
     */
    async loadArtwork(artworkId) {
        try {
            const artwork = await storageService.getArtwork(artworkId);
            if (artwork && this.drawingService) {
                await this.drawingService.loadFromData(artwork.data);
                Notification.show('作品已加载', 'success');
            }
        } catch (error) {
            console.error('加载作品失败:', error);
            Notification.show('加载作品失败', 'error');
        }
    }

    /**
     * 处理保存
     */
    async handleSave() {
        try {
            // 检查存储空间
            if (!storageService.hasEnoughSpace(1024 * 1024)) {
                alert('存储空间不够了! 请清理浏览器缓存或删除一些数据。');
                return;
            }
            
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
            console.log('工具栏组件存在:', !!this.toolbarComponent);
            
            if (this.toolbarComponent) {
                // 直接访问 currentAudioData 属性
                audioData = this.toolbarComponent.currentAudioData;
                console.log('从工具栏获取到的录音数据:', audioData);
                console.log('录音数据类型:', typeof audioData);
                
                if (audioData) {
                    if (typeof audioData === 'string') {
                        console.log('录音数据长度:', audioData.length);
                    } else if (typeof audioData === 'object') {
                        console.log('录音数据对象:', audioData);
                    }
                }
            } else {
                console.log('工具栏组件未初始化');
            }
            
            // 创建作品对象
            const artwork = {
                id: this.artworkId || this.generateId(),
                title: '我的作品',
                imageData: imageData,
                audioData: audioData,
                timestamp: this.artworkId ? undefined : Date.now(),
                lastModified: Date.now()
            };
            
            console.log('准备保存的作品对象:', {
                id: artwork.id,
                title: artwork.title,
                hasAudio: !!artwork.audioData,
                audioDataType: typeof artwork.audioData,
                audioData: artwork.audioData
            });
            
            // 保存到localStorage
            const success = await storageService.saveArtwork(artwork);
            
            if (success) {
                this.showToast('作品保存成功! 🎉');
                this.artworkId = artwork.id; // 更新作品ID
            } else {
                this.showToast('作品保存失败,请重试 😢');
            }
        } catch (error) {
            console.error('保存作品失败:', error);
            this.showToast('保存时出错了 😢');
        }
    }

    /**
     * 处理导出
     */
    handleExport() {
        try {
            if (!this.drawingService) {
                this.showToast('绘画服务未初始化 😢');
                return;
            }
            
            const imageData = this.drawingService.exportAsImage();
            
            if (!imageData) {
                this.showToast('导出画布数据失败 😢');
                return;
            }
            
            // 创建下载链接
            const link = document.createElement('a');
            link.download = `artwork-${Date.now()}.png`;
            link.href = imageData;
            link.click();
            
            this.showToast('作品已导出! 📥');
        } catch (error) {
            console.error('导出作品失败:', error);
            this.showToast('导出时出错了 😢');
        }
    }

    /**
     * 生成唯一ID
     */
    generateId() {
        return 'artwork_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 显示提示消息
     */
    showToast(message) {
        if (typeof Notification !== 'undefined' && Notification.show) {
            Notification.show(message, 'info');
        } else {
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
    }

    /**
     * 初始化画册懒加载
     * @private
     */
    _initGalleryLazyLoad() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        observer.unobserve(img);
                    }
                });
            });

            const lazyImages = this.container.querySelectorAll('img[loading="lazy"]');
            lazyImages.forEach(img => imageObserver.observe(img));
        }
    }

    /**
     * 打开故事导读对话框
     * @private
     */
    _openStoryGuide(storyType) {
        const storyGuideDialog = new StoryGuideDialog(storyType);
        storyGuideDialog.show();
    }

    /**
     * 播放视频
     * @private
     */
    _playVideo(videoId) {
        const video = this.videos.find(v => v.id === videoId);
        if (!video) {
            console.error('视频不存在:', videoId);
            return;
        }

        // 创建视频播放器
        const videoPlayer = new VideoPlayer(video);
        videoPlayer.show();
        this.videoPlayers.set(videoId, videoPlayer);
    }

    /**
     * 销毁页面
     */
    destroy() {
        // 移除事件监听
        if (typeof EventBus !== 'undefined') {
            EventBus.off('toolbar:save', this.handleSave.bind(this));
            EventBus.off('toolbar:export', this.handleExport.bind(this));
        }

        // 销毁视频播放器
        this.videoPlayers.forEach(player => {
            if (player && typeof player.destroy === 'function') {
                player.destroy();
            }
        });
        this.videoPlayers.clear();

        // 销毁图片查看器
        if (this.imageViewer && typeof this.imageViewer.destroy === 'function') {
            this.imageViewer.destroy();
        }

        // 销毁绘画板组件
        if (this.toolbarComponent && typeof this.toolbarComponent.destroy === 'function') {
            this.toolbarComponent.destroy();
        }
        if (this.canvasComponent && typeof this.canvasComponent.destroy === 'function') {
            this.canvasComponent.destroy();
        }
        if (this.drawingService) {
            this.drawingService = null;
            window.drawingService = null;
        }

        // 清理资源
        if (typeof resourceLoader !== 'undefined') {
            resourceLoader.cleanup();
        }

        console.log('情绪疗愈页面已销毁');
    }
}

// 导出供其他模块使用
window.EmotionHealingPage = EmotionHealingPage;
