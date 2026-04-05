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
            const path = `picture/${id}.webp`;
            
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
     * 加载医疗场景视频列表（使用B站视频）
     * @returns {Promise<Array<{id: string, name: string, bvid: string, embedUrl: string, videoUrl: string, thumbnail: string|null, hasVideo: boolean}>>}
     */
    async loadVideos() {
        // 动态导入B站配置
        let BilibiliConfig;
        try {
            const module = await import('../config/bilibili-config.js');
            BilibiliConfig = module.default || window.BilibiliConfig;
        } catch (error) {
            console.error('加载B站配置失败:', error);
            BilibiliConfig = window.BilibiliConfig;
        }

        if (!BilibiliConfig) {
            console.error('B站配置未找到');
            return [];
        }

        // 医疗场景视频列表
        const videoList = [
            '抽血',
            '打疫苗',
            '儿童B超',
            '肺部听诊',
            '腹部触诊',
            '静脉输液',
            '口服药物',
            '伤口的消毒与包扎',
            '雾化吸入',
            '心电图检查',
            '咽喉检查',
            '振动排痰'
        ];

        const videos = videoList.map((name, index) => {
            const bvid = BilibiliConfig.videos[name] || '';
            const coverUrl = BilibiliConfig.getCoverUrl(name);
            
            return {
                id: `video-${index + 1}`,
                name: name,
                bvid: bvid,
                embedUrl: BilibiliConfig.getEmbedUrl(bvid),
                videoUrl: BilibiliConfig.getVideoUrl(bvid),
                coverUrl: coverUrl, // 本地封面URL
                thumbnail: null,
                hasVideo: !!bvid // 标记是否已配置视频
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
            // 贴纸列表 - 使用新的贴纸资源
            const stickers = [
                { id: 'sticker-1', filename: 'layer-1.webp', category: '装饰' },
                { id: 'sticker-2', filename: 'layer-2.webp', category: '装饰' },
                { id: 'sticker-3', filename: 'layer-3.webp', category: '装饰' },
                { id: 'sticker-4', filename: 'layer-4.webp', category: '装饰' },
                { id: 'sticker-5', filename: 'layer-6.webp', category: '装饰' },
                { id: 'sticker-6', filename: 'oval-1.webp', category: '装饰' }
            ];

            // 添加时间戳防止缓存
            const timestamp = Date.now();
            return stickers.map(sticker => ({
                id: sticker.id,
                path: `assets/stickers/${sticker.filename}?v=${timestamp}`,
                category: sticker.category
            }));
        }


    /**
     * 加载印章资源
     * @returns {Promise<Array<{id: string, path: string, shape: string}>>}
     */
    async loadStamps() {
            // 印章列表 - 使用新的印章资源
            const stamps = [
                { id: 'stamp-1', filename: 'rectangle-1.webp', shape: '矩形' },
                { id: 'stamp-2', filename: 'layer-3.webp', shape: '图案' },
                { id: 'stamp-3', filename: 'layer-7.webp', shape: '图案' },
                { id: 'stamp-4', filename: 'layer-8.webp', shape: '图案' },
                { id: 'stamp-5', filename: 'layer-9.webp', shape: '图案' },
                { id: 'stamp-6', filename: 'layer-10.webp', shape: '图案' },
                { id: 'stamp-7', filename: 'layer-11.webp', shape: '图案' },
                { id: 'stamp-8', filename: 'cloud-pattern.webp', shape: '祥云' }
            ];

            // 添加时间戳防止缓存
            const timestamp = Date.now();
            return stamps.map(stamp => ({
                id: stamp.id,
                path: `assets/stamps/${stamp.filename}?v=${timestamp}`,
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
