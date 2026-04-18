/**
 * 医生端资源管理页面 - 管理画册和视频的解锁价格
 */

class DoctorResourceManagementPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.activeTab = 'gallery'; // 'gallery' 或 'video'
        this.galleries = [];
        this.selectedGallery = null;
        this.galleryImages = [];
        this.videos = [];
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
     * 渲染页面
     */
    async render() {
        if (!this.container) {
            console.error('资源管理页面容器不存在');
            return;
        }

        // 权限检查
        if (!window.authService?.isAuthenticated()) {
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        const user = window.authService.getCurrentUser();
        if (user?.role !== 'doctor' && user?.role !== 'admin') {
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

        // 显示加载状态
        this.container.innerHTML = `
            <div class="doctor-resource-page">
                <div class="loading-indicator">
                    <div class="spinner"></div>
                    <p>正在加载...</p>
                </div>
            </div>
        `;

        try {
            // 加载数据
            await this._loadData();

            // 设置全局引用，供预览功能使用
            window.doctorResourcePage = this;

            // 渲染页面
            this._renderContent();

            console.log('资源管理页面已渲染');
        } catch (error) {
            console.error('加载资源管理页面失败:', error);
            this._renderError();
        }
    }

    /**
     * 加载数据
     */
    async _loadData() {
        // 并行加载画册和视频数据
        const [galleryRes, videoRes] = await Promise.all([
            window.authService.getDoctorGalleries(),
            window.authService.getDoctorVideos()
        ]);

        this.galleries = galleryRes?.data || [];
        this.videos = videoRes?.data || [];
    }

    /**
     * 渲染页面内容
     */
    _renderContent() {
        this.container.innerHTML = `
            <div class="doctor-resource-page">
                <div class="page-header">
                    <h1>🎨 资源管理</h1>
                    <p class="subtitle">设置画册和视频的勋章解锁价格</p>
                </div>

                <!-- Tab 切换 -->
                <div class="tab-container">
                    <button class="tab-btn ${this.activeTab === 'gallery' ? 'active' : ''}" data-tab="gallery">
                        📚 画册管理
                    </button>
                    <button class="tab-btn ${this.activeTab === 'video' ? 'active' : ''}" data-tab="video">
                        🎬 视频管理
                    </button>
                </div>

                <!-- 内容区域 -->
                <div class="tab-content">
                    ${this.activeTab === 'gallery' ? this._renderGalleryTab() : this._renderVideoTab()}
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
            </div>

            <style>
                .doctor-resource-page {
                    padding: 24px;
                    max-width: 1200px;
                    margin: 0 auto;
                    min-height: calc(100vh - 64px);
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                }
                .page-header {
                    text-align: center;
                    margin-bottom: 24px;
                }
                .page-header h1 {
                    font-size: 1.8rem;
                    color: #2C3E50;
                    margin-bottom: 8px;
                }
                .subtitle {
                    color: #7f8c8d;
                    font-size: 0.95rem;
                }
                .tab-container {
                    display: flex;
                    gap: 8px;
                    margin-bottom: 24px;
                    background: white;
                    padding: 8px;
                    border-radius: 12px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                }
                .tab-btn {
                    flex: 1;
                    padding: 12px 24px;
                    border: none;
                    background: transparent;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1rem;
                    color: #666;
                    transition: all 0.2s;
                }
                .tab-btn:hover {
                    background: #f5f5f5;
                }
                .tab-btn.active {
                    background: linear-gradient(135deg, #3498DB, #2ECC71);
                    color: white;
                }
                .tab-content {
                    background: white;
                    border-radius: 16px;
                    padding: 24px;
                    box-shadow: 0 2px 12px rgba(0,0,0,0.08);
                }
                /* 画册选择器 */
                .gallery-selector {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 24px;
                    padding-bottom: 16px;
                    border-bottom: 1px solid #eee;
                }
                .gallery-selector-item {
                    padding: 12px 20px;
                    background: #f5f5f5;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 2px solid transparent;
                }
                .gallery-selector-item:hover {
                    background: #e8f4fd;
                }
                .gallery-selector-item.active {
                    background: #e8f4fd;
                    border-color: #3498DB;
                }
                .gallery-selector-item .gallery-name {
                    font-weight: 500;
                    color: #2C3E50;
                }
                .gallery-selector-item .gallery-count {
                    font-size: 0.8rem;
                    color: #888;
                    margin-top: 4px;
                }
                /* 图片列表 */
                .image-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 16px;
                }
                .image-config-item {
                    background: #f9f9f9;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: box-shadow 0.2s;
                }
                .image-config-item:hover {
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }
                .image-preview-container {
                    position: relative;
                    cursor: pointer;
                }
                .image-preview-container img {
                    width: 100%;
                    aspect-ratio: 4/3;
                    object-fit: cover;
                    transition: transform 0.3s;
                }
                .image-preview-container:hover img {
                    transform: scale(1.02);
                }
                .image-preview-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    transition: opacity 0.3s;
                }
                .image-preview-container:hover .image-preview-overlay {
                    opacity: 1;
                }
                .preview-icon {
                    font-size: 2rem;
                    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
                }
                .image-config-info {
                    padding: 12px;
                }
                .image-config-info .page-order {
                    font-size: 0.85rem;
                    color: #888;
                    margin-bottom: 8px;
                }
                .price-input-group {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .price-input-group label {
                    font-size: 0.9rem;
                    color: #666;
                }
                .price-input-group input {
                    width: 60px;
                    padding: 6px 10px;
                    border: 1px solid #ddd;
                    border-radius: 6px;
                    font-size: 1rem;
                    text-align: center;
                }
                .save-price-btn {
                    padding: 6px 12px;
                    background: linear-gradient(135deg, #3498DB, #2ECC71);
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 0.85rem;
                    transition: transform 0.2s;
                }
                .save-price-btn:hover {
                    transform: scale(1.05);
                }
                .save-price-btn.saved {
                    background: #4CAF50;
                }
                /* 视频列表 */
                .video-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 16px;
                }
                .video-config-item {
                    background: #f9f9f9;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: box-shadow 0.2s;
                }
                .video-config-item:hover {
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }
                .video-cover-container {
                    position: relative;
                    cursor: pointer;
                    width: 100%;
                    height: 180px;
                    background: linear-gradient(135deg, #2C3E50, #34495E);
                }
                .video-cover-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .video-cover-placeholder {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 3rem;
                }
                .video-play-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    transition: opacity 0.3s;
                }
                .video-cover-container:hover .video-play-overlay {
                    opacity: 1;
                }
                .play-icon {
                    font-size: 3rem;
                    color: white;
                    background: rgba(255,255,255,0.2);
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    backdrop-filter: blur(4px);
                }
                .video-config-info {
                    padding: 16px;
                }
                .video-config-info .video-title {
                    font-weight: 600;
                    font-size: 1.1rem;
                    margin-bottom: 4px;
                    color: #2C3E50;
                }
                .video-config-info .video-desc {
                    font-size: 0.85rem;
                    color: #888;
                    margin-bottom: 12px;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .video-config-info .video-price {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-top: 8px;
                }
                .empty-state {
                    text-align: center;
                    padding: 40px;
                    color: #888;
                }
                .empty-state .empty-icon {
                    font-size: 3rem;
                    margin-bottom: 16px;
                }
                /* 预览弹窗样式 */
                .resource-preview-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.85);
                    z-index: 10000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    animation: fadeIn 0.2s ease;
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .resource-preview-content {
                    background: white;
                    border-radius: 16px;
                    max-width: 90vw;
                    max-height: 90vh;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    animation: scaleIn 0.2s ease;
                }
                @keyframes scaleIn {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .resource-preview-content.image-preview {
                    max-width: 800px;
                }
                .resource-preview-content.video-preview {
                    width: 800px;
                    max-width: 90vw;
                }
                .preview-close-btn {
                    position: absolute;
                    top: -40px;
                    right: 0;
                    background: rgba(255,255,255,0.2);
                    border: none;
                    color: white;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    font-size: 1.2rem;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                }
                .preview-close-btn:hover {
                    background: rgba(255,255,255,0.3);
                }
                .preview-header {
                    padding: 16px 20px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #2C3E50;
                    border-bottom: 1px solid #eee;
                }
                .preview-body {
                    padding: 0;
                    overflow: hidden;
                    border-radius: 0 0 16px 16px;
                }
                .image-preview .preview-body img {
                    width: 100%;
                    max-height: 70vh;
                    object-fit: contain;
                    display: block;
                }
                .video-preview .preview-body iframe,
                .video-preview .preview-body video {
                    width: 100%;
                    height: 450px;
                    border: none;
                    background: #000;
                }
            </style>
        `;

        // 绑定事件
        this._bindEvents();
    }

    /**
     * 渲染画册管理 Tab
     */
    _renderGalleryTab() {
        if (this.galleries.length === 0) {
            return `<div class="empty-state">
                <div class="empty-icon">📚</div>
                <p>暂无画册数据</p>
            </div>`;
        }

        return `
            <div class="gallery-selector">
                ${this.galleries.map(g => `
                    <div class="gallery-selector-item ${this.selectedGallery?.id === g.id ? 'active' : ''}"
                         data-gallery-id="${g.id}">
                        <div class="gallery-name">${g.title}</div>
                        <div class="gallery-count">${g.image_count || 0} 张图片</div>
                    </div>
                `).join('')}
            </div>
            ${this.selectedGallery ? this._renderImageList() : '<p>请选择一个画册</p>'}
        `;
    }

    /**
     * 渲染图片列表
     */
    _renderImageList() {
        if (this.galleryImages.length === 0 && this.selectedGallery) {
            return `<div class="empty-state">
                <div class="empty-icon">🖼️</div>
                <p>该画册暂无图片</p>
            </div>`;
        }

        return `
            <div class="image-list">
                ${this.galleryImages.map(img => `
                    <div class="image-config-item" data-image-id="${img.id}">
                        <div class="image-preview-container" onclick="window.doctorResourcePage.showImagePreview('${this._getResourceUrl(img.image_url)}', '第${img.image_order}页')">
                            <img src="${this._getResourceUrl(img.image_url)}" alt="第${img.image_order}页">
                            <div class="image-preview-overlay">
                                <span class="preview-icon">🔍</span>
                            </div>
                        </div>
                        <div class="image-config-info">
                            <div class="page-order">第 ${img.image_order} 页</div>
                            <div class="price-input-group">
                                <label><span class="medal-icon"></span></label>
                                <input type="number" class="price-input"
                                       value="${img.unlock_price}" min="0" max="100"
                                       data-image-id="${img.id}">
                                <button class="save-price-btn" data-image-id="${img.id}">保存</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * 渲染视频管理 Tab
     */
    _renderVideoTab() {
        if (this.videos.length === 0) {
            return `<div class="empty-state">
                <div class="empty-icon">🎬</div>
                <p>暂无视频数据</p>
            </div>`;
        }

        return `
            <div class="video-list">
                ${this.videos.map(video => `
                    <div class="video-config-item" data-video-id="${video.id}">
                        <div class="video-cover-container" onclick="window.doctorResourcePage.showVideoPreview('${video.video_url || ''}', '${video.title}', '${this._getResourceUrl(video.cover_image_url) || ''}')">
                            ${video.cover_image_url
                                ? `<img src="${this._getResourceUrl(video.cover_image_url)}" alt="${video.title}" class="video-cover-img">`
                                : `<div class="video-cover-placeholder">🎬</div>`
                            }
                            <div class="video-play-overlay">
                                <span class="play-icon">▶</span>
                            </div>
                        </div>
                        <div class="video-config-info">
                            <div class="video-title">${video.title}</div>
                            ${video.description ? `<div class="video-desc">${video.description}</div>` : ''}
                            <div class="video-price">
                                <label>解锁价格：</label>
                                <input type="number" class="price-input video-price-input"
                                       value="${video.unlock_price}" min="0" max="100"
                                       data-video-id="${video.id}">
                                <span class="medal-icon"></span>
                                <button class="save-price-btn save-video-btn" data-video-id="${video.id}">保存</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * 绑定事件
     */
    _bindEvents() {
        // Tab 切换
        const tabBtns = this.container.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeTab = btn.dataset.tab;
                this._renderContent();
            });
        });

        // 画册选择
        const galleryItems = this.container.querySelectorAll('.gallery-selector-item');
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const galleryId = parseInt(item.dataset.galleryId);
                this._selectGallery(galleryId);
            });
        });

        // 保存图片价格
        const saveImageBtns = this.container.querySelectorAll('.save-price-btn:not(.save-video-btn)');
        saveImageBtns.forEach(btn => {
            btn.addEventListener('click', async () => {
                const imageId = parseInt(btn.dataset.imageId);
                const input = this.container.querySelector(`.price-input[data-image-id="${imageId}"]`);
                const price = parseInt(input.value) || 1;
                await this._saveImagePrice(imageId, price, btn);
            });
        });

        // 保存视频价格
        const saveVideoBtns = this.container.querySelectorAll('.save-video-btn');
        saveVideoBtns.forEach(btn => {
            btn.addEventListener('click', async () => {
                const videoId = parseInt(btn.dataset.videoId);
                const input = this.container.querySelector(`.video-price-input[data-video-id="${videoId}"]`);
                const price = parseInt(input.value) || 1;
                await this._saveVideoPrice(videoId, price, btn);
            });
        });
    }

    /**
     * 选择画册
     */
    async _selectGallery(galleryId) {
        this.selectedGallery = this.galleries.find(g => g.id === galleryId);

        // 加载画册图片
        try {
            const response = await window.authService.getDoctorGalleryDetail(galleryId);
            this.galleryImages = response?.data?.images || [];
        } catch (error) {
            console.error('加载画册图片失败:', error);
            this.galleryImages = [];
        }

        this._renderContent();
    }

    /**
     * 保存图片价格
     */
    async _saveImagePrice(imageId, price, btn) {
        try {
            await window.authService.updateGalleryImagePrice(imageId, { unlock_price: price });

            // 更新本地数据
            const image = this.galleryImages.find(i => i.id === imageId);
            if (image) {
                image.unlock_price = price;
            }

            // 显示成功状态
            btn.textContent = '已保存';
            btn.classList.add('saved');
            setTimeout(() => {
                btn.textContent = '保存';
                btn.classList.remove('saved');
            }, 1500);
        } catch (error) {
            console.error('保存价格失败:', error);
            alert(error.message || '保存失败');
        }
    }

    /**
     * 保存视频价格
     */
    async _saveVideoPrice(videoId, price, btn) {
        try {
            await window.authService.updateVideo(videoId, { unlock_price: price });

            // 更新本地数据
            const video = this.videos.find(v => v.id === videoId);
            if (video) {
                video.unlock_price = price;
            }

            // 显示成功状态
            btn.textContent = '已保存';
            btn.classList.add('saved');
            setTimeout(() => {
                btn.textContent = '保存';
                btn.classList.remove('saved');
            }, 1500);
        } catch (error) {
            console.error('保存价格失败:', error);
            alert(error.message || '保存失败');
        }
    }

    /**
     * 渲染错误状态
     */
    _renderError() {
        this.container.innerHTML = `
            <div class="doctor-resource-page">
                <div class="error-container">
                    <div class="error-icon">😢</div>
                    <h2>加载失败</h2>
                    <p>资源管理页面加载遇到了问题</p>
                    <button class="btn btn-primary" id="retry-btn">
                        🔄 重新加载
                    </button>
                </div>
            </div>
        `;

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
        // 关闭预览弹窗（如果存在）
        this._closePreview();
        // 清除全局引用
        if (window.doctorResourcePage === this) {
            window.doctorResourcePage = null;
        }
        console.log('资源管理页面已销毁');
    }

    /**
     * 显示图片预览
     */
    showImagePreview(imageUrl, title) {
        // 关闭已有的预览
        this._closePreview();

        const previewHtml = `
            <div class="resource-preview-overlay" id="resourcePreviewOverlay">
                <div class="resource-preview-content image-preview">
                    <button class="preview-close-btn" onclick="window.doctorResourcePage._closePreview()">✕</button>
                    <div class="preview-header">${title}</div>
                    <div class="preview-body">
                        <img src="${imageUrl}" alt="${title}">
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', previewHtml);

        // 绑定点击背景关闭
        const overlay = document.getElementById('resourcePreviewOverlay');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this._closePreview();
                }
            });
        }
    }

    /**
     * 显示视频预览
     */
    showVideoPreview(videoUrl, title, coverUrl) {
        // 关闭已有的预览
        this._closePreview();

        // 如果没有视频链接，提示用户
        if (!videoUrl) {
            alert('该视频暂无视频链接');
            return;
        }

        // 判断视频类型并生成嵌入代码
        let videoEmbed = '';
        if (videoUrl.includes('bilibili.com') || videoUrl.includes('b23.tv')) {
            // B站视频 - 转换为嵌入链接
            let embedUrl = videoUrl;
            if (videoUrl.includes('bilibili.com/video/')) {
                // 提取BV号或AV号
                const bvMatch = videoUrl.match(/BV\w+/);
                const avMatch = videoUrl.match(/av(\d+)/i);
                if (bvMatch) {
                    embedUrl = `https://player.bilibili.com/player.html?bvid=${bvMatch[0]}&high_quality=1&autoplay=1`;
                } else if (avMatch) {
                    embedUrl = `https://player.bilibili.com/player.html?aid=${avMatch[1]}&high_quality=1&autoplay=1`;
                }
            }
            videoEmbed = `<iframe src="${embedUrl}" allowfullscreen="true" allow="autoplay; encrypted-media"></iframe>`;
        } else if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
            // YouTube视频
            let videoId = '';
            if (videoUrl.includes('youtube.com/watch')) {
                const urlParams = new URLSearchParams(videoUrl.split('?')[1]);
                videoId = urlParams.get('v');
            } else if (videoUrl.includes('youtu.be/')) {
                videoId = videoUrl.split('youtu.be/')[1]?.split('?')[0];
            }
            if (videoId) {
                videoEmbed = `<iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1" allowfullscreen="true" allow="autoplay; encrypted-media"></iframe>`;
            }
        } else {
            // 普通视频链接
            videoEmbed = `<video controls autoplay><source src="${videoUrl}" type="video/mp4">您的浏览器不支持视频播放</video>`;
        }

        const previewHtml = `
            <div class="resource-preview-overlay" id="resourcePreviewOverlay">
                <div class="resource-preview-content video-preview">
                    <button class="preview-close-btn" onclick="window.doctorResourcePage._closePreview()">✕</button>
                    <div class="preview-header">${title}</div>
                    <div class="preview-body">
                        ${videoEmbed}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', previewHtml);

        // 绑定点击背景关闭
        const overlay = document.getElementById('resourcePreviewOverlay');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this._closePreview();
                }
            });
        }
    }

    /**
     * 关闭预览弹窗
     */
    _closePreview() {
        const overlay = document.getElementById('resourcePreviewOverlay');
        if (overlay) {
            overlay.remove();
        }
    }
}

// 导出供其他模块使用
window.DoctorResourceManagementPage = DoctorResourceManagementPage;
export { DoctorResourceManagementPage };
