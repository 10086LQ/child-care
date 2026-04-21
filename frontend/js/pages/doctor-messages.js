/**
 * 医生端家庭沟通页面
 * 功能：医生与患儿双向沟通
 */

class DoctorMessagesPage {
    constructor(container) {
        this.container = container;
        this.user = null;
        this.conversations = [];      // 会话列表
        this.currentConversation = null; // 当前选中会话
        this.messages = [];           // 当前会话消息
        this.patients = [];           // 患者列表（用于新建会话）
        this.templates = [];          // 消息模板
        this.showTemplatePanel = false;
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

        // 加载数据
        await this.loadData();

        this.container.innerHTML = this.getHTML();
        this.attachEventListeners();
    }

    // 加载所有数据
    async loadData() {
        try {
            // 并行加载会话列表和模板
            const [convResponse, templateResponse, patientsResponse] = await Promise.all([
                window.authService.getDoctorConversations(),
                window.authService.getMessageTemplates(),
                window.authService.getPatients()
            ]);

            this.conversations = convResponse?.data || [];
            this.templates = templateResponse?.data || [];
            this.patients = patientsResponse?.data || [];

            // 默认模板
            if (this.templates.length === 0) {
                this.templates = this.getDefaultTemplates();
            }
        } catch (error) {
            console.error('加载数据失败:', error);
            this.conversations = [];
            this.templates = this.getDefaultTemplates();
            this.patients = [];
        }
    }

    // 默认模板
    getDefaultTemplates() {
        return [
            { icon: '🌟', title: '表现优秀', content: '今天的任务完成得很好！继续保持！', category: '鼓励' },
            { icon: '💪', title: '加油鼓励', content: '你做得很棒，要相信自己！', category: '鼓励' },
            { icon: '📅', title: '复诊提醒', content: '请记得按时复诊，如有问题随时联系。', category: '提醒' },
            { icon: '🎨', title: '绘画反馈', content: '你的画作很有创意，色彩搭配很棒！', category: '反馈' },
            { icon: '❤️', title: '关怀问候', content: '最近感觉怎么样？有需要帮助的地方吗？', category: '问候' },
            { icon: '🏥', title: '治疗进展', content: '治疗进展顺利，请保持积极心态。', category: '反馈' },
            { icon: '😊', title: '情绪很好', content: '看到你今天心情不错，继续保持好心情！', category: '反馈' },
            { icon: '📖', title: '阅读建议', content: '推荐你看一本有趣的绘本，期待你的分享！', category: '建议' },
            { icon: '⏰', title: '用药提醒', content: '记得按时服药哦，有任何不适随时告诉我。', category: '提醒' },
            { icon: '🌈', title: '开心每一天', content: '愿你每天都充满阳光和快乐！', category: '问候' },
        ];
    }

