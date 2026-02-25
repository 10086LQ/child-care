/**
 * 画册导读页面 - 展示画册图片和视频
 */

class GalleryPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.name = 'gallery';
        this.images = [];
        this.videos = [];
        this.imageViewer = null;
        this.videoPlayers = new Map();
    }

    /**
     * 渲染画册导读页面
     */
    async render() {
        if (!this.container) {
            console.error('画册导读页面容器不存在');
            return;
        }

        // 显示加载状态
        this.container.innerHTML = `
            <div class="page gallery-page">
                <div class="loading-indicator">
                    <div class="spinner"></div>
                    <p>正在加载画册内容...</p>
                </div>
            </div>
        `;

        try {
            // 只加载视频列表
            this.videos = await resourceLoader.loadVideos();

            // 渲染完整页面
            this._renderContent();

            // 初始化懒加载
            this._initLazyLoad();

            console.log('画册导读页面已渲染');
        } catch (error) {
            console.error('加载画册内容失败:', error);
            this._renderError();
        }
    }

    /**
     * 渲染页面内容
     * @private
     */
    _renderContent() {
        this.container.innerHTML = `
            <div class="page gallery-page">
                <h1 class="page-title">📚 童心话语 - 童话里的安心岛</h1>
                
                <!-- 画册故事卡片 -->
                <section class="gallery-section">
                    <h2 class="section-title">🎨 画册故事</h2>
                    <div class="story-cards">
                        <div class="story-card" data-story="checkup">
                            <div class="story-card-cover">
                                <img src="画册图片/01.jpg" alt="检查不可怕" />
                                <div class="story-card-overlay">
                                    <h3 class="story-card-title">检查不可怕</h3>
                                    <p class="story-card-subtitle">点击翻开故事书 📖</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="story-card" data-story="treatment">
                            <div class="story-card-cover">
                                <img src="画册图片/11.jpg" alt="治疗小勇士" />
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
            </div>
        `;

        // 绑定事件
        this._bindEvents();
    }

    /**
     * 渲染图片网格
     * @private
     * @returns {string} HTML字符串
     */
    _renderImageGrid() {
        return this.images.map((image, index) => `
            <div class="gallery-item" data-index="${index}">
                <div class="gallery-item-wrapper">
                    <img 
                        class="gallery-image lazy-image" 
                        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3E%3C/svg%3E"
                        data-src="${image.path}" 
                        alt="画册图片 ${image.id}"
                        loading="lazy"
                    />
                    <div class="gallery-item-overlay">
                        <span class="gallery-item-number">${image.id}</span>
                    </div>
                    <div class="image-loading-placeholder">
                        <div class="spinner-small"></div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * 渲染视频网格
     * @private
     * @returns {string} HTML字符串
     */
    _renderVideoGrid() {
        return this.videos.map((video, index) => `
            <div class="video-item ${!video.hasVideo ? 'video-unavailable' : ''}" data-video-id="${video.id}" data-index="${index}" data-bvid="${video.bvid}">
                <div class="video-cover">
                    ${video.hasVideo ? `
                        <div class="video-thumbnail-bilibili">
                            ${video.coverUrl ? `
                                <img class="video-cover-image" 
                                     src="${video.coverUrl}" 
                                     alt="${video.name}"
                                     onerror="this.parentElement.innerHTML='<div class=\\'bilibili-cover-placeholder\\'><div class=\\'cover-icon\\'>📺</div><div class=\\'cover-title\\'>${video.name}</div><div class=\\'cover-badge\\'>B站视频</div></div>'">
                            ` : `
                                <div class="bilibili-cover-placeholder">
                                    <div class="cover-icon">📺</div>
                                    <div class="cover-title">${video.name}</div>
                                    <div class="cover-badge">B站视频</div>
                                </div>
                            `}
                        </div>
                    ` : `
                        <div class="video-thumbnail-placeholder">
                            <span class="placeholder-icon">📹</span>
                            <span class="placeholder-text">视频未上传</span>
                        </div>
                    `}
                    <div class="video-cover-overlay"></div>
                    ${video.hasVideo ? `
                        <div class="video-play-button">
                            <svg class="play-icon-svg" viewBox="0 0 24 24" fill="white">
                                <path d="M8 5v14l11-7z"/>
                            </svg>
                        </div>
                    ` : ''}
                    <div class="video-platform-badge">
                        <span class="bilibili-icon">📺</span>
                        <span class="platform-text">B站</span>
                    </div>
                </div>
                <div class="video-info">
                    <h3 class="video-title">${video.name}</h3>
                    <div class="video-meta">
                        <span class="video-author">童心陪诊</span>
                        ${!video.hasVideo ? '<span class="video-status">待上传</span>' : ''}
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * 初始化懒加载
     * @private
     */
    _initLazyLoad() {
        // B站视频使用占位封面，不需要额外加载
        console.log('B站视频已加载');
    }

    /**
     * 绑定事件
     * @private
     */
    _bindEvents() {
        // 故事卡片点击事件
        const storyCards = this.container.querySelectorAll('.story-card');
        storyCards.forEach(card => {
            card.addEventListener('click', () => {
                const story = card.dataset.story;
                this._openStoryBook(story);
            });
        });

        // 视频项点击事件
        const videoItems = this.container.querySelectorAll('.video-item');
        videoItems.forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this._openVideoPlayer(index);
            });
        });
    }

    /**
     * 打开故事书
     * @private
     * @param {string} storyType - 故事类型 ('checkup' 或 'treatment')
     */
    _openStoryBook(storyType) {
        // 根据故事类型准备图片数据
        let imageData = [];
        
        if (storyType === 'checkup') {
            // 检查不可怕: 01-10的图片 + 19.jpg作为结尾
            imageData = [
                { src: '画册图片/01.jpg', alt: '画册图片 01' },
                { src: '画册图片/02.jpg', alt: '画册图片 02' },
                { src: '画册图片/03.jpg', alt: '画册图片 03' },
                { src: '画册图片/04.jpg', alt: '画册图片 04' },
                { src: '画册图片/05.jpg', alt: '画册图片 05' },
                { src: '画册图片/06.jpg', alt: '画册图片 06' },
                { src: '画册图片/07.jpg', alt: '画册图片 07' },
                { src: '画册图片/08.jpg', alt: '画册图片 08' },
                { src: '画册图片/09.jpg', alt: '画册图片 09' },
                { src: '画册图片/10.jpg', alt: '画册图片 10' },
                { src: '画册图片/19.jpg', alt: '画册图片 19' }
            ];
        } else if (storyType === 'treatment') {
            // 治疗小勇士: 11-26的图片 + 19.jpg作为结尾
            imageData = [
                { src: '画册图片/11.jpg', alt: '画册图片 11' },
                { src: '画册图片/12.jpg', alt: '画册图片 12' },
                { src: '画册图片/13.jpg', alt: '画册图片 13' },
                { src: '画册图片/14.jpg', alt: '画册图片 14' },
                { src: '画册图片/15.jpg', alt: '画册图片 15' },
                { src: '画册图片/16.jpg', alt: '画册图片 16' },
                { src: '画册图片/17.jpg', alt: '画册图片 17' },
                { src: '画册图片/18.jpg', alt: '画册图片 18' },
                { src: '画册图片/20.jpg', alt: '画册图片 20' },
                { src: '画册图片/21.jpg', alt: '画册图片 21' },
                { src: '画册图片/22.jpg', alt: '画册图片 22' },
                { src: '画册图片/23.jpg', alt: '画册图片 23' },
                { src: '画册图片/24.jpg', alt: '画册图片 24' },
                { src: '画册图片/25.jpg', alt: '画册图片 25' },
                { src: '画册图片/26.jpg', alt: '画册图片 26' },
                { src: '画册图片/19.jpg', alt: '画册图片 19' }
            ];
        }
        
        // 创建并打开故事书查看器
        if (!window.ImageViewerComponent) {
            console.error('ImageViewerComponent未加载');
            return;
        }
        
        this.imageViewer = new ImageViewerComponent();
        this.imageViewer.open(imageData, 0);
    }

    /**
     * 打开视频播放器
     * @private
     * @param {number} index - 视频索引
     */
    _openVideoPlayer(index) {
        const video = this.videos[index];
        if (!video) return;

        // 检查视频是否可用
        if (!video.hasVideo) {
            // 显示提示信息
            if (window.showNotification) {
                window.showNotification('该视频暂未上传到B站', 'warning');
            } else {
                alert('该视频暂未上传到B站');
            }
            return;
        }

        // 动态导入B站播放器组件
        if (!window.BilibiliPlayerComponent) {
            console.error('BilibiliPlayerComponent未加载');
            return;
        }

        // 创建模态框
        const modal = document.createElement('div');
        modal.className = 'video-modal bilibili-modal';
        modal.innerHTML = `
            <div class="video-modal-overlay"></div>
            <div class="video-modal-content">
                <button class="video-modal-close">✕</button>
                <h3 class="video-modal-title">${video.name}</h3>
                <div class="video-player-container" id="video-player-${video.id}"></div>
            </div>
        `;

        document.body.appendChild(modal);

        // 创建B站视频播放器
        const playerContainer = modal.querySelector(`#video-player-${video.id}`);
        const player = new BilibiliPlayerComponent(playerContainer);
        player.loadVideo(video.bvid, video.name);

        this.videoPlayers.set(video.id, player);

        // 绑定关闭事件
        const closeBtn = modal.querySelector('.video-modal-close');
        const overlay = modal.querySelector('.video-modal-overlay');

        const closeModal = () => {
            player.destroy();
            this.videoPlayers.delete(video.id);
            modal.remove();
        };

        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', closeModal);

        // ESC键关闭
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', handleEsc);
            }
        };
        document.addEventListener('keydown', handleEsc);
    }

    /**
     * 渲染错误状态
     * @private
     */
    _renderError() {
        this.container.innerHTML = `
            <div class="page gallery-page">
                <div class="error-container">
                    <div class="error-icon">😢</div>
                    <h2>哎呀,加载失败了!</h2>
                    <p>画册内容加载遇到了问题,要不要再试一次?</p>
                    <button class="btn btn-primary" id="retry-btn">
                        🔄 重新加载
                    </button>
                </div>
            </div>
        `;

        // 绑定重试按钮
        const retryBtn = this.container.querySelector('#retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.render();
            });
        }
    }

    /**
     * 销毁页面
     */
    destroy() {
        // 清理图片查看器
        if (this.imageViewer) {
            this.imageViewer.close();
            this.imageViewer = null;
        }

        // 清理视频播放器
        this.videoPlayers.forEach(player => {
            player.destroy();
        });
        this.videoPlayers.clear();

        // 清理懒加载observers
        resourceLoader.cleanup();

        console.log('画册导读页面已销毁');
    }
}

// 导出供其他模块使用
window.GalleryPage = GalleryPage;
export { GalleryPage };
