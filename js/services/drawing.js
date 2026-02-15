/**
 * 绘画服务 - 管理画布绘制逻辑和工具状态
 */
class DrawingService {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas ? canvas.getContext('2d') : null;
        
        // 当前工具状态
        this.currentTool = 'brush'; // 'brush' | 'eraser' | 'sticker' | 'stamp'
        this.currentColor = '#000000';
        this.currentSize = 5;
        
        // 绘制状态
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        
        // 历史记录(用于撤销/重做)
        this.history = [];
        this.historyStep = -1;
        this.maxHistorySize = 50; // 最多保存50步历史
        
        // 离屏Canvas用于性能优化
        this.offscreenCanvas = null;
        this.offscreenCtx = null;
        
        // 初始化画布设置
        if (this.ctx) {
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            
            // 创建离屏Canvas
            this.initOffscreenCanvas();
            
            this.saveState(); // 保存初始状态
        }
    }

    /**
     * 初始化离屏Canvas
     */
    initOffscreenCanvas() {
        if (!this.canvas) return;
        
        // 创建与主Canvas相同尺寸的离屏Canvas
        if (typeof OffscreenCanvas !== 'undefined') {
            this.offscreenCanvas = new OffscreenCanvas(this.canvas.width, this.canvas.height);
        } else {
            this.offscreenCanvas = document.createElement('canvas');
            this.offscreenCanvas.width = this.canvas.width;
            this.offscreenCanvas.height = this.canvas.height;
        }
        
        this.offscreenCtx = this.offscreenCanvas.getContext('2d');
        this.offscreenCtx.lineCap = 'round';
        this.offscreenCtx.lineJoin = 'round';
    }

    /**
     * 设置工具
     * @param {string} tool - 工具类型: 'brush' | 'eraser' | 'sticker' | 'stamp'
     */
    setTool(tool) {
        const validTools = ['brush', 'eraser', 'sticker', 'stamp'];
        if (validTools.includes(tool)) {
            this.currentTool = tool;
        } else {
            console.warn('无效的工具类型:', tool);
        }
    }

    /**
     * 设置颜色
     * @param {string} color - 十六进制颜色值
     */
    setColor(color) {
        this.currentColor = color;
    }

    /**
     * 设置画笔大小
     * @param {number} size - 画笔大小(1-20)
     */
    setSize(size) {
        this.currentSize = Math.max(1, Math.min(20, size));
    }

    /**
     * 开始绘制
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    startDrawing(x, y) {
        if (!this.ctx) return;
        
        this.isDrawing = true;
        this.lastX = x;
        this.lastY = y;
        
        // 对于画笔和橡皮擦,开始新路径
        if (this.currentTool === 'brush' || this.currentTool === 'eraser') {
            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
        }
    }

    /**
     * 绘制中
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    draw(x, y) {
        if (!this.ctx || !this.isDrawing) return;
        
        if (this.currentTool === 'brush') {
            this.ctx.strokeStyle = this.currentColor;
            this.ctx.lineWidth = this.currentSize;
            this.ctx.globalCompositeOperation = 'source-over';
            
            this.ctx.lineTo(x, y);
            this.ctx.stroke();
            
            this.lastX = x;
            this.lastY = y;
        } else if (this.currentTool === 'eraser') {
            this.ctx.globalCompositeOperation = 'destination-out';
            this.ctx.lineWidth = this.currentSize;
            
            this.ctx.lineTo(x, y);
            this.ctx.stroke();
            
            this.lastX = x;
            this.lastY = y;
        }
    }

    /**
     * 结束绘制
     */
    stopDrawing() {
        if (!this.ctx || !this.isDrawing) return;
        
        this.isDrawing = false;
        
        // 保存到历史记录
        if (this.currentTool === 'brush' || this.currentTool === 'eraser') {
            this.saveState();
        }
    }

    /**
     * 保存当前画布状态到历史记录
     */
    saveState() {
        if (!this.canvas) return;
        
        // 删除当前步骤之后的所有历史记录
        this.history = this.history.slice(0, this.historyStep + 1);
        
        // 保存当前状态
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        this.history.push(imageData);
        
        // 限制历史记录大小
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        } else {
            this.historyStep++;
        }
    }

    /**
     * 处理鼠标按下事件
     * @param {MouseEvent} e - 鼠标事件
     */
    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.startDrawing(x, y);
    }

    /**
     * 处理鼠标移动事件
     * @param {MouseEvent} e - 鼠标事件
     */
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.draw(x, y);
    }

    /**
     * 处理鼠标释放事件
     */
    handleMouseUp() {
        this.stopDrawing();
    }

    /**
     * 处理触摸开始事件
     * @param {TouchEvent} e - 触摸事件
     */
    handleTouchStart(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        this.startDrawing(x, y);
    }

    /**
     * 处理触摸移动事件
     * @param {TouchEvent} e - 触摸事件
     */
    handleTouchMove(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        this.draw(x, y);
    }

    /**
     * 处理触摸结束事件
     * @param {TouchEvent} e - 触摸事件
     */
    handleTouchEnd(e) {
        e.preventDefault();
        this.stopDrawing();
    }

    /**
     * 添加贴纸
     * @param {string} stickerId - 贴纸ID
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @returns {Promise<boolean>} 成功返回true,失败返回false
     */
    async addSticker(stickerId, x, y) {
        if (!this.ctx) return false;
        
        try {
            // 从资源加载器获取贴纸信息
            const sticker = this.getStickerById(stickerId);
            if (!sticker) {
                console.error('找不到贴纸:', stickerId);
                return false;
            }
            
            // 加载贴纸图片
            const img = new Image();
            
            return new Promise((resolve) => {
                img.onload = () => {
                    // 计算贴纸大小(默认80x80像素,更大更明显)
                    const stickerSize = 80;
                    
                    // 在指定位置绘制贴纸(居中)
                    this.ctx.drawImage(
                        img,
                        x - stickerSize / 2,
                        y - stickerSize / 2,
                        stickerSize,
                        stickerSize
                    );
                    
                    // 保存状态到历史记录
                    this.saveState();
                    console.log('贴纸添加成功:', stickerId);
                    resolve(true);
                };
                
                img.onerror = (error) => {
                    console.error('贴纸图片加载失败:', sticker.path, error);
                    resolve(false);
                };
                
                // 使用完整路径
                img.src = sticker.path;
            });
        } catch (error) {
            console.error('添加贴纸失败:', error);
            return false;
        }
    }
    
    /**
     * 根据ID获取贴纸信息
     * @param {string} stickerId - 贴纸ID
     * @returns {Object|null} 贴纸对象
     */
    getStickerById(stickerId) {
        // 贴纸映射表
        const stickerMap = {
            'sticker-1': { id: 'sticker-1', path: 'assets/stickers/star.png', category: '装饰' },
            'sticker-2': { id: 'sticker-2', path: 'assets/stickers/heart.png', category: '装饰' },
            'sticker-3': { id: 'sticker-3', path: 'assets/stickers/smile.png', category: '表情' },
            'sticker-4': { id: 'sticker-4', path: 'assets/stickers/happy.png', category: '表情' },
            'sticker-5': { id: 'sticker-5', path: 'assets/stickers/cat.png', category: '动物' },
            'sticker-6': { id: 'sticker-6', path: 'assets/stickers/dog.png', category: '动物' },
            'sticker-7': { id: 'sticker-7', path: 'assets/stickers/rabbit.png', category: '动物' },
            'sticker-8': { id: 'sticker-8', path: 'assets/stickers/flower.png', category: '装饰' },
            'sticker-9': { id: 'sticker-9', path: 'assets/stickers/sun.png', category: '装饰' },
            'sticker-10': { id: 'sticker-10', path: 'assets/stickers/cloud.png', category: '装饰' },
            'sticker-11': { id: 'sticker-11', path: 'assets/stickers/rainbow.png', category: '装饰' },
            'sticker-12': { id: 'sticker-12', path: 'assets/stickers/balloon.png', category: '装饰' }
        };
        
        return stickerMap[stickerId] || null;
    }

    /**
     * 添加印章
     * @param {string} stampId - 印章ID
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @returns {Promise<boolean>} 成功返回true,失败返回false
     */
    async addStamp(stampId, x, y) {
        if (!this.ctx) return false;
        
        try {
            // 从资源加载器获取印章信息
            const stamp = this.getStampById(stampId);
            if (!stamp) {
                console.error('找不到印章:', stampId);
                return false;
            }
            
            // 加载印章图片
            const img = new Image();
            
            return new Promise((resolve) => {
                img.onload = () => {
                    // 计算印章大小(默认70x70像素)
                    const stampSize = 70;
                    
                    // 在指定位置绘制印章(居中)
                    this.ctx.drawImage(
                        img,
                        x - stampSize / 2,
                        y - stampSize / 2,
                        stampSize,
                        stampSize
                    );
                    
                    // 保存状态到历史记录
                    this.saveState();
                    console.log('印章添加成功:', stampId);
                    resolve(true);
                };
                
                img.onerror = (error) => {
                    console.error('印章图片加载失败:', stamp.path, error);
                    resolve(false);
                };
                
                // 使用完整路径
                img.src = stamp.path;
            });
        } catch (error) {
            console.error('添加印章失败:', error);
            return false;
        }
    }
    
    /**
     * 根据ID获取印章信息
     * @param {string} stampId - 印章ID
     * @returns {Object|null} 印章对象
     */
    getStampById(stampId) {
        // 印章映射表
        const stampMap = {
            'stamp-1': { id: 'stamp-1', path: 'assets/stamps/circle.png', shape: '圆形' },
            'stamp-2': { id: 'stamp-2', path: 'assets/stamps/star.png', shape: '星形' },
            'stamp-3': { id: 'stamp-3', path: 'assets/stamps/heart.png', shape: '心形' },
            'stamp-4': { id: 'stamp-4', path: 'assets/stamps/square.png', shape: '方形' },
            'stamp-5': { id: 'stamp-5', path: 'assets/stamps/triangle.png', shape: '三角形' },
            'stamp-6': { id: 'stamp-6', path: 'assets/stamps/flower.png', shape: '花形' },
            'stamp-7': { id: 'stamp-7', path: 'assets/stamps/butterfly.png', shape: '蝴蝶形' }
        };
        
        return stampMap[stampId] || null;
    }

    /**
     * 撤销操作
     * @returns {boolean} 成功返回true,失败返回false
     */
    undo() {
        if (!this.ctx || !this.canvas) return false;
        
        // 检查是否有可撤销的历史记录
        if (this.historyStep <= 0) {
            return false;
        }
        
        // 回退一步
        this.historyStep--;
        
        // 恢复该步骤的画布状态
        const imageData = this.history[this.historyStep];
        this.ctx.putImageData(imageData, 0, 0);
        
        return true;
    }

    /**
     * 重做操作
     * @returns {boolean} 成功返回true,失败返回false
     */
    redo() {
        if (!this.ctx || !this.canvas) return false;
        
        // 检查是否有可重做的历史记录
        if (this.historyStep >= this.history.length - 1) {
            return false;
        }
        
        // 前进一步
        this.historyStep++;
        
        // 恢复该步骤的画布状态
        const imageData = this.history[this.historyStep];
        this.ctx.putImageData(imageData, 0, 0);
        
        return true;
    }

    /**
     * 检查是否可以撤销
     * @returns {boolean}
     */
    canUndo() {
        return this.historyStep > 0;
    }

    /**
     * 检查是否可以重做
     * @returns {boolean}
     */
    canRedo() {
        return this.historyStep < this.history.length - 1;
    }

    /**
     * 清空画布
     * @param {boolean} skipConfirm - 是否跳过确认对话框
     * @returns {boolean} 成功返回true,失败返回false
     */
    clear(skipConfirm = false) {
        if (!this.ctx || !this.canvas) return false;
        
        // 如果不跳过确认,需要外部调用者处理确认逻辑
        // 这里只负责清空画布
        
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 保存清空后的状态
        this.saveState();
        
        return true;
    }

    /**
     * 加载模板
     * @param {string} templateId - 模板ID
     * @returns {Promise<boolean>} 成功返回true,失败返回false
     */
    async loadTemplate(templateId) {
        if (!this.ctx || !this.canvas) return false;
        
        try {
            // 获取模板信息
            const template = this.getTemplateById(templateId);
            if (!template) {
                console.error('找不到模板:', templateId);
                return false;
            }
            
            // 加载模板图片
            const img = new Image();
            
            return new Promise((resolve) => {
                img.onload = () => {
                    // 清空画布
                    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                    
                    // 填充白色背景
                    this.ctx.fillStyle = '#FFFFFF';
                    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                    
                    // 计算居中位置和缩放比例
                    const scale = Math.min(
                        (this.canvas.width * 0.8) / img.width,
                        (this.canvas.height * 0.8) / img.height
                    );
                    const width = img.width * scale;
                    const height = img.height * scale;
                    const x = (this.canvas.width - width) / 2;
                    const y = (this.canvas.height - height) / 2;
                    
                    // 绘制模板图片(居中显示)
                    this.ctx.drawImage(img, x, y, width, height);
                    
                    // 保存状态到历史记录
                    this.saveState();
                    console.log('模板加载成功:', templateId);
                    resolve(true);
                };
                
                img.onerror = (error) => {
                    console.error('模板图片加载失败:', template.path, error);
                    resolve(false);
                };
                
                // 使用完整路径
                img.src = template.path;
            });
        } catch (error) {
            console.error('加载模板失败:', error);
            return false;
        }
    }
    
    /**
     * 根据ID获取模板信息
     * @param {string} templateId - 模板ID
     * @returns {Object|null} 模板对象
     */
    getTemplateById(templateId) {
        // 模板映射表
        const templateMap = {
            'coloring-bear': { id: 'coloring-bear', name: '小熊', path: 'assets/templates/coloring-bear.svg', category: '动物' },
            'coloring-balloon': { id: 'coloring-balloon', name: '气球', path: 'assets/templates/coloring-balloon.svg', category: '物品' },
            'coloring-cloud': { id: 'coloring-cloud', name: '云朵', path: 'assets/templates/coloring-cloud.svg', category: '自然' },
            'coloring-blocks': { id: 'coloring-blocks', name: '积木', path: 'assets/templates/coloring-blocks.svg', category: '物品' },
            'coloring-tree': { id: 'coloring-tree', name: '圣诞树', path: 'assets/templates/coloring-tree.svg', category: '节日' },
            'coloring-star': { id: 'coloring-star', name: '星星', path: 'assets/templates/coloring-star.svg', category: '形状' },
            'coloring-apple': { id: 'coloring-apple', name: '苹果', path: 'assets/templates/coloring-apple.svg', category: '水果' },
            'coloring-umbrella': { id: 'coloring-umbrella', name: '雨伞', path: 'assets/templates/coloring-umbrella.svg', category: '物品' },
            'coloring-bird': { id: 'coloring-bird', name: '小鸟', path: 'assets/templates/coloring-bird.svg', category: '动物' },
            'coloring-egg': { id: 'coloring-egg', name: '彩蛋', path: 'assets/templates/coloring-egg.svg', category: '节日' },
            'coloring-car': { id: 'coloring-car', name: '汽车', path: 'assets/templates/coloring-car.svg', category: '交通' }
        };
        
        return templateMap[templateId] || null;
    }

    /**
     * 导出画布为Base64编码的PNG图片
     * @returns {string|null} Base64编码的图片数据,失败返回null
     */
    exportAsImage() {
        if (!this.canvas) return null;
        
        try {
            // 创建临时画布,添加白色背景
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = this.canvas.width;
            tempCanvas.height = this.canvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            
            // 填充白色背景
            tempCtx.fillStyle = '#FFFFFF';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            
            // 将原画布内容绘制到临时画布上
            tempCtx.drawImage(this.canvas, 0, 0);
            
            // 导出为PNG格式的Base64字符串
            const imageData = tempCanvas.toDataURL('image/png');
            return imageData;
        } catch (error) {
            console.error('导出图片失败:', error);
            return null;
        }
    }

    /**
     * 加载Base64编码的图片数据到画布
     * @param {string} imageData - Base64编码的图片数据
     * @returns {Promise<boolean>} 成功返回true,失败返回false
     */
    async loadImageData(imageData) {
        if (!this.ctx || !this.canvas) return false;
        
        try {
            // 创建图片对象
            const img = new Image();
            
            return new Promise((resolve) => {
                img.onload = () => {
                    // 清空画布
                    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                    
                    // 绘制图片到画布
                    this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
                    
                    // 清空历史记录并重新开始
                    this.history = [];
                    this.historyStep = -1;
                    
                    // 保存加载后的状态作为初始状态
                    this.saveState();
                    resolve(true);
                };
                
                img.onerror = () => {
                    console.error('加载图片数据失败');
                    resolve(false);
                };
                
                img.src = imageData;
            });
        } catch (error) {
            console.error('加载图片数据失败:', error);
            return false;
        }
    }

    /**
     * 获取画布的当前状态(用于预览或保存)
     * @returns {Object|null} 包含画布信息的对象
     */
    getCanvasState() {
        if (!this.canvas) return null;
        
        return {
            width: this.canvas.width,
            height: this.canvas.height,
            imageData: this.exportAsImage(),
            tool: this.currentTool,
            color: this.currentColor,
            size: this.currentSize
        };
    }

    /**
     * 显示撤销/重做提示消息
     * @param {string} message - 提示消息
     */
    showUndoRedoMessage(message) {
        // 创建提示元素
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        document.body.appendChild(toast);
        
        // 显示动画
        setTimeout(() => {
            toast.style.opacity = '1';
        }, 10);
        
        // 1.5秒后移除
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                if (toast.parentNode) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 1500);
    }

    /**
     * 重置画布和所有状态
     */
    reset() {
        if (!this.ctx || !this.canvas) return;
        
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 重置工具状态
        this.currentTool = 'brush';
        this.currentColor = '#000000';
        this.currentSize = 5;
        this.isDrawing = false;
        
        // 清空历史记录
        this.history = [];
        this.historyStep = -1;
        
        // 保存初始状态
        this.saveState();
    }
}
window.DrawingService = DrawingService;
export { DrawingService };
