/**
 * 资源加载服务 - 管理图片和视频资源
 */

class ResourceLoader {
    constructor() {
        this.cache = new Map();
        this.retryAttempts = 3; // 重试次数
        this.retryDelay = 1000; // 重试延迟(毫秒)
    }

    /**
     * 加载画册图片列表
     * @returns {Promise<Array<{id: string, path: string, thumbnail: string, loaded: boolean}>>}
     */
    async loadGalleryImages() {
        const images = [];
        
        // 生成21张画册图片的配置
        for (let i = 1; i <= 21; i++) {
            const id = String(i).padStart(2, '0'); // 01, 02, ..., 21
            const path = `画册图片/${id}.jpg`;
            
            images.push({
                id: id,
                path: path,
                thumbnail: path, // 缩略图与原图相同
                loaded: false
            });
        }
        
        return images;
    }

    /**
     * 加载医疗场景视频列表
     * @returns {Promise<Array<{id: string, name: string, path: string, thumbnail: string|null, duration: number|null}>>}
     */
    async loadVideos() {
        // 医疗场景视频列表
        const videoList = [
            { name: '抽血', filename: '抽血.mp4' },
            { name: '打疫苗', filename: '打疫苗.mp4' },
            { name: '儿童B超', filename: '儿童B超.mp4' },
            { name: '肺部听诊', filename: '肺部听诊.MP4' },
            { name: '腹部触诊', filename: '腹部触诊.mp4' },
            { name: '静脉输液', filename: '静脉输液.mp4' },
            { name: '口服药物', filename: '口服药物.mp4' },
            { name: '伤口的消毒与包扎', filename: '伤口的消毒与包扎.mp4' },
            { name: '雾化吸入', filename: '雾化吸入.MP4' },
            { name: '心电图检查', filename: '心电图检查.mp4' },
            { name: '咽喉检查', filename: '咽喉检查.mp4' },
            { name: '振动排痰', filename: '振动排痰.mp4' }
        ];

        const videos = videoList.map((video, index) => {
            // 获取视频路径
            let videoPath;
            if (typeof OSSConfig !== 'undefined' && OSSConfig.isConfigured()) {
                // 使用 OSS URL
                videoPath = OSSConfig.getVideoUrl(video.filename);
            } else {
                // 使用本地路径
                videoPath = `童心画语视频/${video.filename}`;
            }
            
            return {
                id: `video-${index + 1}`,
                name: video.name,
                path: videoPath,
                thumbnail: null, // 暂不提供缩略图
                duration: null // 暂不提供时长
            };
        });

        return videos;
    }

    /**
     * 预加载图片
     * @param {string} path - 图片路径
     * @returns {Promise<HTMLImageElement>}
     */
    async preloadImage(path) {
        // 检查缓存
        if (this.cache.has(path)) {
            return this.cache.get(path);
        }

        return this._loadImageWithRetry(path, this.retryAttempts);
    }

    /**
     * 带重试机制的图片加载
     * @private
     * @param {string} path - 图片路径
     * @param {number} attemptsLeft - 剩余重试次数
     * @returns {Promise<HTMLImageElement>}
     */
    async _loadImageWithRetry(path, attemptsLeft) {
        try {
            const img = await this._loadImage(path);
            this.cache.set(path, img);
            return img;
        } catch (error) {
            if (attemptsLeft > 1) {
                console.warn(`图片加载失败,正在重试... (剩余${attemptsLeft - 1}次): ${path}`);
                await this._delay(this.retryDelay);
                return this._loadImageWithRetry(path, attemptsLeft - 1);
            } else {
                console.error(`图片加载失败,已达到最大重试次数: ${path}`, error);
                throw new Error(`无法加载图片: ${path}`);
            }
        }
    }

