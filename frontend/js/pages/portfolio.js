/**
 * 作品集页面 - 展示和管理儿童绘画作品
 */

// 动态导入疗愈对话组件
let TherapyDialogComponent = null;

class PortfolioPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.artworks = [];
        this.therapySessions = {}; // 存储每个画作的疗愈会话状态
        this.activeTherapySessions = {}; // 存储进行中的会话
        this.completedTherapySessions = {}; // 存储已完成的会话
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

                // 加载每个画作的疗愈会话状态
                await this.loadTherapySessions();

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
     * 加载疗愈会话状态
     */
    async loadTherapySessions() {
        try {
            // 获取所有疗愈会话
            const response = await window.authService.request('/therapy/sessions');
            const sessions = response.data || [];

            // 分别存储已完成和进行中的会话
            this.activeTherapySessions = {};
            this.completedTherapySessions = {};
            this.therapySessions = {};

            sessions.forEach(session => {
                if (session.drawing_id) {
                    if (session.status === 'active') {
                        // 进行中的会话
                        this.activeTherapySessions[session.drawing_id] = session;
                    } else if (session.status === 'completed') {
                        // 已完成的会话
                        this.completedTherapySessions[session.drawing_id] = session;
                    }
                }
            });

            // 合并显示：优先显示进行中的会话，其次显示已完成的会话
            // 这样用户既能继续进行中的对话，也能看到已保存的记录
            Object.keys(this.completedTherapySessions).forEach(drawingId => {
                this.therapySessions[drawingId] = this.completedTherapySessions[drawingId];
            });
            Object.keys(this.activeTherapySessions).forEach(drawingId => {
                this.therapySessions[drawingId] = this.activeTherapySessions[drawingId];
            });

            console.log('疗愈会话状态已加载:', {
                active: this.activeTherapySessions,
                completed: this.completedTherapySessions,
                all: this.therapySessions
            });
        } catch (error) {
            console.error('加载疗愈会话失败:', error);
            this.therapySessions = {};
            this.activeTherapySessions = {};
            this.completedTherapySessions = {};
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

        // 检查疗愈会话状态 - 分别检查已完成和进行中的会话
        const activeSession = this.activeTherapySessions[artwork.id];
        const completedSession = this.completedTherapySessions[artwork.id];

        let therapyButtons = '';
        let therapyStatus = '';

        // 构建按钮和状态显示
        if (completedSession && activeSession) {
            // 既有已完成的记录，又有进行中的对话
            therapyButtons = `
                <button class="btn-therapy btn-therapy-view" data-drawing-id="${artwork.id}" data-index="${index}" data-session-id="${completedSession.id}">疗愈记录</button>
                <button class="btn-therapy btn-therapy-continue" data-drawing-id="${artwork.id}" data-index="${index}" data-session-id="${activeSession.id}">继续对话</button>
            `;
            therapyStatus = `<span class="therapy-status active">💬 对话中</span>`;
        } else if (completedSession) {
            // 只有已完成的记录
            therapyButtons = `<button class="btn-therapy btn-therapy-view" data-drawing-id="${artwork.id}" data-index="${index}" data-session-id="${completedSession.id}">疗愈记录</button>`;
            therapyStatus = `<span class="therapy-status completed">✅ 已完成</span>`;
        } else if (activeSession) {
            // 只有进行中的对话
            therapyButtons = `<button class="btn-therapy btn-therapy-continue" data-drawing-id="${artwork.id}" data-index="${index}" data-session-id="${activeSession.id}">继续对话</button>`;
            therapyStatus = `<span class="therapy-status active">💬 进行中</span>`;
        } else {
            // 没有任何会话
            therapyButtons = `<button class="btn-therapy btn-therapy-start" data-drawing-id="${artwork.id}" data-index="${index}">开始对话</button>`;
        }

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
                    ${therapyStatus}
                </div>
                <div class="artwork-info">
                    <h3 class="artwork-title">${title}</h3>
                    <p class="artwork-date">${date}</p>
                </div>
                <div class="artwork-actions">
                    <div class="action-row main-actions">
                        <button class="btn-view" data-index="${index}">👁️ 查看</button>
                        <button class="btn-edit" data-id="${artwork.id}">✏️ 编辑</button>
                    </div>
                    <div class="action-row sub-actions">
                        <button class="btn-delete" data-id="${artwork.id}">🗑️</button>
                        ${therapyButtons}
                    </div>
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

        // 疗愈对话按钮 - 区分不同类型的按钮
        const therapyButtons = this.container.querySelectorAll('.btn-therapy');
        therapyButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const drawingId = parseInt(e.target.dataset.drawingId);
                const index = parseInt(e.target.dataset.index);
                const sessionId = e.target.dataset.sessionId;
                const isViewMode = btn.classList.contains('btn-therapy-view');
                const artwork = this.artworks[index];

                if (isViewMode && sessionId) {
                    // 查看已保存的疗愈记录
                    this.viewTherapyRecord(parseInt(sessionId), artwork?.title || '我的作品');
                } else {
                    // 开始或继续对话
                    this.openTherapyDialog(drawingId, artwork?.title || '我的作品');
                }
            });
        });
    }

    /**
     * 查看已保存的疗愈记录（只读模式）
     */
    async viewTherapyRecord(sessionId, title) {
        try {
            // 获取会话详情
            const response = await window.authService.request(`/therapy/sessions/${sessionId}`);
            const session = response.data;

            if (!session) {
                this.showToast('找不到疗愈记录 😢');
                return;
            }

            // 创建一个简单的弹窗显示记录
            const overlay = document.createElement('div');
            overlay.id = 'therapy-record-overlay';
            overlay.innerHTML = `
                <div class="therapy-record-dialog">
                    <div class="therapy-record-header">
                        <div class="header-actions">
                            <button class="export-pdf-btn" id="exportPdfBtn">
                                <span class="export-icon">📄</span>
                                <span class="export-text">导出 PDF</span>
                            </button>
                        </div>
                        <div class="ai-avatar">🌱</div>
                        <div class="header-info">
                            <h3>${title}</h3>
                            <p>疗愈对话记录</p>
                        </div>
                        <button class="close-btn" id="therapy-record-close">×</button>
                    </div>
                    <div class="therapy-record-content" id="therapy-record-content">
                    <div class="therapy-record-messages">
                        ${session.messages && session.messages.length > 0
                            ? session.messages.map(msg => `
                                <div class="message ${msg.role === 'ai' ? 'ai-message' : 'patient-message'}">
                                    <div class="message-content">${this.escapeHtml(msg.content)}</div>
                                </div>
                            `).join('')
                            : '<p style="text-align:center;color:#909399;">暂无对话记录</p>'
                        }
                    </div>
                    ${session.summary ? `
                        <div class="therapy-record-summary">
                            <h4>📝 会话摘要</h4>
                            <p>${this.escapeHtml(session.summary)}</p>
                            ${session.emotion_tag ? `<span class="emotion-tag">${session.emotion_tag}</span>` : ''}
                        </div>
                    ` : ''}
                    </div>
                    <div class="therapy-record-footer">
                        <p>✅ 已保存 · 医生可以看到你的分享</p>
                    </div>
                </div>

                <style>
                    /* 弹窗遮罩层 - 添加动画 */
                    #therapy-record-overlay {
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: rgba(0, 0, 0, 0.6);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 10000;
                        animation: overlayFadeIn 0.3s ease;
                        backdrop-filter: blur(4px);
                    }

                    @keyframes overlayFadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }

                    /* 弹窗主体 - 更大更美观 */
                    .therapy-record-dialog {
                        background: white;
                        border-radius: 24px;
                        width: 95%;
                        max-width: 640px;
                        max-height: 85vh;
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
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

                    /* 弹窗头部 - 更精美的渐变 */
                    .therapy-record-header {
                        display: flex;
                        align-items: center;
                        padding: 20px 24px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        gap: 16px;
                        position: relative;
                    }

                    /* 导出按钮容器 */
                    .header-actions {
                        position: absolute;
                        top: 16px;
                        left: 16px;
                        z-index: 10;
                    }

                    /* 导出PDF按钮样式 */
                    .export-pdf-btn {
                        background: rgba(255, 255, 255, 0.2);
                        border: 1px solid rgba(255, 255, 255, 0.3);
                        color: white;
                        padding: 8px 16px;
                        border-radius: 20px;
                        font-size: 14px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        transition: all 0.3s ease;
                    }

                    .export-pdf-btn:hover {
                        background: rgba(255, 255, 255, 0.95);
                        color: #667eea;
                    }

                    .export-pdf-btn.loading {
                        opacity: 0.7;
                        cursor: not-allowed;
                        pointer-events: none;
                    }

                    .therapy-record-header .ai-avatar {
                        width: 56px;
                        height: 56px;
                        background: rgba(255, 255, 255, 0.95);
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 28px;
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    }

                    .therapy-record-header .header-info {
                        flex: 1;
                    }

                    .therapy-record-header .header-info h3 {
                        margin: 0;
                        font-size: 20px;
                        font-weight: 600;
                        color: white;
                        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
                    }

                    .therapy-record-header .header-info p {
                        margin: 6px 0 0;
                        font-size: 14px;
                        color: rgba(255, 255, 255, 0.9);
                    }

                    /* 关闭按钮 - 重新设计，更美观 */
                    .therapy-record-header .close-btn {
                        position: absolute;
                        top: 16px;
                        right: 16px;
                        width: 36px;
                        height: 36px;
                        border: none;
                        background: rgba(255, 255, 255, 0.2);
                        border-radius: 50%;
                        font-size: 0;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .therapy-record-header .close-btn::before,
                    .therapy-record-header .close-btn::after {
                        content: '';
                        position: absolute;
                        width: 16px;
                        height: 2px;
                        background: white;
                        border-radius: 1px;
                    }

                    .therapy-record-header .close-btn::before {
                        transform: rotate(45deg);
                    }

                    .therapy-record-header .close-btn::after {
                        transform: rotate(-45deg);
                    }

                    .therapy-record-header .close-btn:hover {
                        background: rgba(255, 255, 255, 0.35);
                        transform: rotate(90deg);
                    }

                    .therapy-record-header .close-btn:active {
                        transform: rotate(90deg) scale(0.9);
                    }

                    /* 消息区域 - 更大更舒适 */
                    .therapy-record-messages {
                        flex: 1;
                        overflow-y: auto;
                        padding: 24px;
                        display: flex;
                        flex-direction: column;
                        gap: 16px;
                        min-height: 280px;
                        max-height: 400px;
                        background: linear-gradient(180deg, #FAFBFC 0%, #F5F7FA 100%);
                    }

                    .therapy-record-messages .message {
                        display: flex;
                        max-width: 80%;
                    }

                    .therapy-record-messages .ai-message {
                        align-self: flex-start;
                    }

                    .therapy-record-messages .patient-message {
                        align-self: flex-end;
                    }

                    .therapy-record-messages .message-content {
                        padding: 14px 18px;
                        border-radius: 18px;
                        font-size: 15px;
                        line-height: 1.6;
                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                    }

                    .therapy-record-messages .ai-message .message-content {
                        background: white;
                        color: #2C3E50;
                        border-bottom-left-radius: 6px;
                        border: 1px solid rgba(0, 0, 0, 0.05);
                    }

                    .therapy-record-messages .patient-message .message-content {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border-bottom-right-radius: 6px;
                    }

                    /* 摘要区域 */
                    .therapy-record-summary {
                        padding: 20px 24px;
                        background: linear-gradient(135deg, #FFF9E6 0%, #FFF5F7 100%);
                        border-top: 1px solid rgba(255, 200, 100, 0.2);
                    }

                    .therapy-record-summary h4 {
                        margin: 0 0 10px;
                        font-size: 15px;
                        font-weight: 600;
                        color: #8B7355;
                    }

                    .therapy-record-summary p {
                        margin: 0;
                        font-size: 14px;
                        color: #5D4E6D;
                        line-height: 1.6;
                    }

                    .therapy-record-summary .emotion-tag {
                        display: inline-block;
                        margin-top: 12px;
                        padding: 6px 16px;
                        background: linear-gradient(135deg, #FFB6D9 0%, #A8D8EA 100%);
                        color: #5D4E6D;
                        border-radius: 20px;
                        font-size: 13px;
                        font-weight: 500;
                    }

                    /* 底部状态 */
                    .therapy-record-footer {
                        padding: 16px 24px;
                        text-align: center;
                        background: linear-gradient(135deg, #E8F5E9 0%, #F1F8E9 100%);
                        border-top: 1px solid rgba(76, 175, 80, 0.1);
                    }

                    .therapy-record-footer p {
                        margin: 0;
                        color: #4CAF50;
                        font-size: 14px;
                        font-weight: 500;
                    }

                    /* 滚动条美化 */
                    .therapy-record-messages::-webkit-scrollbar {
                        width: 6px;
                    }

                    .therapy-record-messages::-webkit-scrollbar-track {
                        background: transparent;
                    }

                    .therapy-record-messages::-webkit-scrollbar-thumb {
                        background: rgba(0, 0, 0, 0.15);
                        border-radius: 3px;
                    }

                    .therapy-record-messages::-webkit-scrollbar-thumb:hover {
                        background: rgba(0, 0, 0, 0.25);
                    }
                </style>
            `;

            document.body.appendChild(overlay);

            // 绑定导出PDF按钮事件
            const exportBtn = overlay.querySelector('#exportPdfBtn');
            if (exportBtn) {
                exportBtn.addEventListener('click', async () => {
                    await this.exportTherapyToPDF(overlay, title, session);
                });
            }

            // 绑定关闭事件
            document.getElementById('therapy-record-close')?.addEventListener('click', () => {
                overlay.remove();
            });
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.remove();
                }
            });
        } catch (error) {
            console.error('获取疗愈记录失败:', error);
            this.showToast('获取疗愈记录失败 😢');
        }
    }

    /**
     * 导出疗愈记录为PDF
     * @param {HTMLElement} overlay - 弹窗容器
     * @param {string} title - 作品标题
     * @param {object} session - 会话数据
     */
    async exportTherapyToPDF(overlay, title, session) {
        console.log('开始导出PDF...', { title, session });

        const exportBtn = overlay.querySelector('#exportPdfBtn');
        if (!exportBtn) {
            console.error('找不到导出按钮');
            this.showToast('找不到导出按钮 😢');
            return;
        }

        const exportText = exportBtn.querySelector('.export-text');
        const originalText = exportText.textContent;

        // 显示加载状态
        exportBtn.classList.add('loading');
        exportText.textContent = '正在生成...';

        let tempContainer = null;

        try {
            // 1. 动态加载 html2pdf.js
            console.log('正在加载html2pdf.js...');
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default || html2pdfModule;
            console.log('html2pdf.js加载成功:', html2pdf);

            // 2. 获取要导出的内容元素
            const contentElement = overlay.querySelector('.therapy-record-content');
            if (!contentElement) {
                throw new Error('找不到内容元素');
            }

            // 3. 创建临时容器（离屏渲染）
            tempContainer = document.createElement('div');
            tempContainer.id = 'pdf-export-container';
            tempContainer.style.cssText = `
                position: absolute;
                left: -9999px;
                top: -9999px;
                width: 700px;
                background-color: #ffffff;
                z-index: -1;
                overflow: visible;
            `;

            // 4. 创建PDF专用内容（不包含原弹窗的复杂样式）
            const pdfContent = document.createElement('div');
            pdfContent.className = 'therapy-pdf-content';
            pdfContent.innerHTML = `
                <div class="pdf-header">
                    <h1 style="font-size: 24px; font-weight: 700; color: #000000; margin-bottom: 8px;">
                        🌱 疗愈对话记录
                    </h1>
                    <h2 style="font-size: 18px; font-weight: 600; color: #374151; margin-bottom: 12px;">
                        ${title}
                    </h2>
                    <p style="font-size: 14px; color: #6b7280; margin-bottom: 24px;">
                        导出时间：${new Date().toLocaleString('zh-CN')}
                    </p>
                </div>
                <div class="pdf-messages">
                    ${session.messages && session.messages.length > 0
                        ? session.messages.map(msg => `
                            <div class="pdf-message ${msg.role === 'ai' ? 'ai' : 'patient'}" style="margin-bottom: 16px;">
                                <div class="message-role" style="font-size: 12px; font-weight: 600; color: ${msg.role === 'ai' ? '#667eea' : '#764ba2'}; margin-bottom: 6px;">
                                    ${msg.role === 'ai' ? '🌱 小语' : '👤 患儿'}
                                </div>
                                <div class="message-content" style="padding: 14px 18px; border-radius: 12px; font-size: 15px; line-height: 1.7; background-color: ${msg.role === 'ai' ? '#f3f4f6' : '#e8f4fd'}; border: 1px solid #d1d5db;">
                                    ${this.escapeHtml(msg.content)}
                                </div>
                            </div>
                        `).join('')
                        : '<p style="text-align:center;color:#909399;padding:40px;">暂无对话记录</p>'
                    }
                </div>
                ${session.summary ? `
                    <div class="pdf-summary" style="margin-top: 24px; padding: 20px; background-color: #fef3c7; border: 1px solid #fcd34d; border-radius: 12px;">
                        <h3 style="font-size: 16px; font-weight: 700; color: #92400e; margin-bottom: 12px;">📝 会话摘要</h3>
                        <p style="font-size: 14px; color: #78350f; line-height: 1.7;">${this.escapeHtml(session.summary)}</p>
                        ${session.emotion_tag ? `
                            <div style="display: inline-block; margin-top: 12px; padding: 6px 16px; background: linear-gradient(135deg, #FFB6D9 0%, #A8D8EA 100%); color: #5D4E6D; border-radius: 20px; font-size: 13px; font-weight: 500;">
                                ${session.emotion_tag}
                            </div>
                        ` : ''}
                    </div>
                ` : ''}
                <div class="pdf-footer" style="margin-top: 24px; padding: 16px; background-color: #e8f5e9; border-radius: 8px; text-align: center;">
                    <p style="font-size: 12px; color: #4CAF50;">✅ 已保存 · 童心画语情绪疗愈系统</p>
                </div>
            `;

            // 5. 调用样式固化方法
            this.forceSolidStylesForTherapy(pdfContent);

            // 6. 放入临时容器并添加到body
            tempContainer.appendChild(pdfContent);
            document.body.appendChild(tempContainer);

            // 7. 配置参数
            const options = {
                margin: [15, 10, 15, 10],
                filename: `疗愈记录_${title}_${this.formatDate(new Date())}.pdf`,
                image: { type: 'jpeg', quality: 1.0 },
                html2canvas: {
                    scale: 3,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    windowWidth: 700,
                    scrollY: 0,
                    scrollX: 0
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                },
                pagebreak: { mode: 'css', avoid: '.pdf-message, .pdf-summary' }
            };

            // 8. 生成PDF
            console.log('开始生成PDF文件...');
            console.log('PDF配置:', options);
            console.log('PDF内容:', pdfContent.innerHTML);

            await html2pdf().set(options).from(pdfContent).save();

            console.log('PDF生成成功！');
            this.showToast('PDF 已成功导出 📄');

        } catch (error) {
            console.error('导出PDF失败:', error);
            this.showToast('导出PDF失败，请稍后重试 😢');
        } finally {
            // 9. 清理临时容器
            if (tempContainer && tempContainer.parentNode) {
                document.body.removeChild(tempContainer);
            }
            exportBtn.classList.remove('loading');
            exportText.textContent = originalText;
        }
    }

    /**
     * 样式固化方法 - 疗愈记录专用
     * 解决PDF导出时颜色变淡、布局错乱等问题
     */
    forceSolidStylesForTherapy(rootElement) {
        const allElements = rootElement.querySelectorAll('*');

        allElements.forEach(el => {
            // 强制透明度为1，解决颜色变淡问题
            el.style.setProperty('opacity', '1', 'important');
            el.style.setProperty('overflow', 'visible', 'important');
            el.style.setProperty('max-height', 'none', 'important');

            const tagName = el.tagName.toLowerCase();
            const className = el.className || '';

            // 标题样式固化
            if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
                el.style.setProperty('font-weight', '700', 'important');
            }

            // 消息块样式固化
            if (className.includes('pdf-message')) {
                el.style.setProperty('page-break-inside', 'avoid', 'important');
                el.style.setProperty('break-inside', 'avoid', 'important');
            }

            // 摘要区域样式固化
            if (className.includes('pdf-summary')) {
                el.style.setProperty('page-break-inside', 'avoid', 'important');
                el.style.setProperty('break-inside', 'avoid', 'important');
            }
        });

        // 最后：强制容器背景纯白
        rootElement.style.cssText = `
            width: 700px;
            overflow: visible;
            background-color: #ffffff;
            opacity: 1;
            padding: 20px;
        `;
    }

    /**
     * 格式化日期为文件名格式
     * @param {Date} date - 日期对象
     * @returns {string} 格式化后的日期字符串
     */
    formatDate(date) {
        return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    }

    /**
     * HTML转义
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 打开疗愈对话
     */
    async openTherapyDialog(drawingId, title) {
        // 动态加载疗愈对话组件
        if (!TherapyDialogComponent && window.TherapyDialogComponent) {
            TherapyDialogComponent = window.TherapyDialogComponent;
        }

        if (!TherapyDialogComponent) {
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
            onComplete: async (session) => {
                this.showToast('对话已保存！医生会看到你的分享 🌟');
                // 重新加载疗愈会话状态
                await this.loadTherapySessions();
                // 重新渲染页面
                await this.render();
            }
        });
        dialog.open();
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
