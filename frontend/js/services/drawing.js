/**
 * 绘画服务 - 管理画布绘制逻辑和工具状态
 */
class DrawingService {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas ? canvas.getContext('2d') : null;

        // 当前工具状态
        this.currentTool = 'brush'; // 'brush' | 'eraser' | 'sticker' | 'stamp' | 'fill' | 'glow' | 'rainbow' | 'stars' | 'bubbles'
        this.currentColor = '#000000';
        this.currentSize = 5;

        // 魔法画笔状态
        this.rainbowHue = 0; // 彩虹画笔色相
        this.glowIntensity = 15; // 发光强度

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
     * @param {string} tool - 工具类型
     */
    setTool(tool) {
        const validTools = [
            'brush', 'eraser', 'sticker', 'stamp', 'fill',
            'glow', 'rainbow', 'stars', 'bubbles'
        ];
        if (validTools.includes(tool)) {
            this.currentTool = tool;
            console.log('工具已设置:', tool);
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

        // 油漆桶工具使用填充方法
        if (this.currentTool === 'fill') {
            this.fill(x, y);
            return;
        }

        this.isDrawing = true;
        this.lastX = x;
        this.lastY = y;

        // 对于画笔类工具，开始新路径
        const brushTools = ['brush', 'eraser', 'glow', 'rainbow'];
        if (brushTools.includes(this.currentTool)) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
        }

        // 星星和泡泡工具：点击时立即绘制一个
        if (this.currentTool === 'stars') {
            const randomSize = this.currentSize * (0.8 + Math.random() * 0.6);
            this.drawStar(x, y, randomSize, this.currentColor);
        } else if (this.currentTool === 'bubbles') {
            const randomSize = this.currentSize * (0.6 + Math.random() * 0.8);
            this.drawBubble(x, y, randomSize, this.currentColor);
        }
    }

    /**
     * 绘制中
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    draw(x, y) {
        if (!this.ctx || !this.isDrawing) return;

        switch (this.currentTool) {
            case 'brush':
                this.drawBrush(x, y);
                break;
            case 'eraser':
                this.drawEraser(x, y);
                break;
            case 'glow':
                this.drawGlow(x, y);
                break;
            case 'rainbow':
                this.drawRainbow(x, y);
                break;
            case 'stars':
                this.drawStars(x, y);
                break;
            case 'bubbles':
                this.drawBubbles(x, y);
                break;
        }

        this.lastX = x;
        this.lastY = y;
    }

    /**
     * 普通画笔绘制
     */
    drawBrush(x, y) {
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.currentSize;
        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.shadowBlur = 0;

        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }

    /**
     * 橡皮擦绘制
     */
    drawEraser(x, y) {
        this.ctx.globalCompositeOperation = 'destination-out';
        this.ctx.lineWidth = this.currentSize;
        this.ctx.shadowBlur = 0;

        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }

    /**
     * 发光画笔（霓虹效果）
     */
    drawGlow(x, y) {
        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.lineWidth = this.currentSize;
        this.ctx.strokeStyle = this.currentColor;

        // 外发光效果
        this.ctx.shadowColor = this.currentColor;
        this.ctx.shadowBlur = this.glowIntensity;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;

        this.ctx.lineTo(x, y);
        this.ctx.stroke();

        // 内部亮线
        this.ctx.shadowBlur = 0;
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = this.currentSize * 0.3;
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();

        // 恢复设置
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.currentSize;
    }

    /**
     * 彩虹画笔
     */
    drawRainbow(x, y) {
        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.lineWidth = this.currentSize;
        this.ctx.shadowBlur = 0;

        // 更新色相，形成彩虹渐变
        this.rainbowHue = (this.rainbowHue + 2) % 360;

        // 使用 HSL 颜色创建彩虹效果
        const color = `hsl(${this.rainbowHue}, 100%, 50%)`;
        this.ctx.strokeStyle = color;

        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }

