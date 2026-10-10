/**
 * 画册导读页面 - 展示画册图片和视频（带解锁功能）
 */

class GalleryPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.name = 'gallery';
        this.videos = [];
        this.userFlowers = 0;
        this.freeVideoUnlocks = 0;
        this.videoPlayers = new Map();
    }

    /**
     * 获取完整的资源URL（处理相对路径）
     */
    _getResourceUrl(url) {
        if (!url) return '';
        // 如果已经是完整URL（http/https开头），直接返回
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        // 如果已经是绝对路径（/开头），直接返回
        if (url.startsWith('/')) {
            return url;
        }
        // 否则添加前导斜杠
        return '/' + url;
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
            // 加载视频列表（含解锁状态）
            await this._loadVideos();

            // 渲染完整页面
            this._renderContent();

            console.log('画册导读页面已渲染');
        } catch (error) {
            console.error('加载画册内容失败:', error);
            this._renderError();
        }
    }

    /**
     * 加载视频列表
     */
    async _loadVideos() {
        try {
            const response = await window.authService.getVideos();
            if (response.data) {
                this.videos = response.data.videos || [];
                this.userFlowers = response.data.user_flowers || 0;
                this.freeVideoUnlocks = response.data.free_video_unlocks || 0;
            }
        } catch (error) {
            console.error('加载视频失败:', error);
            // 使用默认数据
            this.videos = this._getDefaultVideos();
        }
    }

    /**
     * 获取默认视频数据（兜底）
     */
    _getDefaultVideos() {
        return [
            { id: 1, title: '采血宣教', bvid: 'BV1oD4y1s7RN', cover_url: '', is_unlocked: true, unlock_price: 1 },
            { id: 2, title: '彩超宣教', bvid: 'BV1ce41137XN', cover_url: '', is_unlocked: true, unlock_price: 1 },
            { id: 3, title: 'CT宣教', bvid: 'BV1cV4y1P7Vw', cover_url: '', is_unlocked: true, unlock_price: 1 },
            { id: 4, title: '核磁宣教', bvid: 'BV1hW4y1A7Rd', cover_url: '', is_unlocked: true, unlock_price: 1 },
        ];
    }

    /**
     * 渲染页面内容
     */
    _renderContent() {
        this.container.innerHTML = `
            <div class="page gallery-page">
                <h1 class="page-title">📚 童心话语 - 童话里的安心岛</h1>

                <!-- 用户小红花显示 -->
                <div class="user-flowers-banner">
                    <span class="flowers-icon"></span>
                    <span class="flowers-label">我的勋章：</span>
                    <span class="flowers-count">${this.userFlowers}</span>
                </div>

                <!-- 画册故事卡片 -->
                <section class="gallery-section">
                    <h2 class="section-title">🎨 画册故事</h2>
                    <p class="section-hint">点击画册，用勋章解锁精彩故事</p>
                    <div class="story-cards">
                        <div class="story-card" data-gallery-id="1">
                            <div class="story-card-cover">
                                <img src="/picture/01.webp" alt="检查不可怕" onerror="this.src='/assets/cloud.webp'" />
                                <div class="story-card-overlay">
                                    <h3 class="story-card-title">检查不可怕</h3>
                                    <p class="story-card-subtitle">点击翻开故事书 📖</p>
                                </div>
                            </div>
                        </div>

                        <div class="story-card" data-gallery-id="2">
                            <div class="story-card-cover">
                                <img src="/picture/11.webp" alt="治疗小勇士" onerror="this.src='/assets/cloud.webp'" />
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
                    <p class="section-hint">用勋章解锁视频，学习医疗知识</p>
                    <div class="video-grid" id="video-grid">
                        ${this._renderVideoGrid()}
                    </div>
                </section>

                <!-- 底部版权 -->
                <footer class="page-footer">
                    <p class="copyright">© 2026 童心画语 - 华北理工大学</p>
                    <div class="icp-info">
                        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">晋ICP备2026002531号</a>
                        <a href="http://www.beian.gov.cn/portal/recordQuery?token=14020202003010" target="_blank" rel="noopener noreferrer" class="police-record">
                            <img class="police-icon" src="/picture/beian-gongan.svg" alt="公安备案图标">
                            晋公网安备14020202003010号
                        </a>
                    </div>
                </footer>
            </div>

            <style>
                .user-flowers-banner {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 12px 20px;
                    background: linear-gradient(135deg, #FFE4EC, #FFF0F5);
                    border-radius: 20px;
                    margin-bottom: 20px;
                    width: fit-content;
                    margin-left: auto;
                    margin-right: auto;
                }
                .flowers-icon { font-size: 1.5rem; }
                .flowers-label { color: #666; }
                .flowers-count {
                    font-size: 1.3rem;
                    font-weight: bold;
                    color: #E91E63;
                }
                .section-hint {
                    text-align: center;
                    color: #888;
                    margin-bottom: 16px;
                    font-size: 0.9rem;
                }
                /* 视频解锁遮罩 */
                .video-locked-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px 8px 0 0;
                }
                .lock-icon {
                    font-size: 2.5rem;
                    margin-bottom: 8px;
                }
                .unlock-price {
                    color: white;
                    font-size: 1.2rem;
                    margin-bottom: 12px;
                }
                .unlock-btn {
                    padding: 8px 20px;
                    background: linear-gradient(135deg, #FF69B4, #E91E63);
                    color: white;
                    border: none;
                    border-radius: 20px;
                    cursor: pointer;
                    font-size: 0.9rem;
                    transition: transform 0.2s;
                }
                .unlock-btn:hover:not(:disabled) {
                    transform: scale(1.05);
                }
                .unlock-btn:disabled {
                    background: #ccc;
                    cursor: not-allowed;
                }
                .unlock-btn.insufficient {
                    background: #999;
                }
            </style>
        `;

        // 绑定事件
        this._bindEvents();
    }

    /**
     * 渲染视频网格
     */
    _renderVideoGrid() {
        return this.videos.map((video, index) => `
            <div class="video-item" data-video-id="${video.id}" data-index="${index}">
                <div class="video-cover">
                    <div class="video-thumbnail-bilibili">
                        ${video.cover_image_url ? `
                            <img class="video-cover-image"
                                 src="${this._getResourceUrl(video.cover_image_url)}"
                                 alt="${video.title}"
                                 onerror="this.parentElement.innerHTML='<div class=\\'bilibili-cover-placeholder\\'><div class=\\'cover-icon\\'>📺</div><div class=\\'cover-title\\'>${video.title}</div></div>'">
                        ` : `
                            <div class="bilibili-cover-placeholder">
                                <div class="cover-icon">📺</div>
                                <div class="cover-title">${video.title}</div>
                            </div>
                        `}
                    </div>
                    ${!video.is_unlocked ? `
                        <div class="video-locked-overlay">
                            <span class="lock-icon">🔒</span>
                            <span class="unlock-price"><span class="medal-icon"></span> ${video.unlock_price} 个勋章</span>
                            <button class="unlock-btn ${this.userFlowers < video.unlock_price ? 'insufficient' : ''}"
                                    data-video-id="${video.id}"
                                    ${this.userFlowers < video.unlock_price ? 'disabled' : ''}>
                                ${this.userFlowers < video.unlock_price ? '勋章不足' : '解锁观看'}
                            </button>
                        </div>
                    ` : `
                        <div class="video-cover-overlay"></div>
                        <div class="video-play-button">
                            <svg class="play-icon-svg" viewBox="0 0 24 24" fill="white">
                                <path d="M8 5v14l11-7z"/>
                            </svg>
                        </div>
                    `}
                    <div class="video-platform-badge">
                        <span class="bilibili-icon">📺</span>
                        <span class="platform-text">B站</span>
                    </div>
                </div>
                <div class="video-info">
                    <h3 class="video-title">${video.title}</h3>
                    <div class="video-meta">
                        <span class="video-author">童心陪诊</span>
                        ${video.is_unlocked ? '' : '<span class="video-locked-badge">🔒 未解锁</span>'}
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * 绑定事件
     */
    _bindEvents() {
        // 画册卡片点击事件 - 跳转到详情页
        const storyCards = this.container.querySelectorAll('.story-card');
        storyCards.forEach(card => {
            card.addEventListener('click', () => {
                const galleryId = card.dataset.galleryId;
                // 跳转到画册详情页
                if (typeof router !== 'undefined') {
                    router.navigate(`/gallery/${galleryId}`);
                }
            });
        });

        // 视频解锁按钮点击事件
        const unlockBtns = this.container.querySelectorAll('.unlock-btn');
        unlockBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const videoId = btn.dataset.videoId;
                await this._unlockVideo(parseInt(videoId));
            });
        });

        // 已解锁视频点击事件
        const videoItems = this.container.querySelectorAll('.video-item');
        videoItems.forEach(item => {
            item.addEventListener('click', async () => {
                const index = parseInt(item.dataset.index);
                const video = this.videos[index];
                if (video && video.is_unlocked) {
                    this._openVideoPlayer(video);
                }
            });
        });
    }

    /**
     * 解锁视频
     */
    async _unlockVideo(videoId) {
        const video = this.videos.find(v => v.id === videoId);
        if (!video) return;

        // 检查是否有免费解锁次数
        const hasFreeUnlocks = this.freeVideoUnlocks > 0;
        const canUseFlowers = this.userFlowers >= video.unlock_price;

        // 如果两种方式都不行，提示勋章不足
        if (!hasFreeUnlocks && !canUseFlowers) {
            alert(`勋章不足！\n需要 ${video.unlock_price} 个勋章，当前只有 ${this.userFlowers} 个`);
            return;
        }

        let unlockType = 'flowers';

        // 如果有免费解锁次数，显示选择弹窗
        if (hasFreeUnlocks) {
            unlockType = await this._showUnlockChoiceDialog(video);
            if (!unlockType) return; // 用户取消
        } else {
            // 只能用勋章，显示确认弹窗
            const confirmed = confirm(`确定要花费 ${video.unlock_price} 个勋章解锁「${video.title}」吗？\n当前勋章：${this.userFlowers} 个`);
            if (!confirmed) return;
        }

        try {
            const response = await window.authService.unlockVideo(videoId, unlockType);

            // 更新状态
            video.is_unlocked = true;

            if (unlockType === 'flowers') {
                this.userFlowers = response.data.remaining_flowers;
                // 更新导航栏勋章
                if (window.updateNavigationFlowers) {
                    window.updateNavigationFlowers(-video.unlock_price);
                }
            } else {
                this.freeVideoUnlocks = response.data.remaining_free_unlocks;
            }

            // 提示成功
            const message = unlockType === 'free'
                ? `解锁成功！已使用免费解锁次数`
                : `解锁成功！花费了 ${video.unlock_price} 个勋章`;
            alert(message);

            // 重新渲染视频列表
            const videoGrid = this.container.querySelector('#video-grid');
            if (videoGrid) {
                videoGrid.innerHTML = this._renderVideoGrid();
                this._bindEvents();
            }
        } catch (error) {
            console.error('解锁视频失败:', error);
            alert(error.message || '解锁失败，请稍后重试');
        }
    }

    /**
     * 显示解锁方式选择弹窗
     * @returns {Promise<string|null>} 'flowers' | 'free' | null(取消)
     */
    _showUnlockChoiceDialog(video) {
        return new Promise((resolve) => {
            // 创建弹窗
            const modal = document.createElement('div');
            modal.className = 'unlock-choice-modal';
            modal.innerHTML = `
                <div class="unlock-choice-overlay"></div>
                <div class="unlock-choice-content">
                    <h3>🎬 解锁「${video.title}」</h3>
                    <p class="unlock-choice-subtitle">请选择解锁方式</p>

                    <div class="unlock-options">
                        <button class="unlock-option-btn free-option" data-type="free">
                            <div class="option-icon">🎁</div>
                            <div class="option-title">免费解锁</div>
                            <div class="option-desc">使用免费解锁次数</div>
                            <div class="option-count">剩余 ${this.freeVideoUnlocks} 次</div>
                        </button>

                        <button class="unlock-option-btn flowers-option ${this.userFlowers < video.unlock_price ? 'disabled' : ''}" data-type="flowers" ${this.userFlowers < video.unlock_price ? 'disabled' : ''}>
                            <div class="option-icon"><span class="medal-icon medal-icon-dialog"></span></div>
                            <div class="option-title">勋章解锁</div>
                            <div class="option-desc">花费 ${video.unlock_price} 个勋章</div>
                            <div class="option-count">当前 ${this.userFlowers} 个</div>
                        </button>
                    </div>

                    <button class="unlock-cancel-btn">取消</button>
                </div>
                <style>
                    .unlock-choice-modal {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        z-index: 10000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    .unlock-choice-overlay {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(0, 0, 0, 0.5);
                    }
                    .unlock-choice-content {
                        position: relative;
                        background: white;
                        border-radius: 20px;
                        padding: 30px;
                        max-width: 400px;
                        width: 90%;
                        text-align: center;
                        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
                    }
                    .unlock-choice-content h3 {
                        margin: 0 0 8px 0;
                        font-size: 20px;
                        color: #2C3E50;
                    }
                    .unlock-choice-subtitle {
                        margin: 0 0 24px 0;
                        color: #909399;
                        font-size: 14px;
                    }
                    .unlock-options {
                        display: flex;
                        flex-direction: column;
                        gap: 12px;
                        margin-bottom: 20px;
                    }
                    .unlock-option-btn {
                        display: flex;
                        align-items: center;
                        gap: 16px;
                        padding: 16px 20px;
                        border: 2px solid #E0E0E0;
                        border-radius: 12px;
                        background: white;
                        cursor: pointer;
                        transition: all 0.2s;
                        text-align: left;
                    }
                    .unlock-option-btn:hover:not(.disabled) {
                        border-color: #3498DB;
                        background: #F8FBFE;
                    }
                    .unlock-option-btn.disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }
                    .option-icon {
                        font-size: 32px;
                        width: 50px;
                        height: 50px;
                        background: #F5F7FA;
                        border-radius: 12px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    .free-option .option-icon {
                        background: linear-gradient(135deg, #9B59B6 0%, #E91E63 100%);
                    }
                    .flowers-option .option-icon {
                        background: linear-gradient(135deg, #FF69B4 0%, #FF1493 100%);
                    }
                    .medal-icon-dialog {
                        display: inline-block;
                        width: 32px;
                        height: 32px;
                        background-size: contain;
                        background-repeat: no-repeat;
                        background-position: center;
                    }
                    .option-title {
                        font-size: 16px;
                        font-weight: 600;
                        color: #2C3E50;
                        margin-bottom: 4px;
                    }
                    .option-desc {
                        font-size: 13px;
                        color: #606266;
                    }
                    .option-count {
                        font-size: 12px;
                        color: #909399;
                        margin-top: 2px;
                    }
                    .unlock-cancel-btn {
                        width: 100%;
                        padding: 12px;
                        border: 1px solid #DCDFE6;
                        border-radius: 8px;
                        background: white;
                        color: #606266;
                        font-size: 14px;
                        cursor: pointer;
                        transition: all 0.2s;
                    }
                    .unlock-cancel-btn:hover {
                        background: #F5F7FA;
                    }
                </style>
            `;

            document.body.appendChild(modal);

            // 绑定事件
            const closeModal = (result) => {
                modal.remove();
                resolve(result);
            };

            modal.querySelector('.unlock-choice-overlay').addEventListener('click', () => closeModal(null));
            modal.querySelector('.unlock-cancel-btn').addEventListener('click', () => closeModal(null));

            modal.querySelectorAll('.unlock-option-btn:not(.disabled)').forEach(btn => {
                btn.addEventListener('click', () => {
                    const type = btn.dataset.type;
                    closeModal(type);
                });
            });
        });
    }

    /**
     * 打开视频播放器
     */
    _openVideoPlayer(video) {
        if (!video.video_url) {
            alert('视频链接不可用');
            return;
        }

        // 提取B站BV号
        const bvid = this._extractBvid(video.video_url);
        if (!bvid) {
            alert('视频链接格式错误');
            return;
        }

        // 动态导入B站播放器组件
        if (!window.BilibiliPlayerComponent) {
            console.error('BilibiliPlayerComponent未加载');
            alert('播放器加载失败');
            return;
        }

        // 创建模态框
        const modal = document.createElement('div');
        modal.className = 'video-modal bilibili-modal';
        modal.innerHTML = `
            <div class="video-modal-overlay"></div>
            <div class="video-modal-content">
                <button class="video-modal-close">✕</button>
                <h3 class="video-modal-title">${video.title}</h3>
                <div class="video-player-container" id="video-player-${video.id}"></div>
            </div>
        `;

        document.body.appendChild(modal);

        // 创建B站视频播放器
        const playerContainer = modal.querySelector(`#video-player-${video.id}`);
        const player = new BilibiliPlayerComponent(playerContainer);
        player.loadVideo(bvid, video.title);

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
     * 从URL提取B站BV号
     */
    _extractBvid(url) {
        if (!url) return null;
        // 匹配 BV号
        const match = url.match(/BV[\w]+/);
        return match ? match[0] : null;
    }

    /**
     * 渲染错误状态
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
        // 清理视频播放器
        this.videoPlayers.forEach(player => {
            player.destroy();
        });
        this.videoPlayers.clear();

        console.log('画册导读页面已销毁');
    }
}

// ========================================
// 画册详情页 - 展示画册图片（带解锁功能）
// ========================================
class GalleryDetailPage {
    constructor(container, params = {}) {
        this.container = container;
        this.galleryId = params.id;
        this.gallery = null;
        this.images = [];
        this.userFlowers = 0;
        this.imageViewer = null;
    }

    /**
     * 获取完整的资源URL（处理相对路径）
     */
    _getResourceUrl(url) {
        if (!url) return '';
        // 如果已经是完整URL（http/https开头），直接返回
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        // 如果已经是绝对路径（/开头），直接返回
        if (url.startsWith('/')) {
            return url;
        }
        // 否则添加前导斜杠
        return '/' + url;
    }

    /**
     * 渲染画册详情页
     */
    async render() {
        if (!this.container) {
            console.error('画册详情页容器不存在');
            return;
        }

        // 检查登录状态
        if (!window.authService?.isAuthenticated()) {
            this.container.innerHTML = `
                <div class="page gallery-detail-page">
                    <div class="error-container">
                        <div class="error-icon">🔐</div>
                        <h2>请先登录</h2>
                        <p>您需要登录后才能查看画册内容</p>
                        <button class="btn btn-primary" onclick="router.navigate('/login')">
                            去登录
                        </button>
                    </div>
                </div>
            `;
            return;
        }

        // 显示加载状态
        this.container.innerHTML = `
            <div class="page gallery-detail-page">
                <div class="loading-indicator">
                    <div class="spinner"></div>
                    <p>正在加载画册...</p>
                </div>
            </div>
        `;

        try {
            // 加载画册详情
            await this._loadGalleryDetail();

            // 渲染页面
            this._renderContent();

            console.log('画册详情页已渲染');
        } catch (error) {
            console.error('加载画册详情失败:', error);
            // 显示具体错误信息
            const errorMsg = error.message || '画册内容加载遇到了问题';
            this._renderError(errorMsg);
        }
    }

    /**
     * 加载画册详情
     */
    async _loadGalleryDetail() {
        try {
            const response = await window.authService.getGalleryDetail(this.galleryId);
            if (response && response.data) {
                this.gallery = response.data.gallery;
                this.images = response.data.images || [];
                this.userFlowers = response.data.user_flowers || 0;

                // 如果没有图片数据，抛出错误
                if (!this.gallery) {
                    throw new Error('画册不存在或已被删除');
                }
            } else {
                throw new Error(response?.error || '加载画册详情失败');
            }
        } catch (error) {
            console.error('加载画册详情失败:', error);
            // 重新抛出错误，让render方法处理
            throw error;
        }
    }

    /**
     * 渲染页面内容
     */
    _renderContent() {
        this.container.innerHTML = `
            <div class="page gallery-detail-page">
                <div class="gallery-detail-header">
                    <button class="back-btn" id="galleryBackBtn">← 返回</button>
                    <h1 class="gallery-title">${this.gallery?.title || '画册详情'}</h1>
                    <div class="user-flowers">
                        <span class="flowers-icon"></span>
                        <span class="flowers-count">${this.userFlowers}</span>
                    </div>
                </div>

                <p class="gallery-description">${this.gallery?.description || '用勋章解锁精彩故事'}</p>

                <div class="image-grid" id="imageGrid">
                    ${this._renderImageGrid()}
                </div>
            </div>

            <style>
                .gallery-detail-page {
                    padding: 20px;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                .gallery-detail-header {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 16px;
                }
                .back-btn {
                    padding: 8px 16px;
                    background: #f0f0f0;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1rem;
                    transition: background 0.2s;
                }
                .back-btn:hover {
                    background: #e0e0e0;
                }
                .gallery-title {
                    flex: 1;
                    font-size: 1.5rem;
                    color: #333;
                    margin: 0;
                }
                .user-flowers {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    padding: 8px 16px;
                    background: linear-gradient(135deg, #FFE4EC, #FFF0F5);
                    border-radius: 20px;
                }
                .flowers-icon { font-size: 1.2rem; }
                .flowers-count {
                    font-size: 1.1rem;
                    font-weight: bold;
                    color: #E91E63;
                }
                .gallery-description {
                    text-align: center;
                    color: #666;
                    margin-bottom: 24px;
                }
                .image-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 16px;
                }
                .image-card {
                    position: relative;
                    aspect-ratio: 4/3;
                    border-radius: 12px;
                    overflow: hidden;
                    cursor: pointer;
                    background: #f5f5f5;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .image-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
                }
                .image-card img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .image-card.locked img {
                    filter: blur(10px);
                }
                .image-card.unlocked {
                    border: 2px solid #4CAF50;
                }
                .image-locked-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.6);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }
                .image-lock-icon {
                    font-size: 2rem;
                    margin-bottom: 8px;
                }
                .image-page-number {
                    color: white;
                    font-size: 0.9rem;
                    margin-bottom: 8px;
                }
                .image-unlock-price {
                    color: #FFD700;
                    font-size: 1rem;
                    margin-bottom: 12px;
                }
                .image-unlock-btn {
                    padding: 8px 16px;
                    background: linear-gradient(135deg, #FF69B4, #E91E63);
                    color: white;
                    border: none;
                    border-radius: 20px;
                    cursor: pointer;
                    font-size: 0.85rem;
                    transition: transform 0.2s;
                }
                .image-unlock-btn:hover:not(:disabled) {
                    transform: scale(1.05);
                }
                .image-unlock-btn:disabled {
                    background: #999;
                    cursor: not-allowed;
                }
                .image-unlocked-badge {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    background: #4CAF50;
                    color: white;
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                }
            </style>
        `;

        // 绑定事件
        this._bindEvents();
    }

    /**
     * 渲染图片网格
     */
    _renderImageGrid() {
        return this.images.map((image, index) => `
            <div class="image-card ${image.is_unlocked ? 'unlocked' : 'locked'}"
                 data-image-id="${image.id}"
                 data-index="${index}">
                <img src="${this._getResourceUrl(image.image_url)}" alt="${image.title || '第' + image.image_order + '页'}" />

                ${image.is_unlocked ? `
                    <span class="image-unlocked-badge">✓ 已解锁</span>
                ` : `
                    <div class="image-locked-overlay">
                        <span class="image-lock-icon">🔒</span>
                        <span class="image-page-number">第 ${image.image_order} 页</span>
                        <span class="image-unlock-price"><span class="medal-icon"></span> ${image.unlock_price}</span>
                        <button class="image-unlock-btn"
                                data-image-id="${image.id}"
                                ${!image.can_unlock ? 'disabled' : ''}>
                            ${image.can_unlock ? '解锁' : '勋章不足'}
                        </button>
                    </div>
                `}
            </div>
        `).join('');
    }

    /**
     * 绑定事件
     */
    _bindEvents() {
        // 返回按钮
        const backBtn = this.container.querySelector('#galleryBackBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/gallery');
                }
            });
        }

        // 解锁按钮
        const unlockBtns = this.container.querySelectorAll('.image-unlock-btn');
        unlockBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const imageId = btn.dataset.imageId;
                await this._unlockImage(parseInt(imageId));
            });
        });

        // 已解锁图片点击 - 查看大图
        const imageCards = this.container.querySelectorAll('.image-card.unlocked');
        imageCards.forEach(card => {
            card.addEventListener('click', () => {
                const index = parseInt(card.dataset.index);
                this._openImageViewer(index);
            });
        });
    }

    /**
     * 解锁图片
     */
    async _unlockImage(imageId) {
        const image = this.images.find(i => i.id === imageId);
        if (!image) return;

        // 确认弹窗
        const confirmed = confirm(`确定要花费 ${image.unlock_price} 个勋章解锁第 ${image.image_order} 页吗？\n当前勋章：${this.userFlowers} 个`);
        if (!confirmed) return;

        try {
            const response = await window.authService.unlockGalleryImage(imageId);

            // 更新状态
            image.is_unlocked = true;
            this.userFlowers = response.data.remaining_flowers;

            // 更新导航栏勋章
            if (window.updateNavigationFlowers) {
                window.updateNavigationFlowers(-image.unlock_price);
            }

            // 提示成功
            alert('解锁成功！');

            // 重新渲染图片列表
            const imageGrid = this.container.querySelector('#imageGrid');
            if (imageGrid) {
                imageGrid.innerHTML = this._renderImageGrid();
                this._bindEvents();
            }

            // 更新头部勋章显示
            const flowersCount = this.container.querySelector('.flowers-count');
            if (flowersCount) {
                flowersCount.textContent = this.userFlowers;
            }
        } catch (error) {
            console.error('解锁图片失败:', error);
            alert(error.message || '解锁失败，请稍后重试');
        }
    }

    /**
     * 打开图片查看器
     */
    _openImageViewer(startIndex) {
        // 过滤出已解锁的图片
        const unlockedImages = this.images.filter(img => img.is_unlocked);
        if (unlockedImages.length === 0) return;

        // 找到开始索引在已解锁图片中的位置
        const startImage = this.images[startIndex];
        const viewerStartIndex = unlockedImages.findIndex(img => img.id === startImage.id);

        const imageData = unlockedImages.map(img => ({
            src: this._getResourceUrl(img.image_url),
            alt: img.title || '第' + img.image_order + '页'
        }));

        if (!window.ImageViewerComponent) {
            console.error('ImageViewerComponent未加载');
            return;
        }

        this.imageViewer = new ImageViewerComponent();
        this.imageViewer.open(imageData, viewerStartIndex >= 0 ? viewerStartIndex : 0);
    }

    /**
     * 渲染错误状态
     */
    _renderError(errorMsg = '画册内容加载遇到了问题') {
        this.container.innerHTML = `
            <div class="page gallery-detail-page">
                <div class="error-container">
                    <div class="error-icon">😢</div>
                    <h2>加载失败</h2>
                    <p>${errorMsg}</p>
                    <p class="error-hint">可能的原因：画册数据未初始化或数据库连接问题</p>
                    <button class="btn btn-primary" id="retry-btn">
                        🔄 重新加载
                    </button>
                    <button class="btn btn-secondary" id="back-btn">
                        ← 返回画册列表
                    </button>
                </div>
            </div>
            <style>
                .error-hint {
                    font-size: 0.85rem;
                    color: #999;
                    margin-top: 8px;
                }
            </style>
        `;

        // 绑定重试按钮
        const retryBtn = this.container.querySelector('#retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.render();
            });
        }

        // 绑定返回按钮
        const backBtn = this.container.querySelector('#back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/gallery');
                }
            });
        }
    }

    /**
     * 销毁页面
     */
    destroy() {
        if (this.imageViewer) {
            this.imageViewer.close();
            this.imageViewer = null;
        }
        console.log('画册详情页已销毁');
    }
}

// 导出供其他模块使用
window.GalleryPage = GalleryPage;
window.GalleryDetailPage = GalleryDetailPage;
export { GalleryPage, GalleryDetailPage };