    getHTML() {
        return `
            <div class="doctor-messages-page">
                <!-- 主内容区域 -->
                <main class="messages-main">
                    <!-- 操作栏 -->
                    <div class="messages-toolbar">
                        <div class="search-box">
                            <input type="text" id="search-patient" placeholder="搜索患者...">
                        </div>
                        <button class="btn-new-chat" id="new-conversation-btn">
                            <span>➕</span> 新建会话
                        </button>
                    </div>

                    <div class="messages-layout">
                        <!-- 左侧：会话列表 -->
                        <div class="conversations-panel">
                            <div class="panel-header">
                                <h3>会话列表</h3>
                                <span class="conversation-count">${this.conversations.length} 个会话</span>
                            </div>
                            <div class="conversations-list" id="conversations-list">
                                ${this.renderConversations()}
                            </div>
                        </div>

                        <!-- 右侧：消息区域 -->
                        <div class="messages-panel" id="messages-panel">
                            ${this.currentConversation
                                ? this.renderMessageArea()
                                : this.renderEmptyState()}
                        </div>
                    </div>
                </main>

                <!-- 模板消息选择器 -->
                <div class="template-panel" id="template-panel">
                    <div class="template-header">
                        <h4>快捷回复</h4>
                        <button class="close-template-btn" id="close-template">✕</button>
                    </div>
                    <div class="template-list">
                        ${this.templates.map(t => `
                            <div class="template-item" data-content="${t.content}" data-title="${t.title}">
                                <span class="template-icon">${t.icon}</span>
                                <span class="template-title">${t.title}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- 新建会话弹窗 -->
                <div class="modal-overlay" id="new-conversation-modal" style="display: none;">
                    <div class="modal new-conversation-dialog">
                        <div class="modal-header">
                            <h3>选择患者</h3>
                            <button class="close-btn" id="close-new-conversation">✕</button>
                        </div>
                        <div class="modal-body">
                            <div class="patient-search">
                                <input type="text" id="search-new-patient" placeholder="搜索患者姓名...">
                            </div>
                            <div class="patient-list" id="patient-list">
                                ${this.renderPatientList()}
                            </div>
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
            </div>

            <style>
                /* ========================================
                   医生消息页面样式
                   ======================================== */

                .doctor-messages-page {
                    min-height: 100vh;
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                    display: flex;
                    flex-direction: column;
                    overflow-x: hidden;
                    max-width: 100vw;
                }

                /* ========================================
                   主内容区域
                   ======================================== */
                .messages-main {
                    flex: 1;
                    padding: 24px 32px;
                    max-width: 1400px;
                    margin: 0 auto;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* ========================================
                   操作栏
                   ======================================== */
                .messages-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 16px;
                    gap: 16px;
                }

                .messages-toolbar .search-box {
                    flex: 1;
                    max-width: 400px;
                }

                .messages-toolbar .search-box input {
                    width: 100%;
                    padding: 10px 16px;
                    border: 1px solid #DCDFE6;
                    border-radius: 8px;
                    font-size: 14px;
                    transition: all 0.3s;
                }

                .messages-toolbar .search-box input:focus {
                    outline: none;
                    border-color: #667eea;
                    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
                }

                .btn-new-chat {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 500;
                    transition: all 0.3s;
                    white-space: nowrap;
                }

                .btn-new-chat:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
                }

                /* ========================================
                   布局
                   ======================================== */
                .messages-layout {
                    display: flex;
                    gap: 16px;
                    height: calc(100vh - 180px);
                    min-height: 400px;
                }

                /* ========================================
                   会话列表面板
                   ======================================== */
                .conversations-panel {
                    width: 300px;
                    background: white;
                    border-radius: 12px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    border: 1px solid #EBEEF5;
                    flex-shrink: 0;
                }