    /**
     * 星星画笔
     */
    drawStars(x, y) {
        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.shadowBlur = 0;

        // 计算移动距离
        const distance = Math.sqrt(Math.pow(x - this.lastX, 2) + Math.pow(y - this.lastY, 2));

        // 设置间距阈值
        const minDistance = Math.max(5, this.currentSize * 0.8);

        // 如果移动距离较大，使用插值绘制多个星星
        if (distance > minDistance) {
            const steps = Math.max(1, Math.floor(distance / minDistance));
            for (let i = 1; i <= steps; i++) {
                const t = i / steps;
                const px = this.lastX + (x - this.lastX) * t;
                const py = this.lastY + (y - this.lastY) * t;
                // 随机大小变化
                const randomSize = this.currentSize * (0.8 + Math.random() * 0.6);
                this.drawStar(px, py, randomSize, this.currentColor);
            }
        } else if (distance > 2) {
            // 短距离移动也绘制一个
            const randomSize = this.currentSize * (0.8 + Math.random() * 0.6);
            this.drawStar(x, y, randomSize, this.currentColor);
        }
    }

    /**
     * 绘制单个星星
     */
    drawStar(x, y, size, color) {
        const spikes = 5;
        const outerRadius = size;
        const innerRadius = size / 2;

        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(Math.random() * Math.PI * 2); // 随机旋转

        this.ctx.beginPath();
        this.ctx.moveTo(0, -outerRadius);

        for (let i = 0; i < spikes; i++) {
            this.ctx.rotate(Math.PI / spikes);
            this.ctx.lineTo(0, -innerRadius);
            this.ctx.rotate(Math.PI / spikes);
            this.ctx.lineTo(0, -outerRadius);
        }

        this.ctx.closePath();
        this.ctx.fillStyle = color;
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 5;
        this.ctx.fill();

        this.ctx.restore();
    }

    /**
     * 泡泡画笔
     */
    drawBubbles(x, y) {
        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.shadowBlur = 0;

        // 计算移动距离
        const distance = Math.sqrt(Math.pow(x - this.lastX, 2) + Math.pow(y - this.lastY, 2));

        // 设置间距阈值
        const minDistance = Math.max(5, this.currentSize * 0.6);

        // 如果移动距离较大，使用插值绘制多个泡泡
        if (distance > minDistance) {
            const steps = Math.max(1, Math.floor(distance / minDistance));
            for (let i = 1; i <= steps; i++) {
                const t = i / steps;
                const px = this.lastX + (x - this.lastX) * t;
                const py = this.lastY + (y - this.lastY) * t;
                // 随机大小变化
                const randomSize = this.currentSize * (0.6 + Math.random() * 0.8);
                this.drawBubble(px, py, randomSize, this.currentColor);
            }
        } else if (distance > 2) {
            // 短距离移动也绘制一个
            const randomSize = this.currentSize * (0.6 + Math.random() * 0.8);
            this.drawBubble(x, y, randomSize, this.currentColor);
        }
    }

    /**
     * 绘制单个泡泡
     */
    drawBubble(x, y, size, color) {
        // 确保尺寸有效
        const radius = Math.max(2, size * (0.8 + Math.random() * 0.4));

        this.ctx.save();

        // 绘制泡泡主体（渐变效果）
        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        gradient.addColorStop(0.3, this.hexToRgba(color, 0.4));
        gradient.addColorStop(1, this.hexToRgba(color, 0.15));

        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // 绘制高光
        this.ctx.beginPath();
        this.ctx.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.25, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        this.ctx.fill();

        this.ctx.restore();
    }

