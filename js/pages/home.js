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
            // 即使跳过渲染,也要初始化心情功能
            this.initMoodTracker();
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
                
                <!-- 今日心情 -->
                <div class="mood-section">
                    <h2 class="section-title">今日心情 😊</h2>
                    <p class="mood-subtitle">点击选择你今天的心情吧!</p>
                    <div class="mood-grid" id="mood-grid">
                        <button class="mood-item" data-mood="happy" title="开心">
                            <div class="mood-emoji">😊</div>
                            <div class="mood-label">开心</div>
                        </button>
                        <button class="mood-item" data-mood="excited" title="兴奋">
                            <div class="mood-emoji">🤩</div>
                            <div class="mood-label">兴奋</div>
                        </button>
                        <button class="mood-item" data-mood="calm" title="平静">
                            <div class="mood-emoji">😌</div>
                            <div class="mood-label">平静</div>
                        </button>
                        <button class="mood-item" data-mood="sad" title="难过">
                            <div class="mood-emoji">😢</div>
                            <div class="mood-label">难过</div>
                        </button>
                        <button class="mood-item" data-mood="angry" title="生气">
                            <div class="mood-emoji">😠</div>
                            <div class="mood-label">生气</div>
                        </button>
                        <button class="mood-item" data-mood="tired" title="疲惫">
                            <div class="mood-emoji">😴</div>
                            <div class="mood-label">疲惫</div>
                        </button>
                    </div>
                    <div class="mood-history" id="mood-history"></div>
                </div>
                
                <!-- 功能快捷入口 -->
                <div class="quick-links-section">
                    <h2 class="section-title">开始探索吧 🎈</h2>
                    <div class="quick-links">
                        <a href="/emotion-healing" data-route="/emotion-healing" class="quick-link-card card-gallery">
                            <div class="card-icon">💝</div>
                            <h3 class="card-title">情绪疗愈</h3>
                            <p class="card-description">通过童话故事和温馨画面,舒缓紧张情绪,建立积极心态</p>
                            <div class="card-arrow">→</div>
                        </a>
                        
                        <a href="/clinical" data-route="/clinical" class="quick-link-card card-drawing">
                            <div class="card-icon">🏥</div>
                            <h3 class="card-title">临床支持</h3>
                            <p class="card-description">专业评估工具和医疗场景介绍,帮助了解治疗过程</p>
                            <div class="card-arrow">→</div>
                        </a>
                        
                        <a href="/family" data-route="/family" class="quick-link-card card-portfolio">
                            <div class="card-icon">👨‍👩‍👧‍👦</div>
                            <h3 class="card-title">家庭延伸</h3>
                            <p class="card-description">记录成长点滴,分享创作作品,促进亲子互动交流</p>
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

        // 初始化心情功能
        this.initMoodTracker();
        
        console.log('首页已渲染');
    }

    /**
     * 初始化心情追踪功能
     */
    initMoodTracker() {
        const moodGrid = this.container.querySelector('#mood-grid');
        const moodHistory = this.container.querySelector('#mood-history');
        
        if (!moodGrid || !moodHistory) {
            return;
        }

        // 加载今日心情
        this.loadTodayMood();

        // 绑定心情选择事件
        moodGrid.addEventListener('click', (e) => {
            const moodItem = e.target.closest('.mood-item');
            if (!moodItem) return;

            const mood = moodItem.dataset.mood;
            this.saveMood(mood);
        });
    }

    /**
     * 保存心情
     */
    saveMood(mood) {
        const today = new Date().toLocaleDateString('zh-CN');
        const now = new Date();
        const moodData = {
            mood: mood,
            date: today,
            timestamp: Date.now()
        };

        // 保存到localStorage (首页用)
        if (typeof storageService !== 'undefined') {
            storageService.setSetting('today_mood', moodData);
        } else {
            localStorage.setItem('today_mood', JSON.stringify(moodData));
        }

        // 同时保存到临床支持的情绪记录
        const moodEmojis = {
            happy: '😊',
            excited: '🤩',
            calm: '😌',
            sad: '😢',
            angry: '😠',
            tired: '😴'
        };

        const moodLabels = {
            happy: '开心',
            excited: '兴奋',
            calm: '平静',
            sad: '难过',
            angry: '生气',
            tired: '疲惫'
        };

        // 获取所有情绪记录
        const emotionRecords = JSON.parse(localStorage.getItem('emotion_records') || '[]');
        
        // 删除今天所有来自首页的记录(确保每天只有一条今日心情)
        const filteredRecords = emotionRecords.filter(r => 
            !(r.date === today && r.note === '来自首页今日心情')
        );
        
        // 添加新的今日心情记录
        const emotionRecord = {
            id: Date.now().toString(),
            emotion: moodLabels[mood],
            emoji: moodEmojis[mood],
            intensity: 3, // 默认强度为3
            note: '来自首页今日心情',
            date: today,
            time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
            timestamp: now.getTime()
        };

        filteredRecords.unshift(emotionRecord);
        localStorage.setItem('emotion_records', JSON.stringify(filteredRecords));

        // 更新显示
        this.loadTodayMood();

        // 显示提示
        if (typeof Notification !== 'undefined' && Notification.show) {
            Notification.show('心情已记录! 🎉', 'success');
        }
    }

    /**
     * 加载今日心情
     */
    loadTodayMood() {
        const moodHistory = this.container.querySelector('#mood-history');
        if (!moodHistory) return;

        let moodData;
        if (typeof storageService !== 'undefined') {
            moodData = storageService.getSetting('today_mood');
        } else {
            const data = localStorage.getItem('today_mood');
            moodData = data ? JSON.parse(data) : null;
        }

        const today = new Date().toLocaleDateString('zh-CN');

        // 清除所有选中状态
        const moodItems = this.container.querySelectorAll('.mood-item');
        moodItems.forEach(item => item.classList.remove('selected'));

        if (moodData && moodData.date === today) {
            // 显示今日心情
            const moodEmojis = {
                happy: '😊',
                excited: '🤩',
                calm: '😌',
                sad: '😢',
                angry: '😠',
                tired: '😴'
            };

            const moodLabels = {
                happy: '开心',
                excited: '兴奋',
                calm: '平静',
                sad: '难过',
                angry: '生气',
                tired: '疲惫'
            };

            moodHistory.innerHTML = `
                <div class="mood-today">
                    <span class="mood-today-emoji">${moodEmojis[moodData.mood]}</span>
                    <span class="mood-today-text">今天你的心情是: <strong>${moodLabels[moodData.mood]}</strong></span>
                </div>
            `;

            // 标记选中的心情
            const selectedItem = this.container.querySelector(`[data-mood="${moodData.mood}"]`);
            if (selectedItem) {
                selectedItem.classList.add('selected');
            }
        } else {
            moodHistory.innerHTML = `
                <div class="mood-prompt">
                    <span class="mood-prompt-icon">👆</span>
                    <span class="mood-prompt-text">还没有记录今天的心情哦,快来选择一个吧!</span>
                </div>
            `;
        }
    }

    /**
     * 销毁页面
     */
    destroy() {
        // 清理事件监听器等
        console.log('首页已销毁');
    }
}

// 导出供其他模块使用
window.HomePage = HomePage;
export { HomePage };
