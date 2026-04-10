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
    async render() {
        console.log('渲染作品集页面...');

        // 先显示加载中状态
        this.container.innerHTML = `
            <div class="page portfolio-page">
                <div class="page-subtitle-banner">
                    <span class="subtitle-icon">💝</span>
                    <span class="subtitle-text">这里保存了你所有的艺术创作</span>
                </div>
                <div class="loading-state">
                    <div class="loading-spinner">⏳</div>
                    <p>正在加载作品...</p>
                </div>
            </div>
        `;

        // 从后端加载作品
        await this.loadArtworks();

        // 创建页面HTML
        const html = `
            <div class="page portfolio-page">
                <div class="page-subtitle-banner">
                    <span class="subtitle-icon">💝</span>
                    <span class="subtitle-text">这里保存了你所有的艺术创作</span>
                </div>

                <!-- 作品网格 -->
                <div class="artworks-section">
                    ${this.artworks.length > 0 ? this.renderArtworksGrid() : this.renderEmptyState()}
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

        this.container.innerHTML = html;

        // 绑定事件
        this.bindEvents();

        // 如果有指定要查看的作品ID,自动打开
        if (this.params.viewArtworkId) {
            const index = this.artworks.findIndex(a => a.id === this.params.viewArtworkId);
            if (index >= 0) {
                setTimeout(() => {
                    this.viewArtwork(index);
                }, 100);
            }
        }

        console.log('作品集页面渲染完成!');
    }

    /**
     * 从后端加载作品
     */
    async loadArtworks() {
        try {
            // 使用 authService 从后端获取作品
            if (window.authService && authService.isAuthenticated()) {
                const response = await authService.getDrawings();
                const drawings = response.data || [];

                // 转换为前端期望的格式
                this.artworks = drawings.map(d => ({
                    id: d.id.toString(),
                    title: d.title || '我的作品',
                    imageData: d.image_data,
                    description: d.description || '',
                    isPublic: d.is_public || false,
                    timestamp: d.created_at ? new Date(d.created_at).getTime() : Date.now(),
                    lastModified: d.updated_at ? new Date(d.updated_at).getTime() : Date.now()
                }));

                console.log(`加载了 ${this.artworks.length} 件作品`);
            } else {
                console.warn('用户未登录，无法加载作品');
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
        
        // 检查是否有录音数据
        const hasAudio = artwork.audioData && (
            (typeof artwork.audioData === 'string' && artwork.audioData.length > 0) ||
            (typeof artwork.audioData === 'object' && artwork.audioData.audioData)
        );
        
        // 不再显示"听故事"按钮,只在查看时才能播放
        const audioOverlay = hasAudio ? `
            <div class="audio-indicator">
                <span class="audio-badge">🎤</span>
            </div>
        ` : '';
        
        return `
            <div class="artwork-card" data-index="${index}" data-id="${artwork.id}">
                <div class="artwork-image">
                    <img src="${artwork.imageData}" alt="${title}">
                    ${audioOverlay}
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
        if (!artwork) {
            console.error('找不到作品,索引:', index);
            return;
        }

        // 检查是否有录音 - 支持新旧两种格式
        const hasAudio = artwork.audioData && (
            (typeof artwork.audioData === 'string' && artwork.audioData.length > 0) ||
            (typeof artwork.audioData === 'object' && artwork.audioData.audioData)
        );

        // 检查是否已经有展开的作品详情
        const existingDetail = this.container.querySelector('.artwork-detail-expanded');
        if (existingDetail) {
            existingDetail.remove();
        }

        // 找到对应的作品卡片 - 使用更可靠的方式
        const artworksGrid = this.container.querySelector('.artworks-grid');
        if (!artworksGrid) {
            console.error('找不到作品网格容器');
            return;
        }

        const artworkCards = artworksGrid.querySelectorAll('.artwork-card');
        if (index >= artworkCards.length) {
            console.error('作品索引超出范围:', index, '总数:', artworkCards.length);
            return;
        }

        const targetCard = artworkCards[index];
        if (!targetCard) {
            console.error('找不到目标作品卡片');
            return;
        }

        // 创建展开的作品详情
        const detailDiv = document.createElement('div');
        detailDiv.className = 'artwork-detail-expanded';
        detailDiv.innerHTML = `
            <div class="detail-header">
                <h3>${artwork.title || `作品 ${index + 1}`}</h3>
                <button class="detail-close-btn">✕ 收起</button>
            </div>
            <div class="detail-content">
                <div class="detail-image-container">
                    <img src="${artwork.imageData}" alt="${artwork.title || '作品'}" class="detail-image">
                </div>
                <div class="detail-info">
                    <div class="info-item">
                        <span class="info-label">创作时间：</span>
                        <span class="info-value">${artwork.timestamp ? new Date(artwork.timestamp).toLocaleString('zh-CN') : '未知'}</span>
                    </div>
                    ${hasAudio ? `
                        <div class="info-item">
                            <button class="btn-play-audio-expanded" data-index="${index}">
                                <span class="audio-icon">🎤</span>
                                <span class="audio-text">播放语音故事</span>
                            </button>
                        </div>
                    ` : ''}
                    <div class="detail-actions">
                        <button class="btn-edit-detail" data-id="${artwork.id}">✏️ 编辑</button>
                        <button class="btn-delete-detail" data-id="${artwork.id}">🗑️ 删除</button>
                    </div>
                </div>
            </div>
        `;

        // 插入到作品网格的末尾,而不是卡片后面
        artworksGrid.appendChild(detailDiv);

        // 滚动到展开的详情
        setTimeout(() => {
            detailDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);

        // 绑定关闭按钮
        detailDiv.querySelector('.detail-close-btn').addEventListener('click', () => {
            detailDiv.remove();
        });

        // 绑定播放音频按钮
        if (hasAudio) {
            const playBtn = detailDiv.querySelector('.btn-play-audio-expanded');
            if (playBtn) {
                playBtn.addEventListener('click', () => {
                    this.playArtworkAudio(index);
                });
            }
        }

        // 绑定编辑按钮
        const editBtn = detailDiv.querySelector('.btn-edit-detail');
        if (editBtn) {
            editBtn.addEventListener('click', () => {
                this.editArtwork(artwork.id);
            });
        }

        // 绑定删除按钮
        const deleteBtn = detailDiv.querySelector('.btn-delete-detail');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.deleteArtwork(artwork.id);
            });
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
    async deleteArtwork(artworkId) {
        if (!confirm('确定要删除这件作品吗?')) return;

        try {
            if (window.authService && authService.isAuthenticated()) {
                // 调用后端API删除作品
                await authService.deleteDrawing(parseInt(artworkId));

                console.log('作品已删除');

                // 从本地数组中移除
                this.artworks = this.artworks.filter(a => a.id !== artworkId);

                // 重新渲染页面
                await this.render();

                // 显示通知
                this.showToast('作品已删除 🗑️');
            } else {
                this.showToast('请先登录 😢');
            }
        } catch (error) {
            console.error('删除作品失败:', error);
            this.showToast('删除失败: ' + error.message + ' 😢');
        }
    }
    
    /**
     * 清除任务完成记录
     */
    async clearTaskCompletion(taskId) {
        // 任务完成记录现在由后端管理，删除作品时会自动清理
        console.log('任务完成记录已清除:', taskId);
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
     * 播放作品的录音故事
     */
    playArtworkAudio(index) {
        const artwork = this.artworks[index];
        if (!artwork || !artwork.audioData) {
            alert('该作品没有录音故事');
            return;
        }
        
        // 获取音频数据
        let audioData = null;
        
        if (typeof artwork.audioData === 'string') {
            // 旧格式：直接是base64字符串
            audioData = artwork.audioData;
        } else if (typeof artwork.audioData === 'object') {
            // 新格式：包含segments的对象
            if (artwork.audioData.segments && artwork.audioData.segments.length > 0) {
                audioData = artwork.audioData.audioData || artwork.audioData.segments[0].audio;
            } else {
                audioData = artwork.audioData.audioData;
            }
        }
        
        if (!audioData) {
            alert('音频数据格式错误');
            return;
        }
        
        // 直接播放音频，不显示对话框
        const audio = new Audio(audioData);
        audio.play().catch(error => {
            console.error('播放失败:', error);
            alert('播放失败，请重试');
        });
        
        // 显示提示
        this.showToast('🎵 正在播放故事...');
    }
    
    /**
     * 显示音频播放对话框
     */
    showAudioPlayerDialog(artwork, audioData, segments) {
        const modal = document.createElement('div');
        modal.className = 'audio-player-modal';
        
        const segmentsList = segments.length > 0 ? `
            <div class="audio-segments">
                <h4>故事片段 (${segments.length}个)</h4>
                <div class="segments-list">
                    ${segments.map((seg, idx) => `
                        <div class="segment-item" data-index="${idx}">
                            <span class="segment-number">${idx + 1}</span>
                            <span class="segment-question">${seg.question}</span>
                            <button class="btn-play-segment" data-audio="${seg.audio}">
                                <span>▶️</span>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';
        
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content audio-player-content">
                <button class="modal-close">×</button>
                <h2>🎙️ ${artwork.title || '作品故事'}</h2>
                <div class="artwork-preview">
                    <img src="${artwork.imageData}" alt="${artwork.title || '作品'}">
                </div>
                <div class="audio-player">
                    <button class="btn-play-all" data-audio="${audioData}">
                        <span class="icon">▶️</span>
                        <span class="text">播放完整故事</span>
                    </button>
                </div>
                ${segmentsList}
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 绑定关闭事件
        const closeBtn = modal.querySelector('.modal-close');
        const overlay = modal.querySelector('.modal-overlay');
        
        const closeModal = () => {
            // 停止所有正在播放的音频
            const audios = document.querySelectorAll('audio');
            audios.forEach(audio => {
                audio.pause();
                audio.remove();
            });
            modal.remove();
        };
        
        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', closeModal);
        
        // 绑定播放按钮事件
        const playAllBtn = modal.querySelector('.btn-play-all');
        if (playAllBtn) {
            playAllBtn.addEventListener('click', (e) => {
                const audio = new Audio(e.currentTarget.dataset.audio);
                audio.play();
            });
        }
        
        const playSegmentBtns = modal.querySelectorAll('.btn-play-segment');
        playSegmentBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const audio = new Audio(e.currentTarget.dataset.audio);
                audio.play();
            });
        });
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