                .conversations-panel .panel-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    border-bottom: 1px solid #EBEEF5;
                    flex-shrink: 0;
                }

                .conversations-panel .panel-header h3 {
                    margin: 0;
                    font-size: 15px;
                    color: #2C3E50;
                }

                .conversation-count {
                    font-size: 11px;
                    color: #909399;
                }

                .conversations-list {
                    flex: 1;
                    overflow-y: auto;
                    min-height: 0;
                }

                .conversation-item {
                    display: flex;
                    align-items: center;
                    padding: 10px 16px;
                    cursor: pointer;
                    border-bottom: 1px solid #F2F6FC;
                    transition: background 0.3s;
                }

                .conversation-item:hover {
                    background: #F5F7FA;
                }

                .conversation-item.active {
                    background: #E8F4FD;
                }

                .conversation-delete-btn {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    width: 20px;
                    height: 20px;
                    border: none;
                    background: transparent;
                    color: #C0C4CC;
                    font-size: 16px;
                    cursor: pointer;
                    border-radius: 50%;
                    display: none;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }

                .conversation-item:hover .conversation-delete-btn {
                    display: flex;
                }

                .conversation-delete-btn:hover {
                    background: #F56C6C;
                    color: white;
                }

                .conversation-item {
                    position: relative;
                }

                .conversation-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 16px;
                    font-weight: 600;
                    margin-right: 10px;
                    flex-shrink: 0;
                    overflow: hidden;
                }

                .conversation-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .conversation-info {
                    flex: 1;
                    min-width: 0;
                }

                .conversation-name {
                    font-size: 14px;
                    font-weight: 500;
                    color: #2C3E50;
                    margin-bottom: 2px;
                }

                .conversation-last-msg {
                    font-size: 12px;
                    color: #909399;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .conversation-meta {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                    gap: 4px;
                }

                .conversation-time {
                    font-size: 12px;
                    color: #C0C4CC;
                }

                .unread-badge {
                    background: #F56C6C;
                    color: white;
                    font-size: 11px;
                    padding: 2px 6px;
                    border-radius: 10px;
                    min-width: 18px;
                    text-align: center;
                }

                /* ========================================
                   会话列表空状态
                   ======================================== */
                .empty-conversations {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 60px 20px;
                    text-align: center;
                }

                .empty-conversations::before {
                    content: '💬';
                    font-size: 56px;
                    margin-bottom: 16px;
                    opacity: 0.6;
                }

                .empty-conversations p {
                    margin: 0;
                    font-size: 15px;
                    color: #606266;
                    font-weight: 500;
                }

                .empty-conversations .hint {
                    margin-top: 8px;
                    font-size: 13px;
                    color: #909399;
                    font-weight: normal;
                }

                /* ========================================
                   消息面板
                   ======================================== */
                .messages-panel {
                    flex: 1;
                    background: white;
                    border-radius: 12px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    border: 1px solid #EBEEF5;
                    min-width: 0;
                    min-height: 400px;
                }

                .empty-state {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    color: #909399;
                }

                .empty-state .empty-icon {
                    font-size: 48px;
                    margin-bottom: 12px;
                }

                .empty-state p {
                    font-size: 14px;
                }

                /* 消息区域头部 */
                .message-area-header {
                    display: flex;
                    align-items: center;
                    padding: 12px 16px;
                    border-bottom: 1px solid #EBEEF5;
                    background: #FAFAFA;
                    flex-shrink: 0;
                }

                .message-area-header .patient-avatar {
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 14px;
                    font-weight: 600;
                    margin-right: 10px;
                    overflow: hidden;
                }

                .message-area-header .patient-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .message-area-header .patient-info h3 {
                    margin: 0;
                    font-size: 14px;
                    color: #2C3E50;
                }

                .message-area-header .patient-info p {
                    margin: 2px 0 0;
                    font-size: 11px;
                    color: #909399;
                }

                /* 消息列表 */
                .messages-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: 12px;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    min-height: 0;
                }

                .message-bubble {
                    max-width: 70%;
                    padding: 10px 14px;
                    border-radius: 12px;
                    position: relative;
                }

                .message-bubble.sent {
                    align-self: flex-end;
                    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                    color: white;
                    border-bottom-right-radius: 4px;
                }

                .message-bubble.received {
                    align-self: flex-start;
                    background: #F5F7FA;
                    color: #2C3E50;
                    border-bottom-left-radius: 4px;
                }

                .message-bubble .message-text {
                    font-size: 13px;
                    line-height: 1.4;
                    word-break: break-word;
                }

                .message-bubble .message-time {
                    font-size: 10px;
                    margin-top: 4px;
                    opacity: 0.7;
                }

                .message-bubble.sent .message-time {
                    text-align: right;
                }

                .template-tag {
                    display: inline-block;
                    font-size: 10px;
                    padding: 2px 6px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 4px;
                    margin-bottom: 4px;
                }

                /* 消息输入区 */
                .message-input-area {
                    padding: 12px;
                    border-top: 1px solid #EBEEF5;
                    background: #FAFAFA;
                    flex-shrink: 0;
                }

                .input-tools {
                    display: flex;
                    gap: 8px;
                    margin-bottom: 8px;
                }

                .template-btn {
                    padding: 6px 12px;
                    background: #E8F4FD;
                    border: 1px solid #3498DB;
                    border-radius: 8px;
                    color: #3498DB;
                    font-size: 12px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    transition: all 0.3s;
                }

                .template-btn:hover {
                    background: #3498DB;
                    color: white;
                }

                .input-main {
                    display: flex;
                    gap: 10px;
                }

                .input-main textarea {
                    flex: 1;
                    padding: 10px;
                    border: 1px solid #DCDFE6;
                    border-radius: 8px;
                    font-size: 13px;
                    resize: none;
                    min-height: 36px;
                    max-height: 80px;
                    font-family: inherit;
                    box-sizing: border-box;
                }

                .input-main textarea:focus {
                    outline: none;
                    border-color: #3498DB;
                }

                .send-btn {
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .send-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
                }

                .send-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none;
                }

                /* ========================================
                   模板面板 - 紧凑美观设计
                   ======================================== */
                .template-panel {
                    position: fixed;
                    bottom: 100px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
                    width: auto;
                    max-width: 95vw;
                    overflow: hidden;
                    display: none;
                    z-index: 1000;
                    border: 1px solid #EBEEF5;
                }

                .template-panel.show {
                    display: block;
                    animation: slideUp 0.25s ease;
                }

                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateX(-50%) translateY(15px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(-50%) translateY(0);
                    }
                }

                .template-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 14px;
                    border-bottom: 1px solid #EBEEF5;
                    background: #FAFBFC;
                }

                .template-header h4 {
                    margin: 0;
                    font-size: 13px;
                    font-weight: 500;
                    color: #606266;
                }

                .close-template-btn {
                    background: none;
                    border: none;
                    font-size: 14px;
                    cursor: pointer;
                    color: #909399;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: all 0.2s;
                }

                .close-template-btn:hover {
                    background: #EBEEF5;
                    color: #606266;
                }

                .template-list {
                    padding: 10px;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .template-item {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 10px 16px;
                    border-radius: 20px;
                    cursor: pointer;
                    transition: all 0.2s;
                    background: #F5F7FA;
                    border: 1px solid transparent;
                    white-space: nowrap;
                }

                .template-item:hover {
                    background: #E8F4FD;
                    border-color: #3498DB;
                    transform: translateY(-1px);
                }

                .template-icon {
                    font-size: 15px;
                }

                .template-title {
                    font-size: 13px;
                    font-weight: 500;
                    color: #303133;
                }

                /* ========================================
                   新建会话弹窗
                   ======================================== */
                .new-conversation-dialog {
                    width: 480px;
                    max-height: 520px;
                }

                .patient-search {
                    padding: 12px 0;
                }

                .patient-search input {
                    width: 100%;
                    padding: 10px 14px;
                    border: 1px solid #DCDFE6;
                    border-radius: 8px;
                    font-size: 13px;
                    box-sizing: border-box;
                }

                .patient-list {
                    max-height: 380px;
                    overflow-y: auto;
                }

                .patient-item {
                    display: flex;
                    align-items: center;
                    padding: 12px 14px;
                    border-radius: 10px;
                    cursor: pointer;
                    transition: all 0.2s;
                    margin-bottom: 6px;
                }

                .patient-item:hover {
                    background: #E8F4FD;
                }

                .patient-item-avatar {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 16px;
                    font-weight: 600;
                    margin-right: 12px;
                    overflow: hidden;
                }

                .patient-item-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .patient-item-info h4 {
                    margin: 0;
                    font-size: 15px;
                    color: #2C3E50;
                    font-weight: 500;
                }

                .patient-item-info p {
                    margin: 4px 0 0;
                    font-size: 12px;
                    color: #909399;
                }

                /* ========================================
                   响应式
                   ======================================== */
                @media (max-width: 768px) {
                    html, body { overflow-x: hidden; }
                    .doctor-messages-page { overflow-x: hidden; }
                    .messages-main { padding: 12px; overflow-x: hidden; }
                    .messages-toolbar { flex-wrap: wrap; }
                    .messages-toolbar .search-box { max-width: 100%; }
                    .messages-layout {
                        flex-direction: column;
                        height: auto;
                        min-height: 500px;
                    }
                    .conversations-panel {
                        width: 100%;
                        max-height: 250px;
                    }
                    .messages-panel {
                        min-height: 350px;
                    }
                    /* 模板面板移动端优化 - 紧凑标签样式 */
                    .template-panel {
                        width: calc(100% - 24px);
                        max-width: calc(100vw - 24px);
                        left: 50%;
                        transform: translateX(-50%);
                        bottom: 70px;
                        border-radius: 12px;
                    }
                    .template-header {
                        padding: 8px 12px;
                    }
                    .template-header h4 {
                        font-size: 12px;
                    }
                    .template-list {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 6px;
                        padding: 8px;
                        max-height: 200px;
                        overflow-y: auto;
                    }
                    .template-item {
                        padding: 6px 10px;
                        border-radius: 14px;
                        white-space: nowrap;
                        flex: 0 0 auto;
                    }
                    .template-title {
                        font-size: 11px;
                    }
                    .template-icon {
                        font-size: 12px;
                    }
                    /* 消息输入区优化 */
                    .message-input-area { padding: 10px; }
                    .input-tools { flex-wrap: wrap; }
                    .input-main { flex-wrap: wrap; }
                    .input-main textarea { min-height: 40px; }
                    .send-btn { width: 100%; margin-top: 8px; }
                    /* 新建会话弹窗优化 */
                    .new-conversation-dialog { width: 95%; max-width: 95vw; }
                }

                @media (max-width: 480px) {
                    .messages-main { padding: 10px; }
                    .template-panel {
                        width: calc(100% - 16px);
                        max-width: calc(100vw - 16px);
                        bottom: 65px;
                        border-radius: 10px;
                    }
                    .template-header { padding: 6px 10px; }
                    .template-header h4 { font-size: 11px; }
                    .template-list {
                        gap: 5px;
                        padding: 6px;
                        max-height: 180px;
                    }
                    .template-item {
                        padding: 5px 8px;
                        border-radius: 12px;
                    }
                    .template-title { font-size: 10px; }
                    .template-icon { font-size: 11px; }
                    .btn-new-chat { padding: 8px 14px; font-size: 13px; }
                    .message-bubble { max-width: 85%; }
                }

                /* ========================================
                   底部
                   ======================================== */
                .page-footer {
                    padding: 12px 24px;
                    text-align: center;
                    color: #909399;
                    font-size: 12px;
                    flex-shrink: 0;
                }

                .page-footer .copyright {
                    margin: 0 0 6px 0;
                }

                .page-footer .icp-info {
                    display: flex;
                    justify-content: center;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                .page-footer .icp-info a {
                    color: #909399;
                    text-decoration: none;
                    transition: color 0.3s;
                }

                .page-footer .icp-info a:hover {
                    color: #3498DB;
                }

                .page-footer .police-record {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }

                .page-footer .police-icon {
                    width: 14px;
                    height: 14px;
                }
            </style>
        `;
    }

    // 渲染会话列表
    renderConversations() {
        if (this.conversations.length === 0) {
            return `
                <div class="empty-conversations">
                    <p>暂无会话</p>
                    <p class="hint">点击右上角"新建会话"开始沟通</p>
                </div>
            `;
        }

        return this.conversations.map(conv => {
            const patient = conv.patient || {};
            const name = patient.nickname || patient.username || '未知患者';
            const initial = name.charAt(0).toUpperCase();
            const lastMsg = conv.last_message || '暂无消息';
            const unreadCount = conv.unread_count || 0;
            const lastTime = conv.last_at ? this.formatTime(conv.last_at) : '';
            const isActive = this.currentConversation?.id === conv.id;

            // 头像：有头像显示图片，无头像显示首字母
            const avatarHTML = patient.avatar_url
                ? `<img src="${patient.avatar_url}?t=${Date.now()}" alt="${name}">`
                : initial;

            return `
                <div class="conversation-item ${isActive ? 'active' : ''}"
                     data-conversation-id="${conv.id}"
                     data-patient-id="${patient.id}">
                    <div class="conversation-avatar">${avatarHTML}</div>
                    <div class="conversation-info">
                        <div class="conversation-name">${name}</div>
                        <div class="conversation-last-msg">${lastMsg}</div>
                    </div>
                    <div class="conversation-meta">
                        ${lastTime ? `<span class="conversation-time">${lastTime}</span>` : ''}
                        ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ''}
                    </div>
                    <button class="conversation-delete-btn" data-conversation-id="${conv.id}" title="删除会话">×</button>
                </div>
            `;
        }).join('');
    }

    // 渲染消息区域
    renderMessageArea() {
        const patient = this.currentConversation?.patient || {};
        const name = patient.nickname || patient.username || '患者';
        const initial = name.charAt(0).toUpperCase();

        // 头像：有头像显示图片，无头像显示首字母
        const avatarHTML = patient.avatar_url
            ? `<img src="${patient.avatar_url}?t=${Date.now()}" alt="${name}">`
            : initial;

        // 获取患者档案信息
        const profile = patient.patient_profile || {};
        const age = profile.age ? `${profile.age}岁` : '';
        const guardian = profile.guardian_name || '';

        return `
            <div class="message-area-header">
                <div class="patient-avatar">${avatarHTML}</div>
                <div class="patient-info">
                    <h3>${name}</h3>
                    <p>${age}${age && guardian ? ' · ' : ''}${guardian ? `监护人：${guardian}` : ''}</p>
                </div>
            </div>
            <div class="messages-list" id="messages-list">
                ${this.renderMessages()}
            </div>
            <div class="message-input-area">
                <div class="input-tools">
                    <button class="template-btn" id="show-template-btn">
                        📝 快捷回复
                    </button>
                </div>
                <div class="input-main">
                    <textarea id="message-input" placeholder="输入消息..." rows="1"></textarea>
                    <button class="send-btn" id="send-message-btn">发送</button>
                </div>
            </div>
        `;
    }

    // 渲染消息列表
    renderMessages() {
        if (this.messages.length === 0) {
            return `
                <div class="empty-messages">
                    <p>暂无消息记录</p>
                    <p class="hint">发送第一条消息开始对话</p>
                </div>
            `;
        }

        return this.messages.map(msg => {
            const isSent = msg.sender_role === 'doctor';
            const time = new Date(msg.created_at).toLocaleString('zh-CN');

            return `
                <div class="message-bubble ${isSent ? 'sent' : 'received'}">
                    ${msg.is_template ? `<span class="template-tag">快捷回复</span>` : ''}
                    <div class="message-text">${msg.content}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
        }).join('');
    }

    // 渲染空状态
    renderEmptyState() {
        return `
            <div class="empty-state">
                <div class="empty-icon">💬</div>
                <p>选择一个会话开始沟通</p>
                <p class="hint">或点击"新建会话"与患者建立联系</p>
            </div>
        `;
    }

    // 渲染患者列表
    renderPatientList() {
        if (this.patients.length === 0) {
            return '<p class="no-patients">暂无可选患者</p>';
        }

        return this.patients.map(p => {
            const name = p.nickname || p.username || '未知';
            const initial = name.charAt(0).toUpperCase();
            const profile = p.patient_profile || {};
            const age = profile.age ? `${profile.age}岁` : '';

            // 头像：有头像显示图片，无头像显示首字母
            const avatarHTML = p.avatar_url
                ? `<img src="${p.avatar_url}?t=${Date.now()}" alt="${name}">`
                : initial;

            return `
                <div class="patient-item" data-patient-id="${p.id}">
                    <div class="patient-item-avatar">${avatarHTML}</div>
                    <div class="patient-item-info">
                        <h4>${name}</h4>
                        <p>${age || '年龄未知'}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 格式化时间
    formatTime(timeStr) {
        const date = new Date(timeStr);
        const now = new Date();
        const diff = now - date;

        // 今天
        if (diff < 86400000 && date.getDate() === now.getDate()) {
            return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        }
        // 昨天
        if (diff < 172800000 && date.getDate() === now.getDate() - 1) {
            return '昨天';
        }
        // 其他
        return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
    }

    // 绑定事件
    attachEventListeners() {
        // 新建会话按钮
        const newConvBtn = this.container.querySelector('#new-conversation-btn');
        if (newConvBtn) {
            newConvBtn.addEventListener('click', () => {
                this.showNewConversationModal();
            });
        }

        // 会话列表点击
        this.container.querySelectorAll('.conversation-item').forEach(item => {
            item.addEventListener('click', (e) => {
                // 如果点击的是删除按钮，不触发选中
                if (e.target.classList.contains('conversation-delete-btn')) {
                    return;
                }
                const convId = parseInt(item.dataset.conversationId);
                this.selectConversation(convId);
            });
        });

        // 删除会话按钮
        this.container.querySelectorAll('.conversation-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const convId = parseInt(btn.dataset.conversationId);
                this.deleteConversation(convId);
            });
        });

        // 发送消息
        const sendBtn = this.container.querySelector('#send-message-btn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => {
                this.handleSendMessage();
            });
        }

        // 消息输入框回车发送
        const input = this.container.querySelector('#message-input');
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleSendMessage();
                }
            });
        }

        // 显示模板面板
        const showTemplateBtn = this.container.querySelector('#show-template-btn');
        if (showTemplateBtn) {
            showTemplateBtn.addEventListener('click', () => {
                this.toggleTemplatePanel(true);
            });
        }

        // 关闭模板面板
        const closeTemplateBtn = this.container.querySelector('#close-template');
        if (closeTemplateBtn) {
            closeTemplateBtn.addEventListener('click', () => {
                this.toggleTemplatePanel(false);
            });
        }

        // 模板选择
        this.container.querySelectorAll('.template-item').forEach(item => {
            item.addEventListener('click', () => {
                const content = item.dataset.content;
                this.selectTemplate(content);
            });
        });

        // 关闭新建会话弹窗
        const closeNewConvBtn = this.container.querySelector('#close-new-conversation');
        if (closeNewConvBtn) {
            closeNewConvBtn.addEventListener('click', () => {
                this.hideNewConversationModal();
            });
        }

        // 患者选择
        this.container.querySelectorAll('.patient-item').forEach(item => {
            item.addEventListener('click', () => {
                const patientId = parseInt(item.dataset.patientId);
                this.startNewConversation(patientId);
            });
        });

        // 搜索患者
        const searchInput = this.container.querySelector('#search-patient');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterConversations(e.target.value);
            });
        }

        // 搜索新患者
        const searchNewPatient = this.container.querySelector('#search-new-patient');
        if (searchNewPatient) {
            searchNewPatient.addEventListener('input', (e) => {
                this.filterPatients(e.target.value);
            });
        }
    }

    // 选择会话
    async selectConversation(convId) {
        try {
            // 加载消息
            const response = await window.authService.getConversationMessages(convId);
            this.messages = response?.data || [];

            // 更新当前会话
            this.currentConversation = this.conversations.find(c => c.id === convId);

            // 标记已读
            await window.authService.markConversationRead(convId);

            // 更新UI
            const panel = this.container.querySelector('#messages-panel');
            if (panel) {
                panel.innerHTML = this.renderMessageArea();
            }

            // 更新会话列表高亮
            this.container.querySelectorAll('.conversation-item').forEach(item => {
                item.classList.remove('active');
                if (parseInt(item.dataset.conversationId) === convId) {
                    item.classList.add('active');
                }
            });

            // 重新绑定事件
            this.attachEventListeners();

            // 滚动到底部
            this.scrollToBottom();
        } catch (error) {
            console.error('加载消息失败:', error);
        }
    }

    // 发送消息
    async handleSendMessage() {
        const input = this.container.querySelector('#message-input');
        if (!input) return;

        const content = input.value.trim();
        if (!content) return;

        if (!this.currentConversation) {
            alert('请先选择一个会话');
            return;
        }

        try {
            const sendBtn = this.container.querySelector('#send-message-btn');
            if (sendBtn) {
                sendBtn.disabled = true;
                sendBtn.textContent = '发送中...';
            }

            await window.authService.sendConversationMessage(this.currentConversation.id, {
                content: content
            });

            // 清空输入框
            input.value = '';

            // 重新加载消息
            await this.selectConversation(this.currentConversation.id);

            // 重新加载会话列表
            await this.loadConversations();
        } catch (error) {
            console.error('发送消息失败:', error);
            alert('发送失败: ' + error.message);
        } finally {
            const sendBtn = this.container.querySelector('#send-message-btn');
            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.textContent = '发送';
            }
        }
    }

    // 切换模板面板
    toggleTemplatePanel(show) {
        const panel = this.container.querySelector('#template-panel');
        if (panel) {
            if (show) {
                panel.classList.add('show');
            } else {
                panel.classList.remove('show');
            }
        }
    }

    // 选择模板
    selectTemplate(content) {
        const input = this.container.querySelector('#message-input');
        if (input) {
            input.value = content;
            input.focus();
        }
        this.toggleTemplatePanel(false);
    }

    // 显示新建会话弹窗
    showNewConversationModal() {
        const modal = this.container.querySelector('#new-conversation-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    // 隐藏新建会话弹窗
    hideNewConversationModal() {
        const modal = this.container.querySelector('#new-conversation-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // 开始新会话
    async startNewConversation(patientId) {
        try {
            // 检查是否已有会话
            const existingConv = this.conversations.find(c => c.patient_id === patientId);
            if (existingConv) {
                // 直接选择已有会话
                await this.selectConversation(existingConv.id);
                this.hideNewConversationModal();
                return;
            }

            // 创建新会话
            const response = await window.authService.createConversation(patientId);
            const newConv = response?.data;

            if (newConv) {
                // 重新加载会话列表
                await this.loadConversations();

                // 选择新会话
                await this.selectConversation(newConv.id);

                // 关闭弹窗
                this.hideNewConversationModal();
            }
        } catch (error) {
            console.error('创建会话失败:', error);
            alert('创建会话失败: ' + error.message);
        }
    }

    // 加载会话列表
    async loadConversations() {
        try {
            const response = await window.authService.getDoctorConversations();
            this.conversations = response?.data || [];

            // 更新UI
            const list = this.container.querySelector('#conversations-list');
            if (list) {
                list.innerHTML = this.renderConversations();
            }

            // 重新绑定事件
            this.container.querySelectorAll('.conversation-item').forEach(item => {
                item.addEventListener('click', () => {
                    const convId = parseInt(item.dataset.conversationId);
                    this.selectConversation(convId);
                });
            });
        } catch (error) {
            console.error('加载会话列表失败:', error);
        }
    }

    // 过滤会话
    filterConversations(keyword) {
        const items = this.container.querySelectorAll('.conversation-item');
        items.forEach(item => {
            const name = item.querySelector('.conversation-name')?.textContent.toLowerCase() || '';
            if (name.includes(keyword.toLowerCase())) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // 过滤患者
    filterPatients(keyword) {
        const items = this.container.querySelectorAll('.patient-item');
        items.forEach(item => {
            const name = item.querySelector('h4')?.textContent.toLowerCase() || '';
            if (name.includes(keyword.toLowerCase())) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // 删除会话
    async deleteConversation(convId) {
        if (!confirm('确定要删除这个会话吗？删除后聊天记录将无法恢复。')) {
            return;
        }

        try {
            await window.authService.deleteConversation(convId);

            // 如果删除的是当前选中的会话，清空消息区域
            if (this.currentConversation?.id === convId) {
                this.currentConversation = null;
                this.messages = [];
            }

            // 重新加载会话列表
            await this.loadConversations();

            // 更新消息区域
            const panel = this.container.querySelector('#messages-panel');
            if (panel && !this.currentConversation) {
                panel.innerHTML = this.renderEmptyState();
            }
        } catch (error) {
            console.error('删除会话失败:', error);
            alert('删除失败: ' + error.message);
        }
    }

    // 滚动到底部
    scrollToBottom() {
        const list = this.container.querySelector('#messages-list');
        if (list) {
            list.scrollTop = list.scrollHeight;
        }
    }

    destroy() {
        // 恢复患儿端导航栏
        const navigation = document.getElementById('navigation');
        if (navigation) {
            navigation.style.display = '';
        }
    }
}

// 导出
window.DoctorMessagesPage = DoctorMessagesPage;
export { DoctorMessagesPage };