    /**
     * 加载单个图片
     * @private
     * @param {string} path - 图片路径
     * @returns {Promise<HTMLImageElement>}
     */
    _loadImage(path) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`图片加载失败: ${path}`));
            
            img.src = path;
        });
    }

    /**
     * 延迟函数
     * @private
     * @param {number} ms - 延迟毫秒数
     * @returns {Promise<void>}
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 懒加载图片 - 使用Intersection Observer
     * @param {HTMLElement} container - 容器元素
     * @param {Object} options - 配置选项
     * @param {number} options.rootMargin - 提前加载的边距(像素)
     * @param {number} options.threshold - 可见度阈值(0-1)
     */
    lazyLoadImages(container, options = {}) {
        const {
            rootMargin = '50px',
            threshold = 0.01
        } = options;

        // 检查浏览器是否支持Intersection Observer
        if (!('IntersectionObserver' in window)) {
            console.warn('浏览器不支持Intersection Observer,将立即加载所有图片');
            this._loadAllImagesImmediately(container);
            return;
        }

        // 创建Intersection Observer
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                // 当图片进入视口时
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.dataset.src;
                    
                    if (src && !img.src) {
                        // 加载图片
                        this._loadLazyImage(img, src);
                        
                        // 停止观察该图片
                        obs.unobserve(img);
                    }
                }
            });
        }, {
            rootMargin: rootMargin,
            threshold: threshold
        });

        // 查找所有需要懒加载的图片
        const lazyImages = container.querySelectorAll('img[data-src]');
        
        lazyImages.forEach(img => {
            observer.observe(img);
        });

        // 保存observer引用以便后续清理
        if (!this.observers) {
            this.observers = [];
        }
        this.observers.push(observer);
    }

    /**
     * 加载懒加载图片
     * @private
     * @param {HTMLImageElement} img - 图片元素
     * @param {string} src - 图片源路径
     */
    async _loadLazyImage(img, src) {
        try {
            // 添加加载中的类
            img.classList.add('loading');
            
            // 预加载图片
            await this.preloadImage(src);
            
            // 设置图片源
            img.src = src;
            
            // 移除data-src属性
            img.removeAttribute('data-src');
            
            // 添加已加载的类
            img.classList.remove('loading');
            img.classList.add('loaded');
            
        } catch (error) {
            console.error('懒加载图片失败:', src, error);
            
            // 添加错误类
            img.classList.remove('loading');
            img.classList.add('error');
            
            // 触发错误事件
            img.dispatchEvent(new CustomEvent('lazyload-error', {
                detail: { src, error }
            }));
        }
    }

    /**
     * 立即加载所有图片(降级方案)
     * @private
     * @param {HTMLElement} container - 容器元素
     */
    _loadAllImagesImmediately(container) {
        const lazyImages = container.querySelectorAll('img[data-src]');
        
        lazyImages.forEach(img => {
            const src = img.dataset.src;
            if (src) {
                img.src = src;
                img.removeAttribute('data-src');
            }
        });
    }

    /**
     * 清理所有observers
     */
    cleanup() {
        if (this.observers) {
            this.observers.forEach(observer => observer.disconnect());
            this.observers = [];
        }
    }

    /**
     * 加载贴纸资源
     * @returns {Promise<Array<{id: string, path: string, category: string}>>}
     */
    async loadStickers() {
        // 贴纸列表 - 至少10个贴纸
        const stickers = [
            { id: 'sticker-1', filename: 'star.png', category: '装饰' },
            { id: 'sticker-2', filename: 'heart.png', category: '装饰' },
            { id: 'sticker-3', filename: 'smile.png', category: '表情' },
            { id: 'sticker-4', filename: 'happy.png', category: '表情' },
            { id: 'sticker-5', filename: 'cat.png', category: '动物' },
            { id: 'sticker-6', filename: 'dog.png', category: '动物' },
            { id: 'sticker-7', filename: 'rabbit.png', category: '动物' },
            { id: 'sticker-8', filename: 'flower.png', category: '装饰' },
            { id: 'sticker-9', filename: 'sun.png', category: '装饰' },
            { id: 'sticker-10', filename: 'cloud.png', category: '装饰' },
            { id: 'sticker-11', filename: 'rainbow.png', category: '装饰' },
            { id: 'sticker-12', filename: 'balloon.png', category: '装饰' }
        ];

        return stickers.map(sticker => ({
            id: sticker.id,
            path: `assets/stickers/${sticker.filename}`,
            category: sticker.category
        }));
    }

    /**
     * 加载印章资源
     * @returns {Promise<Array<{id: string, path: string, shape: string}>>}
     */
    async loadStamps() {
        // 印章列表 - 至少5个印章
        const stamps = [
            { id: 'stamp-1', filename: 'circle.png', shape: '圆形' },
            { id: 'stamp-2', filename: 'star.png', shape: '星形' },
            { id: 'stamp-3', filename: 'heart.png', shape: '心形' },
            { id: 'stamp-4', filename: 'square.png', shape: '方形' },
            { id: 'stamp-5', filename: 'triangle.png', shape: '三角形' },
            { id: 'stamp-6', filename: 'flower.png', shape: '花形' },
            { id: 'stamp-7', filename: 'butterfly.png', shape: '蝴蝶形' }
        ];

        return stamps.map(stamp => ({
            id: stamp.id,
            path: `assets/stamps/${stamp.filename}`,
            shape: stamp.shape
        }));
    }

    /**
     * 加载模板资源
     * @returns {Promise<Array<{id: string, name: string, path: string, thumbnail: string, category: string}>>}
     */
    async loadTemplates() {
        // 描边涂色模板列表
        const templates = [
            { id: 'coloring-bear', name: '小熊', filename: 'coloring-bear.svg', category: '动物' },
            { id: 'coloring-balloon', name: '气球', filename: 'coloring-balloon.svg', category: '物品' },
            { id: 'coloring-cloud', name: '云朵', filename: 'coloring-cloud.svg', category: '自然' },
            { id: 'coloring-blocks', name: '积木', filename: 'coloring-blocks.svg', category: '物品' },
            { id: 'coloring-tree', name: '圣诞树', filename: 'coloring-tree.svg', category: '节日' },
            { id: 'coloring-star', name: '星星', filename: 'coloring-star.svg', category: '形状' },
            { id: 'coloring-apple', name: '苹果', filename: 'coloring-apple.svg', category: '水果' },
            { id: 'coloring-umbrella', name: '雨伞', filename: 'coloring-umbrella.svg', category: '物品' },
            { id: 'coloring-bird', name: '小鸟', filename: 'coloring-bird.svg', category: '动物' },
            { id: 'coloring-egg', name: '彩蛋', filename: 'coloring-egg.svg', category: '节日' },
            { id: 'coloring-car', name: '汽车', filename: 'coloring-car.svg', category: '交通' }
        ];

        return templates.map(template => ({
            id: template.id,
            name: template.name,
            path: `assets/templates/${template.filename}`,
            thumbnail: `assets/templates/${template.filename}`, // 缩略图与原图相同
            category: template.category
        }));
    }
}

// 创建全局资源加载器实例
const resourceLoader = new ResourceLoader();
window.resourceLoader = resourceLoader;
export { resourceLoader, ResourceLoader };
