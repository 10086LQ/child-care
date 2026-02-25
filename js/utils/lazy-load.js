/**
 * 图片懒加载工具
 * 用于优化页面加载性能
 */

class LazyLoader {
  constructor(options = {}) {
    this.options = {
      root: null,
      rootMargin: '50px', // 提前50px开始加载
      threshold: 0.01,
      ...options
    };
    
    this.observer = null;
    this.init();
  }

  init() {
    // 检查浏览器是否支持 IntersectionObserver
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        this.handleIntersection.bind(this),
        this.options
      );
    } else {
      // 不支持则直接加载所有图片
      this.loadAllImages();
    }
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        this.loadImage(img);
        this.observer.unobserve(img);
      }
    });
  }

  loadImage(img) {
    const src = img.dataset.src;
    if (!src) return;

    // 创建新图片对象预加载
    const tempImg = new Image();
    tempImg.onload = () => {
      img.src = src;
      img.classList.add('loaded');
      img.removeAttribute('data-src');
    };
    tempImg.onerror = () => {
      console.error(`图片加载失败: ${src}`);
      img.classList.add('error');
    };
    tempImg.src = src;
  }

  loadAllImages() {
    // 降级方案：直接加载所有图片
    const images = document.querySelectorAll('img[data-src]');
    images.forEach(img => this.loadImage(img));
  }

  observe(element) {
    if (this.observer) {
      this.observer.observe(element);
    } else {
      this.loadImage(element);
    }
  }

  observeAll(selector = 'img[data-src]') {
    const images = document.querySelectorAll(selector);
    images.forEach(img => this.observe(img));
  }

  disconnect() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

// 创建全局实例
const lazyLoader = new LazyLoader();

// 导出
export default lazyLoader;
export { LazyLoader };
