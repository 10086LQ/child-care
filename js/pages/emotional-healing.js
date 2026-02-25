/**
 * 情绪疗愈页面 - 整合画册导读、绘画板和作品集的标签页
 */

class EmotionalHealingPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.currentTab = 'drawing'; // 默认显示绘画疗愈标签
        this.galleryPage = null;
        this.drawingBoardPage = null;
        this.portfolioPage = null;
    }

    /**
     * 渲染页面
     */
    render() {
        this.container.innerHTML = `
            <div class="page emotional-healing-page">
                <!-- 页面标题 -->
                <div class="page-header">
                    <h1 class="page-title">💝 情绪疗愈</h1>
                    <p class="page-subtitle">通过故事和绘画,缓解你的情绪,让心情变得更好</p>
                </div>

                <!-- 标签页导航 -->
                <div class="healing-tabs">
                    <button class="healing-tab" data-tab="gallery">
                        <span class="tab-icon">📖</span>
                        <span class="tab-label">画册导读</span>
                    </button>
                    <button class="healing-tab active" data-tab="drawing">
                        <span class="tab-icon">🎨</span>
                        <span class="tab-label">绘画疗愈</span>
                    </button>
                    <button class="healing-tab" data-tab="portfolio">
                        <span class="tab-icon">🖼️</span>
                        <span class="tab-label">作品集</span>
                    </button>
                </div>

                <!-- 标签页内容容器 -->
                <div class="healing-tab-content" id="healing-tab-content"></div>
            </div>
        `;

        // 绑定标签页切换事件
        this.bindTabEvents();

        // 渲染默认标签页内容
        this.switchTab(this.currentTab);

        console.log('情绪疗愈页面已渲染');
    }

    /**
     * 绑定标签页切换事件
     */
    bindTabEvents() {
        const tabs = this.container.querySelectorAll('.healing-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });
    }

    /**
     * 切换标签页
     */
    switchTab(tabName) {
        // 更新当前标签
        this.currentTab = tabName;

        // 更新标签按钮状态
        const tabs = this.container.querySelectorAll('.healing-tab');
        tabs.forEach(tab => {
            if (tab.getAttribute('data-tab') === tabName) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // 销毁之前的页面实例
        this.destroyCurrentPage();

        // 获取内容容器
        const contentContainer = this.container.querySelector('#healing-tab-content');
        if (!contentContainer) return;

        // 清空内容
        contentContainer.innerHTML = '';

        // 根据标签加载对应内容
        switch (tabName) {
            case 'gallery':
                this.loadGalleryTab(contentContainer);
                break;
            case 'drawing':
                this.loadDrawingTab(contentContainer);
                break;
            case 'portfolio':
                this.loadPortfolioTab(contentContainer);
                break;
        }
    }

    /**
     * 加载画册导读标签页
     */
    loadGalleryTab(container) {
        if (typeof GalleryPage !== 'undefined') {
            this.galleryPage = new GalleryPage(container);
            this.galleryPage.render();
        } else {
            container.innerHTML = '<p style="text-align: center; padding: 40px;">画册导读功能加载中...</p>';
        }
    }

    /**
     * 加载绘画疗愈标签页
     */
    loadDrawingTab(container) {
        if (typeof DrawingBoardPage !== 'undefined') {
            this.drawingBoardPage = new DrawingBoardPage(container);
            this.drawingBoardPage.render();
        } else {
            container.innerHTML = '<p style="text-align: center; padding: 40px;">绘画板功能加载中...</p>';
        }
    }

    /**
     * 加载作品集标签页
     */
    loadPortfolioTab(container) {
        if (typeof PortfolioPage !== 'undefined') {
            this.portfolioPage = new PortfolioPage(container);
            this.portfolioPage.render();
        } else {
            container.innerHTML = '<p style="text-align: center; padding: 40px;">作品集功能加载中...</p>';
        }
    }

    /**
     * 销毁当前页面实例
     */
    destroyCurrentPage() {
        if (this.galleryPage && typeof this.galleryPage.destroy === 'function') {
            this.galleryPage.destroy();
            this.galleryPage = null;
        }
        if (this.drawingBoardPage && typeof this.drawingBoardPage.destroy === 'function') {
            this.drawingBoardPage.destroy();
            this.drawingBoardPage = null;
        }
        if (this.portfolioPage && typeof this.portfolioPage.destroy === 'function') {
            this.portfolioPage.destroy();
            this.portfolioPage = null;
        }
    }

    /**
     * 销毁页面
     */
    destroy() {
        this.destroyCurrentPage();
        console.log('情绪疗愈页面已销毁');
    }
}

// 导出供路由使用
window.EmotionalHealingPage = EmotionalHealingPage;
export { EmotionalHealingPage };