    /**
     * 十六进制颜色转 RGBA
     */
    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    /**
     * 油漆桶填充（泛洪填充算法）
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    fill(x, y) {
        if (!this.ctx || !this.canvas) return false;

        const width = this.canvas.width;
        const height = this.canvas.height;

        // 获取画布像素数据
        const imageData = this.ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        // 计算点击位置的像素索引
        const targetIndex = (Math.floor(y) * width + Math.floor(x)) * 4;

        // 获取目标颜色
        const targetR = data[targetIndex];
        const targetG = data[targetIndex + 1];
        const targetB = data[targetIndex + 2];
        const targetA = data[targetIndex + 3];

        // 解析填充颜色
        const fillColor = this.hexToRgb(this.currentColor);

        // 如果目标颜色和填充颜色相同，不需要填充
        if (targetR === fillColor.r && targetG === fillColor.g &&
            targetB === fillColor.b && targetA === 255) {
            return false;
        }

        // 使用栈进行泛洪填充（更高效）
        const stack = [[Math.floor(x), Math.floor(y)]];
        const visited = new Set();
        const tolerance = 32; // 颜色容差

        while (stack.length > 0) {
            const [px, py] = stack.pop();
            const key = `${px},${py}`;

            // 检查边界和是否已访问
            if (px < 0 || px >= width || py < 0 || py >= height || visited.has(key)) {
                continue;
            }

            const index = (py * width + px) * 4;

            // 检查颜色是否匹配（带容差）
            if (Math.abs(data[index] - targetR) > tolerance ||
                Math.abs(data[index + 1] - targetG) > tolerance ||
                Math.abs(data[index + 2] - targetB) > tolerance ||
                Math.abs(data[index + 3] - targetA) > tolerance) {
                continue;
            }

            visited.add(key);

            // 填充颜色
            data[index] = fillColor.r;
            data[index + 1] = fillColor.g;
            data[index + 2] = fillColor.b;
            data[index + 3] = 255;

            // 添加相邻像素到栈
            stack.push([px + 1, py]);
            stack.push([px - 1, py]);
            stack.push([px, py + 1]);
            stack.push([px, py - 1]);
        }

        // 应用填充后的像素数据
        this.ctx.putImageData(imageData, 0, 0);

        // 保存状态
        this.saveState();

        return true;
    }

    /**
     * 十六进制颜色转 RGB
     */
    hexToRgb(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return { r, g, b };
    }

    /**
     * 结束绘制
     */
    stopDrawing() {
        if (!this.ctx || !this.isDrawing) return;

        this.isDrawing = false;

        // 重置阴影效果
        this.ctx.shadowBlur = 0;

        // 保存到历史记录（所有绘画工具都需要保存）
        const drawingTools = ['brush', 'eraser', 'glow', 'rainbow', 'stars', 'bubbles'];
        if (drawingTools.includes(this.currentTool)) {
            this.saveState();
        }
    }

    /**
     * 保存当前画布状态到历史记录
     */
    saveState() {
        if (!this.canvas || !this.ctx) return;

        // 检查画布是否有有效尺寸
        if (this.canvas.width <= 0 || this.canvas.height <= 0) {
            console.warn('画布尺寸无效，跳过保存状态');
            return;
        }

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
        // 贴纸映射表 - 使用新的贴纸资源
        const stickerMap = {
            'sticker-1': { id: 'sticker-1', path: 'assets/stickers/layer-1.webp', category: '装饰' },
            'sticker-2': { id: 'sticker-2', path: 'assets/stickers/layer-2.webp', category: '装饰' },
            'sticker-3': { id: 'sticker-3', path: 'assets/stickers/layer-3.webp', category: '装饰' },
            'sticker-4': { id: 'sticker-4', path: 'assets/stickers/layer-4.webp', category: '装饰' },
            'sticker-5': { id: 'sticker-5', path: 'assets/stickers/layer-6.webp', category: '装饰' },
            'sticker-6': { id: 'sticker-6', path: 'assets/stickers/oval-1.webp', category: '装饰' }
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
        // 印章映射表 - 使用新的印章资源
        const stampMap = {
            'stamp-1': { id: 'stamp-1', path: 'assets/stamps/rectangle-1.webp', shape: '矩形' },
            'stamp-2': { id: 'stamp-2', path: 'assets/stamps/layer-3.webp', shape: '图案' },
            'stamp-3': { id: 'stamp-3', path: 'assets/stamps/layer-7.webp', shape: '图案' },
            'stamp-4': { id: 'stamp-4', path: 'assets/stamps/layer-8.webp', shape: '图案' },
            'stamp-5': { id: 'stamp-5', path: 'assets/stamps/layer-9.webp', shape: '图案' },
            'stamp-6': { id: 'stamp-6', path: 'assets/stamps/layer-10.webp', shape: '图案' },
            'stamp-7': { id: 'stamp-7', path: 'assets/stamps/layer-11.webp', shape: '图案' },
            'stamp-8': { id: 'stamp-8', path: 'assets/stamps/cloud-pattern.webp', shape: '祥云' }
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
