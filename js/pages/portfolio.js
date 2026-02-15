/**
 * 作品集页面 - 展示和管理儿童绘画作品
 */

class PortfolioPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.artworks = [];
    }

    /**
     * 渲染页面
     */
    render() {
        console.log('渲染作品集页面...');
        
        // 从本地存储加载作品
        this.loadArtworks();
        
        // 创建页面HTML
        const html = `
            <div class="page portfolio-page">
                <!-- 页面标题 -->
                <div class="page-header">
                    <h1 class="page-title">🖼️ 我的作品集</h1>
                    <p class="page-subtitle">这里保存了你所有的艺术创作</p>
                </div>
                
                <!-- 作品网格 -->
                <div class="artworks-section">
                    ${this.artworks.length > 0 ? this.renderArtworksGrid() : this.renderEmptyState()}
                </div>
            </div>
        `;
        
        this.container.innerHTML = html;
        
        // 绑定事件
        this.bindEvents();
        
        console.log('作品集页面渲染完成!');
    }

    /**
     * 从本地存储加载作品
     */
    loadArtworks() {
        try {
            // 使用 storageService 获取保存的作品
            if (typeof storageService !== 'undefined') {
                this.artworks = storageService.getAllArtworks();
                console.log(`加载了 ${this.artworks.length} 件作品`);
            } else {
                console.error('storageService 未定义');
                this.artworks = [];
            }
        } catch (error) {
            console.error('加载作品失败:', error);
            this.artworks = [];
        }
    }

    /**
     * 渲染作品网格
     */
    renderArtworksGrid() {
        return `
            <div class="artworks-grid">
                ${this.artworks.map((artwork, index) => this.renderArtworkCard(artwork, index)).join('')}
            </div>
        `;
    }

    /**
     * 渲染单个作品卡片
     */
    renderArtworkCard(artwork, index) {
        const date = artwork.timestamp ? new Date(artwork.timestamp).toLocaleDateString('zh-CN') : '未知日期';
        const title = artwork.title || `作品 ${index + 1}`;
        
        return `
            <div class="artwork-card" data-index="${index}" data-id="${artwork.id}">
                <div class="artwork-image">
                    <img src="${artwork.imageData}" alt="${title}">
                </div>
                <div class="artwork-info">
                    <h3 class="artwork-title">${title}</h3>
                    <p class="artwork-date">${date}</p>
                </div>
                <div class="artwork-actions">
                    <button class="btn-view" data-index="${index}">查看</button>
                    <button class="btn-edit" data-id="${artwork.id}">编辑</button>
                    <button class="btn-delete" data-id="${artwork.id}">删除</button>
                </div>
            </div>
        `;
    }

    /**
     * 渲染空状态
     */
    renderEmptyState() {
        return `
            <div class="empty-state">
                <div class="empty-icon">🎨</div>
                <h3 class="empty-title">还没有作品哦</h3>
                <p class="empty-text">快去绘画板创作你的第一件艺术作品吧!</p>
                <a href="/drawing-board" data-route="/drawing-board" class="btn-primary">开始创作</a>
            </div>
        `;
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 查看作品
        const viewButtons = this.container.querySelectorAll('.btn-view');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.viewArtwork(index);
            });
        });

        // 编辑作品
        const editButtons = this.container.querySelectorAll('.btn-edit');
        editButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const artworkId = e.target.dataset.id;
                this.editArtwork(artworkId);
            });
        });

        // 删除作品
        const deleteButtons = this.container.querySelectorAll('.btn-delete');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const artworkId = e.target.dataset.id;
                this.deleteArtwork(artworkId);
            });
        });
    }

    /**
     * 查看作品详情
     */
    viewArtwork(index) {
        const artwork = this.artworks[index];
        if (!artwork) return;

        // 检查是否有录音
        const hasAudio = artwork.audioData && artwork.audioData.length > 0;

        // 创建模态框显示作品
        const modal = document.createElement('div');
        modal.className = 'artwork-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close">×</button>
                <img src="${artwork.imageData}" alt="${artwork.title || '作品'}">
                <div class="modal-audio-controls">
                    ${hasAudio ? `
                        <button class="btn-play-audio" data-index="${index}">
                            <span class="audio-icon">🎤</span>
                            <span class="audio-text">播放语音故事</span>
                        </button>
                    ` : `
                        <button class="btn-no-audio" disabled>
                            <span class="audio-icon">🔇</span>
                            <span class="audio-text">暂无语音故事</span>
                        </button>
                    `}
                </div>
                <div class="modal-info">
                    <h3>${artwork.title || `作品 ${index + 1}`}</h3>
                    <p>${artwork.timestamp ? new Date(artwork.timestamp).toLocaleString('zh-CN') : ''}</p>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // 关闭模态框
        const closeModal = () => {
            // 停止播放音频
            if (typeof audioService !== 'undefined' && audioService.isCurrentlyPlaying()) {
                audioService.stopAudio();
            }
            modal.remove();
        };

        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        modal.querySelector('.modal-overlay').addEventListener('click', closeModal);

        // 播放录音按钮
        if (hasAudio) {
            const playAudioBtn = modal.querySelector('.btn-play-audio');
            let isPlaying = false;

            playAudioBtn.addEventListener('click', async () => {
                if (typeof audioService === 'undefined') {
                    this.showToast('音频服务未初始化 😢');
                    return;
                }

                if (isPlaying) {
                    // 停止播放
                    audioService.stopAudio();
                    playAudioBtn.querySelector('.audio-icon').textContent = '🎤';
                    playAudioBtn.querySelector('.audio-text').textContent = '播放语音故事';
                    isPlaying = false;
                } else {
                    // 开始播放
                    try {
                        await audioService.playAudio(artwork.audioData);
                        playAudioBtn.querySelector('.audio-icon').textContent = '⏸️';
                        playAudioBtn.querySelector('.audio-text').textContent = '停止播放';
                        isPlaying = true;
                    } catch (error) {
                        console.error('播放音频失败:', error);
                        this.showToast('播放失败，请重试 😢');
                    }
                }
            });

            // 监听播放结束事件
            if (typeof EventBus !== 'undefined') {
                const handlePlaybackEnded = () => {
                    if (playAudioBtn) {
                        playAudioBtn.querySelector('.audio-icon').textContent = '🎤';
                        playAudioBtn.querySelector('.audio-text').textContent = '播放语音故事';
                        isPlaying = false;
                    }
                };

                EventBus.on('audio:playback-ended', handlePlaybackEnded);
                EventBus.on('audio:playback-stopped', handlePlaybackEnded);

                // 清理事件监听
                const originalCloseModal = closeModal;
                modal.closeModal = () => {
                    EventBus.off('audio:playback-ended', handlePlaybackEnded);
                    EventBus.off('audio:playback-stopped', handlePlaybackEnded);
                    originalCloseModal();
                };
            }
        } else {
            // 没有录音时，点击按钮显示提示
            const noAudioBtn = modal.querySelector('.btn-no-audio');
            if (noAudioBtn) {
                noAudioBtn.addEventListener('click', () => {
                    this.showToast('这件作品还没有录制语音故事哦 🎤');
                });
            }
        }
    }

    /**
     * 编辑作品
     */
    editArtwork(artworkId) {
        // 跳转到绘画板页面,并传递作品ID作为参数
        if (typeof router !== 'undefined') {
            router.navigate('/drawing-board', { artworkId: artworkId });
        } else {
            window.location.href = `/drawing-board?artworkId=${artworkId}`;
        }
    }

    /**
     * 删除作品
     */
    deleteArtwork(artworkId) {
        if (!confirm('确定要删除这件作品吗?')) return;

        // 使用 storageService 删除作品
        try {
            if (typeof storageService !== 'undefined') {
                const success = storageService.deleteArtwork(artworkId);
                
                if (success) {
                    console.log('作品已删除');
                    
                    // 重新渲染页面
                    this.render();
                    
                    // 显示通知
                    this.showToast('作品已删除 🗑️');
                } else {
                    console.error('删除作品失败');
                    this.showToast('删除失败,请重试 😢');
                }
            } else {
                console.error('storageService 未定义');
                this.showToast('删除失败 😢');
            }
        } catch (error) {
            console.error('删除作品失败:', error);
            this.showToast('删除时出错了 😢');
        }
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
        console.log('销毁作品集页面...');
        // 清理事件监听器等
    }
}

// 导出供其他模块使用
window.PortfolioPage = PortfolioPage;
export { PortfolioPage };
