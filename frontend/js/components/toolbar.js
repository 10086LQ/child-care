/**
 * 工具栏组件 - 绘画工具选择界面
 */

class ToolbarComponent {
    constructor(container, drawingService, resourceLoader, storageService) {
        this.container = container;
        this.drawingService = drawingService;
        this.resourceLoader = resourceLoader;
        this.storageService = storageService;
        
        // 工具栏状态
        this.currentTool = 'brush';
        this.currentColor = '#000000';
        this.currentSize = 5;
        
        // 资源数据
        this.stickers = [];
        this.stamps = [];
        this.templates = [];
        
        // 录音数据
        this.currentAudioData = null;
        this.audioRecorderComponent = null;
        
        // UI元素引用
        this.toolbarElement = null;
        this.stickerPanel = null;
        this.stampPanel = null;
        this.templatePanel = null;
        this.audioRecorderModal = null;
    }

    /**
     * 初始化工具栏
     */
    async init() {
        if (!this.container) {
            console.error('工具栏容器不存在');
            return;
        }

        // 加载资源
        await this.loadResources();
        
        // 渲染工具栏
        this.render();
        
        // 设置事件监听器
        this.setupEventListeners();
        
        console.log('工具栏组件已初始化');
    }

    /**
     * 加载贴纸、印章和模板资源
     */
    async loadResources() {
        try {
            if (this.resourceLoader) {
                this.stickers = await this.resourceLoader.loadStickers();
                this.stamps = await this.resourceLoader.loadStamps();
                this.templates = await this.resourceLoader.loadTemplates();
                
                console.log(`已加载 ${this.stickers.length} 个贴纸, ${this.stamps.length} 个印章, ${this.templates.length} 个模板`);
            }
        } catch (error) {
            console.error('加载资源失败:', error);
        }
    }

