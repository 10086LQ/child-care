/**
 * 画布组件 - 绘画板的核心UI组件
 */

class CanvasComponent {
    constructor(container, drawingService) {
        this.container = container;
        this.drawingService = drawingService;
        this.canvas = null;
        this.resizeObserver = null;
        this.animationFrameId = null;
        
        // 绘制优化相关
        this.pendingDraw = null;
        this.isDrawingScheduled = false;
    }

    /**
     * 初始化画布
     */
    init() {
        if (!this.container) {
            console.error('画布容器不存在');
            return;
        }

        // 创建画布元素
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'drawing-canvas';

        // 将画布添加到容器（先添加到DOM，才能获取正确的尺寸）
        this.container.appendChild(this.canvas);

        // 使用requestAnimationFrame确保DOM更新后再设置尺寸
        requestAnimationFrame(() => {
            // 设置初始尺寸
            this.resize();

            // 将画布传递给绘画服务
            if (this.drawingService) {
                this.drawingService.canvas = this.canvas;
                this.drawingService.ctx = this.canvas.getContext('2d');
                this.drawingService.ctx.lineCap = 'round';
                this.drawingService.ctx.lineJoin = 'round';

                // 确保画布有有效尺寸后再保存初始状态
                if (this.canvas.width > 0 && this.canvas.height > 0) {
                    this.drawingService.saveState();
                }
            }
        });

        // 设置事件监听器
        this.setupEventListeners();

        // 监听窗口大小变化
        this.setupResizeObserver();

        console.log('画布组件已初始化');
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        if (!this.canvas) return;
        
        // 鼠标事件
        this.canvas.addEventListener('mousedown', this.handlePointerDown.bind(this));
        this.canvas.addEventListener('mousemove', this.handlePointerMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handlePointerUp.bind(this));
        this.canvas.addEventListener('mouseleave', this.handlePointerUp.bind(this));
        
        // 触摸事件
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
        this.canvas.addEventListener('touchcancel', this.handleTouchEnd.bind(this), { passive: false });
    }

    /**
     * 设置尺寸变化监听器
     */
    setupResizeObserver() {
        // 使用ResizeObserver监听容器大小变化
        if ('ResizeObserver' in window) {
            this.resizeObserver = new ResizeObserver(() => {
                this.resize();
            });
            this.resizeObserver.observe(this.container);
        } else {
            // 降级方案:监听窗口resize事件
            window.addEventListener('resize', () => {
                this.resize();
            });
        }
    }

    /**
     * 处理鼠标按下事件
     * @param {MouseEvent} e - 鼠标事件
     */
    handlePointerDown(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (this.drawingService) {
            this.drawingService.startDrawing(x, y);
        }
    }

    /**
     * 处理鼠标移动事件(使用requestAnimationFrame优化)
     * @param {MouseEvent} e - 鼠标事件
     */
    handlePointerMove(e) {
        e.preventDefault();
        
        if (!this.drawingService || !this.drawingService.isDrawing) {
            return;
        }
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 保存待绘制的坐标
        this.pendingDraw = { x, y };
        
        // 如果还没有调度绘制,则调度一次
        if (!this.isDrawingScheduled) {
            this.isDrawingScheduled = true;
            this.animationFrameId = requestAnimationFrame(() => {
                if (this.pendingDraw && this.drawingService) {
                    this.drawingService.draw(this.pendingDraw.x, this.pendingDraw.y);
                }
                this.isDrawingScheduled = false;
                this.pendingDraw = null;
            });
        }
    }

    /**
     * 处理鼠标释放事件
     * @param {MouseEvent} e - 鼠标事件
     */
    handlePointerUp(e) {
        e.preventDefault();
        
        if (this.drawingService) {
            this.drawingService.stopDrawing();
        }
    }

    /**
     * 处理触摸开始事件
     * @param {TouchEvent} e - 触摸事件
     */
    handleTouchStart(e) {
        e.preventDefault();
        
        if (e.touches.length === 0) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        if (this.drawingService) {
            this.drawingService.startDrawing(x, y);
        }
    }

    /**
     * 处理触摸移动事件(使用requestAnimationFrame优化)
     * @param {TouchEvent} e - 触摸事件
     */
    handleTouchMove(e) {
        e.preventDefault();
        
        if (!this.drawingService || !this.drawingService.isDrawing) {
            return;
        }
        
        if (e.touches.length === 0) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        // 保存待绘制的坐标
        this.pendingDraw = { x, y };
        
        // 如果还没有调度绘制,则调度一次
        if (!this.isDrawingScheduled) {
            this.isDrawingScheduled = true;
            this.animationFrameId = requestAnimationFrame(() => {
                if (this.pendingDraw && this.drawingService) {
                    this.drawingService.draw(this.pendingDraw.x, this.pendingDraw.y);
                }
                this.isDrawingScheduled = false;
                this.pendingDraw = null;
            });
        }
    }

    /**
     * 处理触摸结束事件
     * @param {TouchEvent} e - 触摸事件
     */
    handleTouchEnd(e) {
        e.preventDefault();
        
        if (this.drawingService) {
            this.drawingService.stopDrawing();
        }
    }

    /**
     * 调整画布大小(响应式)
     */
    resize() {
        if (!this.canvas || !this.container) return;

        // 保存当前画布内容
        const imageData = this.drawingService && this.drawingService.canvas
            ? this.drawingService.exportAsImage()
            : null;

        // 获取容器尺寸
        let containerWidth = this.container.clientWidth;
        let containerHeight = this.container.clientHeight;

        // 如果容器没有尺寸，使用默认值
        if (!containerWidth || containerWidth <= 0) {
            containerWidth = 800;
        }
        if (!containerHeight || containerHeight <= 0) {
            containerHeight = 600;
        }

        // 设置画布尺寸
        // 使用固定的宽高比(4:3)或填充容器
        const aspectRatio = 4 / 3;
        let canvasWidth = containerWidth;
        let canvasHeight = containerWidth / aspectRatio;

        // 如果高度超过容器,则按高度计算
        if (canvasHeight > containerHeight) {
            canvasHeight = containerHeight;
            canvasWidth = containerHeight * aspectRatio;
        }

        // 确保尺寸为正整数
        canvasWidth = Math.max(100, Math.floor(canvasWidth));
        canvasHeight = Math.max(100, Math.floor(canvasHeight));

        // 设置画布的实际像素尺寸
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        
        // 设置画布的显示尺寸(CSS)
        this.canvas.style.width = `${canvasWidth}px`;
        this.canvas.style.height = `${canvasHeight}px`;
        
        // 重新初始化画布上下文设置
        if (this.drawingService && this.drawingService.ctx) {
            this.drawingService.ctx.lineCap = 'round';
            this.drawingService.ctx.lineJoin = 'round';
        }
        
        // 恢复画布内容
        if (imageData && this.drawingService) {
            this.drawingService.loadImageData(imageData);
        }
        
        console.log(`画布尺寸已调整: ${canvasWidth}x${canvasHeight}`);
    }

    /**
     * 渲染画布
     */
    render() {
        // 画布内容由DrawingService管理,这里不需要额外渲染
        // 此方法保留用于未来可能的扩展
    }

    /**
     * 销毁画布组件
     */
    destroy() {
        // 取消待处理的动画帧
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        
        // 断开ResizeObserver
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }
        
        // 移除画布元素
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
        
        this.canvas = null;
        this.drawingService = null;
        
        console.log('画布组件已销毁');
    }
}
window.CanvasComponent = CanvasComponent;
export { CanvasComponent };
