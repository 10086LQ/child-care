/**
 * 首页 - 应用欢迎页面
 */

class HomePage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.name = 'home';
    }

    /**
     * 渲染首页内容
     */
    render() {
        if (!this.container) {
            console.error('首页容器不存在');
            return;
        }

        // 检查是否已经有首页内容(从HTML预渲染),如果有就不重新渲染,避免跳动
        const existingHomePage = this.container.querySelector('.home-page');
        if (existingHomePage) {
            console.log('首页内容已存在,跳过渲染');
            return;
        }

        this.container.innerHTML = `
            <div class="page home-page">
                <!-- 欢迎区域 -->
                <div class="welcome-section">
                    <div class="welcome-icon">🌈✨</div>
                    <h1 class="welcome-title">欢迎来到童心陪诊</h1>
                    <p class="welcome-subtitle">让我们一起用画笔和故事,记录美好的时光!</p>
                    <p class="welcome-description">在这里,你可以浏览精美的童话画册、创作属于自己的艺术作品、保存珍贵的回忆 💖</p>
                </div>
                
                <!-- 功能快捷入口 -->
                <div class="quick-links-section">
                    <h2 class="section-title">开始探索吧 🎈</h2>
                    <div class="quick-links">
                        <a href="/gallery" data-route="/gallery" class="quick-link-card card-gallery">
                            <div class="card-icon">📚</div>
                            <h3 class="card-title">画册导读</h3>
                            <p class="card-description">浏览精美的童话故事画册和医疗场景视频</p>
                            <div class="card-arrow">→</div>
                        </a>
                        
                        <a href="/drawing-board" data-route="/drawing-board" class="quick-link-card card-drawing">
                            <div class="card-icon">🎨</div>
                            <h3 class="card-title">绘画板</h3>
                            <p class="card-description">开始创作你的艺术作品,使用画笔、贴纸和印章</p>
                            <div class="card-arrow">→</div>
                        </a>
                        
                        <a href="/portfolio" data-route="/portfolio" class="quick-link-card card-portfolio">
                            <div class="card-icon">🖼️</div>
                            <h3 class="card-title">作品集</h3>
                            <p class="card-description">保存和查看你在绘画板创作的所有艺术作品</p>
                            <div class="card-arrow">→</div>
                        </a>
                    </div>
                </div>
                
                <!-- 特色功能介绍 -->
                <div class="features-section">
                    <h2 class="section-title">你可以做什么 🌟</h2>
                    <div class="features-grid">
                        <div class="feature-item">
                            <div class="feature-icon">�</div>
                            <h4 class="feature-title">观看童话画册</h4>
                            <p class="feature-text">21张精美画册图片等你来探索</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">🎬</div>
                            <h4 class="feature-title">学习医疗知识</h4>
                            <p class="feature-text">通过视频了解各种医疗过程</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">🖌️</div>
                            <h4 class="feature-title">自由创作</h4>
                            <p class="feature-text">使用多种颜色和工具绘画</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">🎤</div>
                            <h4 class="feature-title">录制故事</h4>
                            <p class="feature-text">为你的作品添加语音叙事</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">�</div>
                            <h4 class="feature-title">保存作品</h4>
                            <p class="feature-text">所有数据安全存储在本地</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">📱</div>
                            <h4 class="feature-title">随时随地</h4>
                            <p class="feature-text">支持手机、平板和电脑</p>
                        </div>
                    </div>
                </div>
                
                <!-- 温馨提示 -->
                <div class="tips-section">
                    <div class="tips-card">
                        <div class="tips-icon">💡</div>
                        <div class="tips-content">
                            <h4 class="tips-title">温馨提示</h4>
                            <p class="tips-text">你的所有作品和数据都安全地保存在你的设备上,不会上传到任何服务器哦!</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        console.log('首页已渲染');
    }

    /**
     * 销毁页面
     */
    destroy() {
        // 清理事件监听器等
        console.log('首页已销毁');
    }
}
