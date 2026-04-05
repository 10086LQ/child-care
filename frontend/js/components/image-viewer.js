/**
 * 图片查看器组件 - 全屏图片浏览
 */

class ImageViewerComponent {
    constructor() {
        this.currentIndex = 0;
        this.images = [];
        this.viewerElement = null;
        this.isOpen = false;
    }

    /**
     * 打开图片查看器
     * @param {Array<{src: string, alt: string}>} images - 图片数组
     * @param {number} startIndex - 起始索引
     */
    open(images, startIndex = 0) {
        if (!images || images.length === 0) {
            console.error('没有可显示的图片');
            return;
        }

        this.images = images;
        this.currentIndex = startIndex;
        this.isOpen = true;

        // 创建查看器元素
        this._createViewer();

        // 显示当前图片
        this._showImage(this.currentIndex);

        // 绑定事件
        this._bindEvents();

        // 阻止body滚动
        document.body.style.overflow = 'hidden';

        console.log('图片查看器已打开');
    }

    /**
     * 关闭图片查看器
     */
    close() {
        if (!this.isOpen) return;

        // 移除查看器元素
        if (this.viewerElement) {
            this.viewerElement.remove();
            this.viewerElement = null;
        }

        // 恢复body滚动
        document.body.style.overflow = '';

        // 清理事件监听
        this._unbindEvents();

        this.isOpen = false;

        console.log('图片查看器已关闭');
    }

    /**
     * 显示上一张图片
     */
    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this._showImage(this.currentIndex);
        }
    }

    /**
     * 显示下一张图片
     */
    next() {
        if (this.currentIndex < this.images.length - 1) {
            this.currentIndex++;
            this._showImage(this.currentIndex);
        }
    }

    /**
     * 创建查看器DOM元素
     * @private
     */
    _createViewer() {
        this.viewerElement = document.createElement('div');
        this.viewerElement.className = 'image-viewer';
        this.viewerElement.innerHTML = `
            <div class="image-viewer-overlay"></div>
            <div class="image-viewer-content">
                <img class="image-viewer-image" alt="" />
                <div class="image-viewer-loading">
                    <div class="spinner"></div>
                </div>
            </div>
            <button class="image-viewer-close" aria-label="关闭">✕</button>
            <button class="image-viewer-nav prev" aria-label="上一张">‹</button>
            <button class="image-viewer-nav next" aria-label="下一张">›</button>
            <div class="image-viewer-counter">
                <span class="current-index">1</span> / <span class="total-count">${this.images.length}</span>
            </div>
        `;

        document.body.appendChild(this.viewerElement);
    }

    /**
     * 显示指定索引的图片
     * @private
     * @param {number} index - 图片索引
     */
    _showImage(index) {
        if (!this.viewerElement) return;

        const image = this.images[index];
        if (!image) return;

        const imgElement = this.viewerElement.querySelector('.image-viewer-image');
        const loadingElement = this.viewerElement.querySelector('.image-viewer-loading');
        const counterElement = this.viewerElement.querySelector('.current-index');

        // 显示加载状态
        loadingElement.style.display = 'flex';
        imgElement.style.opacity = '0';

        // 加载图片
        const tempImg = new Image();
        tempImg.onload = () => {
            imgElement.src = image.src;
            imgElement.alt = image.alt || '';
            imgElement.style.opacity = '1';
            loadingElement.style.display = 'none';
        };

        tempImg.onerror = () => {
            console.error('图片加载失败:', image.src);
            loadingElement.innerHTML = `
                <div class="error-message">
                    <span>😢</span>
                    <p>图片加载失败</p>
                </div>
            `;
        };

        tempImg.src = image.src;

        // 更新计数器
        if (counterElement) {
            counterElement.textContent = index + 1;
        }

        // 更新导航按钮状态
        this._updateNavButtons();
    }

    /**
     * 更新导航按钮状态
     * @private
     */
    _updateNavButtons() {
        if (!this.viewerElement) return;

        const prevBtn = this.viewerElement.querySelector('.prev');
        const nextBtn = this.viewerElement.querySelector('.next');

        // 第一张图片时禁用上一张按钮
        if (this.currentIndex === 0) {
            prevBtn.classList.add('disabled');
            prevBtn.disabled = true;
        } else {
            prevBtn.classList.remove('disabled');
            prevBtn.disabled = false;
        }

        // 最后一张图片时禁用下一张按钮
        if (this.currentIndex === this.images.length - 1) {
            nextBtn.classList.add('disabled');
            nextBtn.disabled = true;
        } else {
            nextBtn.classList.remove('disabled');
            nextBtn.disabled = false;
        }
    }

    /**
     * 绑定事件监听
     * @private
     */
    _bindEvents() {
        if (!this.viewerElement) return;

        // 关闭按钮
        const closeBtn = this.viewerElement.querySelector('.image-viewer-close');
        closeBtn.addEventListener('click', () => this.close());

        // 遮罩层点击关闭
        const overlay = this.viewerElement.querySelector('.image-viewer-overlay');
        overlay.addEventListener('click', () => this.close());

        // 导航按钮
        const prevBtn = this.viewerElement.querySelector('.prev');
        const nextBtn = this.viewerElement.querySelector('.next');

        prevBtn.addEventListener('click', () => this.prev());
        nextBtn.addEventListener('click', () => this.next());

        // 键盘导航
        this._handleKeydown = (e) => {
            if (!this.isOpen) return;

            switch (e.key) {
                case 'Escape':
                    this.close();
                    break;
                case 'ArrowLeft':
                    this.prev();
                    break;
                case 'ArrowRight':
                    this.next();
                    break;
            }
        };

        document.addEventListener('keydown', this._handleKeydown);
    }

    /**
     * 解绑事件监听
     * @private
     */
    _unbindEvents() {
        if (this._handleKeydown) {
            document.removeEventListener('keydown', this._handleKeydown);
            this._handleKeydown = null;
        }
    }
}

// 将组件暴露到全局
window.ImageViewerComponent = ImageViewerComponent;
export { ImageViewerComponent };