    /**
     * 渲染工具栏
     */
    render() {
        if (!this.container) return;

        // 颜色选项(至少8种)
        const colors = [
            { name: '黑色', value: '#000000' },
            { name: '红色', value: '#FF6B6B' },
            { name: '橙色', value: '#FFA500' },
            { name: '黄色', value: '#FFD93D' },
            { name: '绿色', value: '#6BCF7F' },
            { name: '蓝色', value: '#4ECDC4' },
            { name: '紫色', value: '#A78BFA' },
            { name: '粉色', value: '#FF8DC7' },
            { name: '棕色', value: '#A0826D' },
            { name: '白色', value: '#FFFFFF' }
        ];

        // 画笔粗细选项(至少3种)
        const sizes = [
            { name: '细', value: 2 },
            { name: '中', value: 5 },
            { name: '粗', value: 10 },
            { name: '特粗', value: 15 }
        ];

        this.container.innerHTML = `
            <div class="toolbar">
                <!-- 工具选择区 -->
                <div class="toolbar-section">
                    <button class="tool-btn active" data-tool="brush" title="画笔">
                        <span class="tool-icon">🖌️</span>
                        <span class="tool-label">画笔</span>
                    </button>
                    <button class="tool-btn" data-tool="eraser" title="橡皮擦">
                        <span class="tool-icon">🧹</span>
                        <span class="tool-label">橡皮擦</span>
                    </button>
                    <button class="tool-btn" data-tool="fill" title="油漆桶">
                        <span class="tool-icon">🪣</span>
                        <span class="tool-label">填充</span>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 魔法画笔区 -->
                <div class="toolbar-section magic-brushes">
                    <label class="section-label">✨ 魔法画笔:</label>
                    <div class="magic-tools">
                        <button class="tool-btn magic-btn" data-tool="glow" title="发光画笔 - 霓虹效果">
                            <span class="tool-icon">💫</span>
                            <span class="tool-label">发光</span>
                        </button>
                        <button class="tool-btn magic-btn" data-tool="rainbow" title="彩虹画笔 - 绚丽彩虹">
                            <span class="tool-icon">🌈</span>
                            <span class="tool-label">彩虹</span>
                        </button>
                        <button class="tool-btn magic-btn" data-tool="stars" title="星星画笔 - 闪烁星星">
                            <span class="tool-icon">⭐</span>
                            <span class="tool-label">星星</span>
                        </button>
                        <button class="tool-btn magic-btn" data-tool="bubbles" title="泡泡画笔 - 梦幻泡泡">
                            <span class="tool-icon">🫧</span>
                            <span class="tool-label">泡泡</span>
                        </button>
                    </div>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 颜色选择区 -->
                <div class="toolbar-section color-section">
                    <label class="section-label">颜色:</label>
                    <div class="color-picker">
                        ${colors.map(color => `
                            <button
                                class="color-option ${color.value === this.currentColor ? 'active' : ''}"
                                data-color="${color.value}"
                                style="background-color: ${color.value}; ${color.value === '#FFFFFF' ? 'border: 2px solid #ddd;' : ''}"
                                title="${color.name}"
                            ></button>
                        `).join('')}
                        <!-- 自定义颜色选择器 -->
                        <div class="custom-color-picker">
                            <input
                                type="color"
                                id="custom-color-input"
                                class="color-input"
                                value="${this.currentColor}"
                                title="选择自定义颜色"
                            />
                            <label for="custom-color-input" class="color-input-label" title="调色盘">
                                <span class="palette-icon">🎨</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 粗细选择区 -->
                <div class="toolbar-section size-section">
                    <label class="section-label">粗细:</label>
                    <div class="size-picker">
                        ${sizes.map(size => `
                            <button
                                class="size-option ${size.value === this.currentSize ? 'active' : ''}"
                                data-size="${size.value}"
                                title="${size.name}"
                            >
                                <span class="size-line" style="width: 30px; height: ${size.value}px;"></span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 装饰工具区 -->
                <div class="toolbar-section">
                    <button class="tool-btn" data-action="stickers" title="贴纸">
                        <span class="tool-icon">⭐</span>
                        <span class="tool-label">贴纸</span>
                    </button>
                    <button class="tool-btn" data-action="stamps" title="印章">
                        <span class="tool-icon">🎨</span>
                        <span class="tool-label">印章</span>
                    </button>
                    <button class="tool-btn" data-action="templates" title="模板">
                        <span class="tool-icon">📋</span>
                        <span class="tool-label">模板</span>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 操作按钮区 -->
                <div class="toolbar-section">
                    <button class="action-btn" data-action="undo" title="撤销">
                        <span class="action-icon">↶</span>
                        <span class="action-label">撤销</span>
                    </button>
                    <button class="action-btn" data-action="redo" title="重做">
                        <span class="action-icon">↷</span>
                        <span class="action-label">重做</span>
                    </button>
                    <button class="action-btn" data-action="clear" title="清空">
                        <span class="action-icon">🗑️</span>
                        <span class="action-label">清空</span>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 保存和导出区 -->
                <div class="toolbar-section">
                    <button class="action-btn primary" data-action="save" title="保存作品">
                        <span class="action-icon">💾</span>
                        <span class="action-label">保存</span>
                    </button>
                    <button class="action-btn" data-action="export" title="导出图片">
                        <span class="action-icon">📥</span>
                        <span class="action-label">导出</span>
                    </button>
                    <button class="action-btn" data-action="record-story" title="录制语音故事">
                        <span class="action-icon">🎤</span>
                        <span class="action-label">录音</span>
                    </button>
                    <button class="action-btn" data-action="portfolio" title="查看作品集">
                        <span class="action-icon">🖼️</span>
                        <span class="action-label">作品集</span>
                    </button>
                </div>
            </div>

            <!-- 贴纸选择面板 -->
            <div class="resource-panel sticker-panel" style="display: none;">
                <div class="panel-header">
                    <h3>选择贴纸</h3>
                    <button class="panel-close">✕</button>
                </div>
                <div class="panel-content">
                    ${this.stickers.length > 0 ? this.stickers.map(sticker => `
                        <div class="resource-item" data-sticker-id="${sticker.id}">
                            <img src="${sticker.path}" alt="贴纸" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2250%22 height=%2250%22%3E%3Crect fill=%22%23FFE5E5%22 width=%2250%22 height=%2250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2220%22%3E⭐%3C/text%3E%3C/svg%3E'">
                        </div>
                    `).join('') : '<p class="empty-message">暂无贴纸</p>'}
                </div>
            </div>

            <!-- 印章选择面板 -->
            <div class="resource-panel stamp-panel" style="display: none;">
                <div class="panel-header">
                    <h3>选择印章</h3>
                    <button class="panel-close">✕</button>
                </div>
                <div class="panel-content">
                    ${this.stamps.length > 0 ? this.stamps.map(stamp => `
                        <div class="resource-item" data-stamp-id="${stamp.id}">
                            <img src="${stamp.path}" alt="印章" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect fill=%22%23E5F0FF%22 width=%2260%22 height=%2260%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2224%22%3E🎨%3C/text%3E%3C/svg%3E'">
                        </div>
                    `).join('') : '<p class="empty-message">暂无印章</p>'}
                </div>
            </div>

            <!-- 模板选择面板 -->
            <div class="resource-panel template-panel" style="display: none;">
                <div class="panel-header">
                    <h3>选择描边模板</h3>
                    <button class="panel-close">✕</button>
                </div>
                <div class="panel-content">
                    ${this.templates.length > 0 ? this.templates.map(template => `
                        <div class="resource-item" data-template-id="${template.id}">
                            <img src="${template.thumbnail}" alt="${template.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23F0F0F0%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2230%22%3E📋%3C/text%3E%3C/svg%3E'">
                        </div>
                    `).join('') : '<p class="empty-message">暂无模板</p>'}
                </div>
            </div>

            <!-- 语音故事录制弹窗 -->
            <div class="modal-overlay audio-recorder-modal" style="display: none;">
                <div class="modal audio-recorder-modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">🎤 录制语音故事</h2>
                        <button class="modal-close-btn" title="关闭">✕</button>
                    </div>
                    <div id="audio-recorder-container" class="audio-recorder-container"></div>
                </div>
            </div>
        `;

        // 保存面板引用
        this.stickerPanel = this.container.querySelector('.sticker-panel');
        this.stampPanel = this.container.querySelector('.stamp-panel');
        this.templatePanel = this.container.querySelector('.template-panel');
        this.audioRecorderModal = this.container.querySelector('.audio-recorder-modal');
        
        // 初始化录音器组件
        this.audioRecorderComponent = null;
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        if (!this.container) return;

        // 工具选择
        this.container.querySelectorAll('[data-tool]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tool = e.currentTarget.dataset.tool;
                this.handleToolSelect(tool);
            });
        });

        // 颜色选择
        this.container.querySelectorAll('[data-color]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const color = e.currentTarget.dataset.color;
                this.handleColorSelect(color);
            });
        });

        // 粗细选择
        this.container.querySelectorAll('[data-size]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const size = parseInt(e.currentTarget.dataset.size);
                this.handleSizeChange(size);
            });
        });

        // 自定义颜色选择器
        const customColorInput = this.container.querySelector('#custom-color-input');
        if (customColorInput) {
            customColorInput.addEventListener('input', (e) => {
                const color = e.target.value;
                this.handleColorSelect(color);
            });
        }

        // 操作按钮
        this.container.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleAction(action);
            });
        });

        // 贴纸选择
        this.container.querySelectorAll('[data-sticker-id]').forEach(item => {
            item.addEventListener('click', (e) => {
                const stickerId = e.currentTarget.dataset.stickerId;
                this.handleStickerSelect(stickerId);
            });
        });

        // 印章选择
        this.container.querySelectorAll('[data-stamp-id]').forEach(item => {
            item.addEventListener('click', (e) => {
                const stampId = e.currentTarget.dataset.stampId;
                this.handleStampSelect(stampId);
            });
        });

        // 模板选择
        this.container.querySelectorAll('[data-template-id]').forEach(item => {
            item.addEventListener('click', (e) => {
                const templateId = e.currentTarget.dataset.templateId;
                this.handleTemplateSelect(templateId);
            });
        });

        // 面板关闭按钮
        this.container.querySelectorAll('.panel-close').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeAllPanels();
            });
        });
        
        // 录音弹窗关闭按钮
        const modalCloseBtn = this.container.querySelector('.modal-close-btn');
        if (modalCloseBtn) {
            modalCloseBtn.addEventListener('click', () => {
                this.closeAudioRecorderModal();
            });
        }
        
        // 点击弹窗背景关闭
        if (this.audioRecorderModal) {
            this.audioRecorderModal.addEventListener('click', (e) => {
                if (e.target === this.audioRecorderModal) {
                    this.closeAudioRecorderModal();
                }
            });
        }
    }

    /**
     * 处理工具选择
     * @param {string} tool - 工具类型
     */
    handleToolSelect(tool) {
        this.currentTool = tool;
        
        if (this.drawingService) {
            this.drawingService.setTool(tool);
        }
        
        // 更新UI
        this.container.querySelectorAll('[data-tool]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });
        
        console.log('工具已切换:', tool);
    }

    /**
     * 处理颜色选择
     * @param {string} color - 颜色值
     */
    handleColorSelect(color) {
        this.currentColor = color;
        
        if (this.drawingService) {
            this.drawingService.setColor(color);
        }
        
        // 更新UI - 预设颜色按钮
        this.container.querySelectorAll('[data-color]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === color);
        });
        
        // 更新自定义颜色选择器的值
        const customColorInput = this.container.querySelector('#custom-color-input');
        if (customColorInput) {
            customColorInput.value = color;
        }
        
        console.log('颜色已切换:', color);
    }

    /**
     * 处理粗细调整
     * @param {number} size - 画笔大小
     */
    handleSizeChange(size) {
        this.currentSize = size;
        
        if (this.drawingService) {
            this.drawingService.setSize(size);
        }
        
        // 更新UI
        this.container.querySelectorAll('[data-size]').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.size) === size);
        });
        
        console.log('粗细已调整:', size);
    }

    /**
     * 处理操作按钮
     * @param {string} action - 操作类型
     */
    handleAction(action) {
        switch (action) {
            case 'stickers':
                this.showStickerPanel();
                break;
            case 'stamps':
                this.showStampPanel();
                break;
            case 'templates':
                this.showTemplatePanel();
                break;
            case 'undo':
                this.handleUndo();
                break;
            case 'redo':
                this.handleRedo();
                break;
            case 'clear':
                this.handleClear();
                break;
            case 'save':
                this.handleSave();
                break;
            case 'export':
                this.handleExport();
                break;
            case 'record-story':
                this.handleRecordStory();
                break;
            case 'portfolio':
                this.handlePortfolio();
                break;
        }
    }

    /**
     * 显示贴纸面板
     */
    showStickerPanel() {
        this.closeAllPanels();
        if (this.stickerPanel) {
            this.stickerPanel.style.display = 'block';
        }
    }

    /**
     * 显示印章面板
     */
    showStampPanel() {
        this.closeAllPanels();
        if (this.stampPanel) {
            this.stampPanel.style.display = 'block';
        }
    }

    /**
     * 显示模板面板
     */
    showTemplatePanel() {
        this.closeAllPanels();
        if (this.templatePanel) {
            this.templatePanel.style.display = 'block';
        }
    }

    /**
     * 关闭所有面板
     */
    closeAllPanels() {
        if (this.stickerPanel) this.stickerPanel.style.display = 'none';
        if (this.stampPanel) this.stampPanel.style.display = 'none';
        if (this.templatePanel) this.templatePanel.style.display = 'none';
    }

    /**
     * 处理贴纸选择
     * @param {string} stickerId - 贴纸ID
     */
    handleStickerSelect(stickerId) {
        console.log('选择了贴纸:', stickerId);
        
        // 切换到贴纸工具
        this.handleToolSelect('sticker');
        
        // 保存选中的贴纸ID
        this.selectedStickerId = stickerId;
        
        // 关闭面板
        this.closeAllPanels();
        
        // 提示用户点击画布放置贴纸
        this.showToast('请在画布上点击放置贴纸 ⭐');
        
        // 监听画布点击事件
        this.setupStickerPlacement();
    }

    /**
     * 设置贴纸放置监听
     */
    setupStickerPlacement() {
        if (!this.drawingService || !this.drawingService.canvas) return;
        
        const canvas = this.drawingService.canvas;
        
        const handleClick = async (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // 放置贴纸
            const success = await this.drawingService.addSticker(this.selectedStickerId, x, y);
            
            if (success) {
                this.showToast('贴纸已添加! 🎉');
            } else {
                this.showToast('贴纸添加失败,请重试 😢');
            }
            
            // 移除监听器
            canvas.removeEventListener('click', handleClick);
            
            // 切换回画笔工具
            this.handleToolSelect('brush');
        };
        
        canvas.addEventListener('click', handleClick, { once: true });
    }

    /**
     * 处理印章选择
     * @param {string} stampId - 印章ID
     */
    handleStampSelect(stampId) {
        console.log('选择了印章:', stampId);
        
        // 切换到印章工具
        this.handleToolSelect('stamp');
        
        // 保存选中的印章ID
        this.selectedStampId = stampId;
        
        // 关闭面板
        this.closeAllPanels();
        
        // 提示用户点击画布放置印章
        this.showToast('请在画布上点击放置印章 🎨');
        
        // 监听画布点击事件
        this.setupStampPlacement();
    }

    /**
     * 设置印章放置监听
     */
    setupStampPlacement() {
        if (!this.drawingService || !this.drawingService.canvas) return;
        
        const canvas = this.drawingService.canvas;
        
        const handleClick = async (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // 放置印章
            const success = await this.drawingService.addStamp(this.selectedStampId, x, y);
            
            if (success) {
                this.showToast('印章已添加! 🎉');
            } else {
                this.showToast('印章添加失败,请重试 😢');
            }
            
            // 移除监听器
            canvas.removeEventListener('click', handleClick);
            
            // 切换回画笔工具
            this.handleToolSelect('brush');
        };
        
        canvas.addEventListener('click', handleClick, { once: true });
    }

    /**
     * 处理模板选择
     * @param {string} templateId - 模板ID
     */
    async handleTemplateSelect(templateId) {
        console.log('选择了模板:', templateId);
        
        // 直接加载模板到画布
        if (this.drawingService) {
            this.showToast('正在加载描边模板... ⏳');
            
            const success = await this.drawingService.loadTemplate(templateId);
            
            if (success) {
                this.showToast('模板已加载!开始涂色吧 🎨');
            } else {
                this.showToast('模板加载失败,请重试 😢');
            }
        }
        
        // 关闭面板
        this.closeAllPanels();
    }

    /**
     * 处理撤销
     */
    handleUndo() {
        if (this.drawingService) {
            const success = this.drawingService.undo();
            if (!success) {
                this.showToast('没有可撤销的操作了 🤷');
            }
        }
    }

    /**
     * 处理重做
     */
    handleRedo() {
        if (this.drawingService) {
            const success = this.drawingService.redo();
            if (!success) {
                this.showToast('没有可重做的操作了 🤷');
            }
        }
    }

    /**
     * 处理清空
     */
    handleClear() {
        const confirmed = confirm('确定要清空画布吗? 这个操作不能撤销哦! 🤔');
        
        if (confirmed && this.drawingService) {
            this.drawingService.clear(true);
            this.showToast('画布已清空! ✨');
        }
    }

    /**
     * 处理保存
     */
    handleSave() {
        // 触发保存事件,由页面组件处理
        if (typeof EventBus !== 'undefined') {
            EventBus.emit('toolbar:save');
        }
    }

    /**
     * 处理导出
     */
    handleExport() {
        // 触发导出事件,由页面组件处理
        if (typeof EventBus !== 'undefined') {
            EventBus.emit('toolbar:export');
        }
    }

    /**
     * 处理录制语音故事
     */
    handleRecordStory() {
        this.showAudioRecorderModal();
    }

    /**
     * 显示录音弹窗
     */
    showAudioRecorderModal() {
        if (!this.audioRecorderModal) return;
        
        // 显示弹窗
        this.audioRecorderModal.style.display = 'flex';
        
        // 初始化录音器组件
        const recorderContainer = this.container.querySelector('#audio-recorder-container');
        if (recorderContainer && !this.audioRecorderComponent) {
            this.audioRecorderComponent = new AudioRecorderComponent(recorderContainer, audioService);
            this.audioRecorderComponent.init();
            
            // 监听录音完成事件
            EventBus.on('recorder:completed', (data) => {
                this.handleRecordingCompleted(data);
            });
        }
        
        // 每次显示弹窗时都重新加载画作图片
        if (this.audioRecorderComponent) {
            this.audioRecorderComponent.loadDrawingImage();
        }
        
        // 如果已有录音数据，加载它
        if (this.currentAudioData) {
            this.audioRecorderComponent.loadAudioData(this.currentAudioData);
        }
    }

    /**
     * 关闭录音弹窗
     */
    closeAudioRecorderModal() {
        if (!this.audioRecorderModal) return;
        
        // 只在正在录音且未暂停时才确认
        if (this.audioRecorderComponent && 
            this.audioRecorderComponent.isRecording && 
            !this.audioRecorderComponent.isPaused &&
            !this.audioRecorderComponent.recordedAudio) {
            const confirmed = confirm('正在录音中，确定要关闭吗？录音将被取消。');
            if (!confirmed) return;
        }
        
        // 隐藏弹窗
        this.audioRecorderModal.style.display = 'none';
    }

    /**
     * 处理录音完成
     * @param {Object} data - 录音数据
     */
    handleRecordingCompleted(data) {
        this.currentAudioData = data.audioData;
        this.showToast('语音故事录制完成！记得保存作品哦 🎉');
        
        // 触发事件通知页面组件
        EventBus.emit('toolbar:audio-recorded', {
            audioData: data.audioData,
            duration: data.duration
        });
    }

    /**
     * 获取当前录音数据
     * @returns {string|null} Base64编码的音频数据
     */
    getAudioData() {
        return this.currentAudioData;
    }

    /**
     * 设置录音数据
     * @param {string} audioData - Base64编码的音频数据
     */
    setAudioData(audioData) {
        this.currentAudioData = audioData;
        if (this.audioRecorderComponent) {
            this.audioRecorderComponent.loadAudioData(audioData);
        }
    }

    /**
     * 处理跳转到作品集
     */
    handlePortfolio() {
        // 跳转到作品集页面
        if (typeof router !== 'undefined') {
            router.navigate('/portfolio');
        } else {
            window.location.href = '/portfolio';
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
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    /**
     * 销毁工具栏组件
     */
    destroy() {
        this.closeAllPanels();
        
        // 销毁录音器组件
        if (this.audioRecorderComponent) {
            this.audioRecorderComponent.destroy();
            this.audioRecorderComponent = null;
        }
        
        // 移除事件监听
        if (typeof EventBus !== 'undefined') {
            EventBus.off('recorder:completed');
            EventBus.off('recorder:reset');
        }
        
        if (this.container) {
            this.container.innerHTML = '';
        }
        
        console.log('工具栏组件已销毁');
    }
}
window.ToolbarComponent = ToolbarComponent;
export { ToolbarComponent };
