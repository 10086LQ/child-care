/**
 * AI叙事疗愈对话弹窗组件
 * 用于在绘画完成后与AI进行对话
 * 支持语音输入和语音朗读
 */

export class TherapyDialogComponent {
    constructor(options = {}) {
        this.drawingId = options.drawingId;
        this.drawingTitle = options.drawingTitle || '我的作品';
        this.onClose = options.onClose || (() => {});
        this.onComplete = options.onComplete || (() => {});

        this.sessionId = null;
        this.messages = [];
        this.isOpen = false;

        this.container = null;
        this.messagesContainer = null;
        this.inputElement = null;

        // 语音相关
        this.recognition = null;
        this.isRecording = false;
        this.speechSynthesis = window.speechSynthesis;
        this.currentUtterance = null;
        this.isSpeaking = false;
    }

    /**
     * 初始化语音识别
     */
    initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('浏览器不支持语音识别');
            return false;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'zh-CN';

        this.recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0].transcript)
                .join('');

            if (this.inputElement) {
                this.inputElement.value = transcript;
            }
        };

        this.recognition.onend = () => {
            this.isRecording = false;
            this.updateMicButtonState(false);
        };

        this.recognition.onerror = (event) => {
            console.error('语音识别错误:', event.error);
            this.isRecording = false;
            this.updateMicButtonState(false);
            if (event.error === 'not-allowed') {
                this.showError('请允许麦克风权限后再试');
            }
        };

        return true;
    }

    /**
     * 更新麦克风按钮状态
     */
    updateMicButtonState(isRecording) {
        const micBtn = document.getElementById('therapy-mic-btn');
        if (micBtn) {
            micBtn.classList.toggle('recording', isRecording);
            // 通过CSS来控制SVG的显示/隐藏，不需要修改innerHTML
        }
    }

    /**
     * 切换语音识别
     */
    toggleSpeechRecognition() {
        if (!this.recognition) {
            if (!this.initSpeechRecognition()) {
                this.showError('您的浏览器不支持语音输入');
                return;
            }
        }

        if (this.isRecording) {
            this.recognition.stop();
            this.isRecording = false;
        } else {
            this.recognition.start();
            this.isRecording = true;
        }
        this.updateMicButtonState(this.isRecording);
    }

    /**
     * 朗读文本
     */
    speakText(text) {
        // 如果正在朗读，先停止
        if (this.isSpeaking) {
            this.speechSynthesis.cancel();
            this.isSpeaking = false;
            return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.9; // 稍慢一点，适合儿童
        utterance.pitch = 1.1; // 稍高一点，更可爱
        utterance.volume = 1;

        utterance.onstart = () => {
            this.isSpeaking = true;
        };

        utterance.onend = () => {
            this.isSpeaking = false;
        };

        utterance.onerror = () => {
            this.isSpeaking = false;
        };

        this.currentUtterance = utterance;
        this.speechSynthesis.speak(utterance);
    }

    /**
     * 打开对话弹窗
     */
    async open() {
        if (this.isOpen) return;

        this.isOpen = true;
        this.render();
        await this.createSession();
    }

    /**
     * 渲染弹窗
     */
    render() {
        // 移除已存在的弹窗
        const existing = document.getElementById('therapy-dialog-overlay');
        if (existing) {
            existing.remove();
        }

        const overlay = document.createElement('div');
        overlay.id = 'therapy-dialog-overlay';
        overlay.innerHTML = `
            <div class="therapy-dialog">
                <div class="therapy-dialog-header">
                    <div class="ai-avatar-wrapper">
                        <div class="ai-avatar">🌱</div>
                        <div class="avatar-sparkle"></div>
                    </div>
                    <div class="header-info">
                        <h3>小语的画语时光</h3>
                        <p>来聊聊你的画吧！</p>
                    </div>
                    <button class="close-btn" id="therapy-close-btn"></button>
                </div>

                <div class="therapy-dialog-messages" id="therapy-messages">
                    <div class="message ai-message">
                        <div class="message-avatar">🌱</div>
                        <div class="message-content speakable" data-text="">
                            <span class="loading-dots">小语正在思考</span>
                        </div>
                        <div class="speak-hint">点击朗读 🔊</div>
                    </div>
                </div>

                <div class="therapy-dialog-input">
                    <div class="input-wrapper">
                        <textarea
                            id="therapy-input"
                            placeholder="输入你的回答..."
                            rows="2"
                        ></textarea>
                    </div>
                    <button class="mic-btn" id="therapy-mic-btn" title="语音输入">🎤</button>
                    <button class="send-btn" id="therapy-send-btn">
                        <span class="send-icon">📤</span>
                        <span>发送</span>
                    </button>
                </div>

                <div class="therapy-dialog-footer">
                    <button class="end-btn" id="therapy-end-btn">
                        <span>✨</span> 结束对话
                    </button>
                </div>
            </div>

            <style>
                /* 遮罩层 - 添加毛玻璃效果 */
                #therapy-dialog-overlay {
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
                .therapy-dialog {
                    background: white;
                    border-radius: 28px;
                    width: 95%;
                    max-width: 720px;
                    max-height: 90vh;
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
                .therapy-dialog-header {
                    display: flex;
                    align-items: center;
                    padding: 24px 28px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    gap: 16px;
                    position: relative;
                }

                .ai-avatar-wrapper {
                    position: relative;
                }

                .ai-avatar {
                    width: 64px;
                    height: 64px;
                    background: rgba(255, 255, 255, 0.95);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 32px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                }

                .avatar-sparkle {
                    position: absolute;
                    top: -4px;
                    right: -4px;
                    width: 24px;
                    height: 24px;
                    background: linear-gradient(135deg, #FFD700, #FFA500);
                    border-radius: 50%;
                    animation: sparklePulse 2s ease-in-out infinite;
                }

                .avatar-sparkle::before {
                    content: '✨';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    font-size: 12px;
                }

                @keyframes sparklePulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(0.8); }
                }

                .header-info h3 {
                    margin: 0;
                    font-size: 22px;
                    font-weight: 600;
                    color: white;
                    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
                }

                .header-info p {
                    margin: 8px 0 0;
                    font-size: 15px;
                    color: rgba(255, 255, 255, 0.9);
                }

                /* 关闭按钮 - 重新设计 */
                .close-btn {
                    position: absolute;
                    top: 18px;
                    right: 18px;
                    width: 40px;
                    height: 40px;
                    border: none;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 50%;
                    font-size: 0;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                }

                .close-btn::before,
                .close-btn::after {
                    content: '';
                    position: absolute;
                    width: 18px;
                    height: 2px;
                    background: white;
                    border-radius: 1px;
                    transition: all 0.3s ease;
                }

                .close-btn::before {
                    transform: rotate(45deg);
                }

                .close-btn::after {
                    transform: rotate(-45deg);
                }

                .close-btn:hover {
                    background: rgba(255, 255, 255, 0.35);
                    transform: rotate(90deg);
                }

                .close-btn:active {
                    transform: rotate(90deg) scale(0.9);
                }

                /* 消息区域 - 更大更舒适 */
                .therapy-dialog-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 28px;
                    display: flex;
                    flex-direction: column;
                    gap: 18px;
                    min-height: 400px;
                    max-height: 500px;
                    background: linear-gradient(180deg, #FAFBFC 0%, #F5F7FA 100%);
                }

                .message {
                    display: flex;
                    max-width: 85%;
                    gap: 12px;
                    align-items: flex-end;
                }

                .ai-message {
                    align-self: flex-start;
                    cursor: pointer;
                }

                .ai-message:hover .speak-hint {
                    opacity: 1;
                }

                .patient-message {
                    align-self: flex-end;
                    flex-direction: row-reverse;
                }

                .message-avatar {
                    width: 36px;
                    height: 36px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 18px;
                    flex-shrink: 0;
                }

                .patient-message .message-avatar {
                    background: linear-gradient(135deg, #FFB6D9 0%, #A8D8EA 100%);
                }

                .message-content {
                    padding: 16px 20px;
                    border-radius: 20px;
                    font-size: 16px;
                    line-height: 1.7;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                    transition: all 0.2s ease;
                }

                .ai-message .message-content {
                    background: white;
                    color: #2C3E50;
                    border-bottom-left-radius: 8px;
                    border: 1px solid rgba(0, 0, 0, 0.05);
                }

                .ai-message .message-content:hover {
                    background: #F8F9FF;
                    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
                }

                .ai-message .message-content.speaking {
                    background: linear-gradient(135deg, #E8F4FD 0%, #F0F5FF 100%);
                    border-color: #667eea;
                }

                .patient-message .message-content {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-bottom-right-radius: 8px;
                }

                /* 朗读提示 */
                .speak-hint {
                    font-size: 11px;
                    color: #909399;
                    margin-left: 48px;
                    margin-top: 4px;
                    opacity: 0;
                    transition: opacity 0.2s ease;
                }

                .loading-dots::after {
                    content: '...';
                    animation: dots 1.5s infinite;
                }

                @keyframes dots {
                    0%, 20% { content: '.'; }
                    40% { content: '..'; }
                    60%, 100% { content: '...'; }
                }

                /* 输入区域 */
                .therapy-dialog-input {
                    display: flex;
                    gap: 10px;
                    padding: 18px 24px;
                    border-top: 1px solid #EBEEF5;
                    background: white;
                    align-items: flex-end;
                }

                .input-wrapper {
                    flex: 1;
                    position: relative;
                }

                .therapy-dialog-input textarea {
                    width: 100%;
                    padding: 14px 16px;
                    border: 2px solid #E4E7ED;
                    border-radius: 20px;
                    font-size: 16px;
                    resize: none;
                    font-family: inherit;
                    transition: all 0.3s ease;
                    background: #FAFBFC;
                    min-height: 52px;
                    box-sizing: border-box;
                }

                .therapy-dialog-input textarea:focus {
                    outline: none;
                    border-color: #667eea;
                    background: white;
                    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
                }

                .therapy-dialog-input textarea::placeholder {
                    color: #C0C4CC;
                }

                /* 麦克风按钮 */
                .mic-btn {
                    width: 48px;
                    height: 48px;
                    border: none;
                    background: #F5F7FA;
                    border-radius: 50%;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 22px;
                    flex-shrink: 0;
                }

                .mic-btn:hover {
                    background: #E8E4F0;
                    transform: scale(1.05);
                }

                .mic-btn:active {
                    transform: scale(0.95);
                }

                .mic-btn.recording {
                    background: #FEF0F0;
                    animation: micPulse 1.2s ease-in-out infinite;
                }

                @keyframes micPulse {
                    0%, 100% {
                        transform: scale(1);
                    }
                    50% {
                        transform: scale(1.08);
                    }
                }

                .send-btn {
                    padding: 14px 28px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 20px;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
                }

                .send-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
                }

                .send-btn:active {
                    transform: translateY(0);
                }

                .send-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .send-icon {
                    font-size: 16px;
                }

                /* 底部区域 */
                .therapy-dialog-footer {
                    padding: 16px 24px;
                    text-align: center;
                    background: linear-gradient(180deg, #FAFBFC 0%, #F5F7FA 100%);
                    border-top: 1px solid #EBEEF5;
                }

                .end-btn {
                    padding: 14px 32px;
                    background: white;
                    color: #606266;
                    border: 2px solid #E4E7ED;
                    border-radius: 24px;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                }

                .end-btn:hover {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-color: transparent;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
                }

                /* 滚动条美化 */
                .therapy-dialog-messages::-webkit-scrollbar {
                    width: 6px;
                }

                .therapy-dialog-messages::-webkit-scrollbar-track {
                    background: transparent;
                }

                .therapy-dialog-messages::-webkit-scrollbar-thumb {
                    background: rgba(0, 0, 0, 0.15);
                    border-radius: 3px;
                }

                .therapy-dialog-messages::-webkit-scrollbar-thumb:hover {
                    background: rgba(0, 0, 0, 0.25);
                }

                /* 继续对话提示样式 */
                .session-resume-notice {
                    text-align: center;
                    padding: 10px 16px;
                    margin-bottom: 12px;
                    background: linear-gradient(135deg, #E6F7FF 0%, #F0F5FF 100%);
                    border-radius: 12px;
                    font-size: 13px;
                    color: #1890FF;
                    border: 1px solid rgba(24, 144, 255, 0.2);
                }

                /* 响应式设计 */
                @media (max-width: 768px) {
                    .therapy-dialog {
                        width: 100%;
                        max-width: 100%;
                        height: 100%;
                        max-height: 100%;
                        border-radius: 0;
                    }

                    .therapy-dialog-messages {
                        min-height: 50vh;
                        max-height: 55vh;
                    }

                    .therapy-dialog-header {
                        padding: 16px 20px;
                    }

                    .ai-avatar {
                        width: 48px;
                        height: 48px;
                        font-size: 24px;
                    }

                    .header-info h3 {
                        font-size: 18px;
                    }

                    .header-info p {
                        font-size: 13px;
                    }
                }
            </style>
        `;

        document.body.appendChild(overlay);
        this.container = overlay;
        this.messagesContainer = document.getElementById('therapy-messages');
        this.inputElement = document.getElementById('therapy-input');

        // 绑定事件
        this.attachEventListeners();
    }

    /**
     * 绑定事件监听器
     */
    attachEventListeners() {
        // 关闭按钮
        document.getElementById('therapy-close-btn')?.addEventListener('click', () => {
            this.close();
        });

        // 发送按钮
        document.getElementById('therapy-send-btn')?.addEventListener('click', () => {
            this.sendMessage();
        });

        // 麦克风按钮
        document.getElementById('therapy-mic-btn')?.addEventListener('click', () => {
            this.toggleSpeechRecognition();
        });

        // 结束对话按钮
        document.getElementById('therapy-end-btn')?.addEventListener('click', () => {
            this.endSession();
        });

        // 回车发送
        this.inputElement?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // 点击遮罩关闭
        this.container?.addEventListener('click', (e) => {
            if (e.target === this.container) {
                this.close();
            }
        });

        // 消息区域点击事件（用于点读）
        this.messagesContainer?.addEventListener('click', (e) => {
            const messageContent = e.target.closest('.ai-message .message-content');
            if (messageContent && !messageContent.querySelector('.loading-dots')) {
                const text = messageContent.textContent;
                if (text) {
                    // 切换朗读状态
                    messageContent.classList.toggle('speaking');
                    this.speakText(text);

                    // 朗读结束后移除样式
                    setTimeout(() => {
                        messageContent.classList.remove('speaking');
                    }, text.length * 200 + 500);
                }
            }
        });
    }

    /**
     * 创建疗愈会话
     */
    async createSession() {
        try {
            const response = await window.authService.request('/therapy/sessions', {
                method: 'POST',
                body: JSON.stringify({
                    drawing_id: this.drawingId
                })
            });

            console.log('创建会话响应:', response);

            if (response.data) {
                this.sessionId = response.data.id;
                this.messages = response.data.messages || [];
                console.log('加载的消息:', this.messages);
                console.log('消息数量:', this.messages.length);

                // 如果是恢复已有会话，显示提示
                if (response.message === '已有进行中的会话' && this.messages.length > 0) {
                    // 在消息列表前添加提示
                    const noticeDiv = document.createElement('div');
                    noticeDiv.className = 'session-resume-notice';
                    noticeDiv.innerHTML = `
                        <span>📚 继续上次的对话</span>
                    `;
                    this.messagesContainer?.prepend(noticeDiv);
                }

                this.renderMessages();
            }
        } catch (error) {
            console.error('创建会话失败:', error);
            this.showError('无法开始对话，请稍后重试');
        }
    }

    /**
     * 发送消息
     */
    async sendMessage() {
        const content = this.inputElement?.value.trim();
        if (!content || !this.sessionId) return;

        // 清空输入框
        this.inputElement.value = '';

        // 显示用户消息
        this.addMessage('patient', content);

        // 禁用发送按钮
        const sendBtn = document.getElementById('therapy-send-btn');
        if (sendBtn) sendBtn.disabled = true;

        // 显示AI思考中
        const loadingMsg = this.addMessage('ai', '', true);

        try {
            const response = await window.authService.request(`/therapy/sessions/${this.sessionId}/messages`, {
                method: 'POST',
                body: JSON.stringify({ content })
            });

            // 移除加载动画
            if (loadingMsg) loadingMsg.remove();

            // 显示AI回复
            if (response.data?.ai_message) {
                this.addMessage('ai', response.data.ai_message.content);
            }
        } catch (error) {
            console.error('发送消息失败:', error);
            if (loadingMsg) loadingMsg.remove();
            this.showError('发送失败，请重试');
        } finally {
            if (sendBtn) sendBtn.disabled = false;
        }
    }

    /**
     * 添加消息到对话区域
     */
    addMessage(role, content, isLoading = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role === 'ai' ? 'ai-message' : 'patient-message'}`;

        if (role === 'ai') {
            messageDiv.innerHTML = `
                <div class="message-avatar">🌱</div>
                <div class="message-content speakable" data-text="${this.escapeHtml(content)}">
                    ${isLoading ? '<span class="loading-dots">小语正在思考</span>' : this.escapeHtml(content)}
                </div>
                ${!isLoading ? '<div class="speak-hint">点击朗读 🔊</div>' : ''}
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-avatar">👤</div>
                <div class="message-content">${this.escapeHtml(content)}</div>
            `;
        }

        this.messagesContainer?.appendChild(messageDiv);
        this.scrollToBottom();
        return messageDiv;
    }

    /**
     * 渲染所有消息
     */
    renderMessages() {
        if (!this.messagesContainer) return;

        this.messagesContainer.innerHTML = '';
        this.messages.forEach(msg => {
            if (msg.role === 'ai') {
                this.messagesContainer.innerHTML += `
                    <div class="message ai-message">
                        <div class="message-avatar">🌱</div>
                        <div class="message-content speakable" data-text="${this.escapeHtml(msg.content)}">${this.escapeHtml(msg.content)}</div>
                        <div class="speak-hint">点击朗读 🔊</div>
                    </div>
                `;
            } else {
                this.messagesContainer.innerHTML += `
                    <div class="message patient-message">
                        <div class="message-avatar">👤</div>
                        <div class="message-content">${this.escapeHtml(msg.content)}</div>
                    </div>
                `;
            }
        });
        this.scrollToBottom();
    }

    /**
     * 结束会话
     */
    async endSession() {
        if (!this.sessionId) {
            this.close();
            return;
        }

        try {
            const response = await window.authService.request(`/therapy/sessions/${this.sessionId}/end`, {
                method: 'PUT'
            });

            this.onComplete(response.data);
            this.close();
        } catch (error) {
            console.error('结束会话失败:', error);
            this.close();
        }
    }

    /**
     * 关闭弹窗
     */
    close() {
        // 停止语音识别
        if (this.isRecording && this.recognition) {
            this.recognition.stop();
            this.isRecording = false;
        }

        // 停止语音朗读
        if (this.isSpeaking) {
            this.speechSynthesis.cancel();
            this.isSpeaking = false;
        }

        if (this.container) {
            this.container.remove();
        }
        this.isOpen = false;
        this.onClose();
    }

    /**
     * 滚动到底部
     */
    scrollToBottom() {
        if (this.messagesContainer) {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
    }

    /**
     * 显示错误
     */
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message ai-message';
        errorDiv.innerHTML = `
            <div class="message-avatar">⚠️</div>
            <div class="message-content" style="background: #FFF0F0; color: #F56C6C; border: 1px solid #FDE2E2;">
                ${message}
            </div>
        `;
        this.messagesContainer?.appendChild(errorDiv);
    }

    /**
     * HTML转义
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 挂载到全局
window.TherapyDialogComponent = TherapyDialogComponent;
