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

        const welcomeTitle = '欢迎来到童心陪诊';
        const welcomeSubtitle = '专业的儿童情绪疗愈平台，陪伴孩子健康成长';
        const welcomeDescription = '在这里，你可以观看疗愈画册、学习医疗知识、创作绘画作品、记录每日心情，还能通过完成任务获得安心岛徽章奖励！医生和家长也会陪伴你一起成长 💖';

        // 检查是否已经有首页内容
        const existingHomePage = this.container.querySelector('.home-page');
        if (existingHomePage) {
            // 如果已存在,只更新欢迎标题
            const titleElement = existingHomePage.querySelector('.welcome-title');
            if (titleElement && titleElement.textContent !== welcomeTitle) {
                titleElement.textContent = welcomeTitle;
                console.log('更新首页欢迎标题:', welcomeTitle);
            }
            // 确保心情功能已初始化
            this.initMoodTracker();
            return;
        }
        
        this.container.innerHTML = `
            <div class="page home-page">
                <!-- 欢迎区域 -->
                <div class="welcome-section">
                    <div class="welcome-icon">🌈✨</div>
                    <h1 class="welcome-title">${welcomeTitle}</h1>
                    <p class="welcome-subtitle">${welcomeSubtitle}</p>
                    <p class="welcome-description">${welcomeDescription}</p>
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
                        <a href="/emotional-healing" data-route="/emotional-healing" class="quick-link-card card-emotional">
                            <div class="card-icon">💝</div>
                            <h3 class="card-title">情绪疗愈</h3>
                            <p class="card-description">观看童话画册、医疗科普视频，用安心岛徽章解锁精彩内容</p>
                            <div class="card-arrow">→</div>
                        </a>

                        <a href="/clinical" data-route="/clinical" class="quick-link-card card-clinical">
                            <div class="card-icon">🏥</div>
                            <h3 class="card-title">临床支持</h3>
                            <p class="card-description">疼痛评估、焦虑量表、情绪记录，帮助医生了解你的状态</p>
                            <div class="card-arrow">→</div>
                        </a>

                        <a href="/family" data-route="/family" class="quick-link-card card-family">
                            <div class="card-icon">👨‍👩‍👧</div>
                            <h3 class="card-title">家庭延伸</h3>
                            <p class="card-description">完成医生布置的任务、与医生沟通、查看批阅结果</p>
                            <div class="card-arrow">→</div>
                        </a>
                    </div>
                </div>
                
                <!-- 特色功能介绍 -->
                <div class="features-section">
                    <h2 class="section-title">你可以做什么 🌟</h2>
                    <div class="features-grid">
                        <div class="feature-item">
                            <div class="feature-icon">📚</div>
                            <h4 class="feature-title">童话画册</h4>
                            <p class="feature-text">精美疗愈画册，用安心岛徽章解锁</p>
                        </div>

                        <div class="feature-item">
                            <div class="feature-icon">🎬</div>
                            <h4 class="feature-title">科普视频</h4>
                            <p class="feature-text">了解医疗检查，不再害怕</p>
                        </div>

                        <div class="feature-item">
                            <div class="feature-icon">🎨</div>
                            <h4 class="feature-title">自由绘画</h4>
                            <p class="feature-text">丰富画笔工具，随心创作</p>
                        </div>

                        <div class="feature-item">
                            <div class="feature-icon">📋</div>
                            <h4 class="feature-title">完成任务</h4>
                            <p class="feature-text">完成医生布置的疗愈任务</p>
                        </div>

                        <div class="feature-item">
                            <div class="feature-icon">🏆</div>
                            <h4 class="feature-title">安心岛徽章奖励</h4>
                            <p class="feature-text">努力获得奖励，解锁精彩</p>
                        </div>

                        <div class="feature-item">
                            <div class="feature-icon">💬</div>
                            <h4 class="feature-title">医患沟通</h4>
                            <p class="feature-text">与医生安全私密交流</p>
                        </div>
                    </div>
                </div>
                
                <!-- 温馨提示 -->
                <div class="tips-section">
                    <div class="tips-card">
                        <div class="tips-icon">💡</div>
                        <div class="tips-content">
                            <h4 class="tips-title">温馨提示</h4>
                            <p class="tips-text">你的作品和数据都安全保存在云端，医生可以查看你的创作和评估结果，更好地帮助你哦！</p>
                        </div>
                    </div>
                </div>

                <!-- 底部版权 -->
                <footer class="page-footer">
                    <p class="copyright">© 2026 童心画语 - 华北理工大学</p>
                    <div class="icp-info">
                        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">晋ICP备2026002531号</a>
                        <a href="http://www.beian.gov.cn/portal/recordQuery?token=14020202003010" target="_blank" rel="noopener noreferrer" class="police-record">
                            <img class="police-icon" src="/picture/beian-gongan.png" alt="公安备案图标">
                            晋公网安备14020202003010号
                        </a>
                    </div>
                </footer>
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
     * 保存心情 - 使用情绪记录API，实现与临床支持页面的数据互通
     */
    async saveMood(mood) {
        // 检查用户是否已登录
        if (!window.authService || !authService.isAuthenticated()) {
            if (typeof Notification !== 'undefined' && Notification.show) {
                Notification.show('请先登录 💡', 'warning');
            }
            // 跳转到登录页
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        const now = new Date();
        const moodLabels = {
            happy: '开心',
            excited: '兴奋',
            calm: '平静',
            sad: '难过',
            angry: '生气',
            tired: '疲惫'
        };

        // 保存到后端情绪记录API（与临床支持页面共用）
        try {
            await window.authService.createEmotion({
                emotion: moodLabels[mood] || '开心',
                score: 3, // 默认强度
                note: '来自首页今日心情',
                date: now.toLocaleDateString('zh-CN')
            });
        } catch (error) {
            // 静默处理错误
            if (typeof Notification !== 'undefined' && Notification.show) {
                Notification.show('保存失败，请重试', 'error');
            }
            return;
        }

        this.loadTodayMood();

        if (typeof Notification !== 'undefined' && Notification.show) {
            Notification.show('心情已记录! 🎉', 'success');
        }
    }

    // 获取心情对应的 emoji
    getMoodEmoji(mood) {
        const emojis = {
            happy: '😊',
            excited: '🤩',
            calm: '😌',
            sad: '😢',
            angry: '😠',
            tired: '😴'
        };
        return emojis[mood] || '😊';
    }

    /**
     * 加载今日心情 - 从情绪记录API获取数据
     */
    async loadTodayMood() {
        const moodHistory = this.container.querySelector('#mood-history');
        if (!moodHistory) return;

        // 检查用户是否已登录
        if (!window.authService || !authService.isAuthenticated()) {
            // 未登录时显示提示
            moodHistory.innerHTML = `
                <div class="mood-prompt">
                    <span class="mood-prompt-icon">🔐</span>
                    <span class="mood-prompt-text">请登录后记录心情</span>
                </div>
            `;
            return;
        }

        const today = new Date().toLocaleDateString('zh-CN');

        // 从后端情绪记录API获取数据
        let todayMood = null;
        try {
            const response = await window.authService.getEmotions();
            const emotions = response.data || [];
            // 找到今天的来自首页今日心情的记录
            todayMood = emotions.find(e => {
                const emotionDate = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
                return emotionDate === today && e.note === '来自首页今日心情';
            });
            if (todayMood) {
                // 将情绪名称转换回mood类型
                const emotionToMood = {
                    '开心': 'happy',
                    '兴奋': 'excited',
                    '平静': 'calm',
                    '难过': 'sad',
                    '生气': 'angry',
                    '疲惫': 'tired'
                };
                todayMood = {
                    mood: emotionToMood[todayMood.emotion] || 'happy',
                    date: today,
                    timestamp: new Date(todayMood.created_at).getTime()
                };
            }
        } catch (error) {
            // 静默处理错误，不打印到控制台
            // 可能是token过期，用户会被自动跳转到登录页
        }

        // 清除所有选中状态
        const moodItems = this.container.querySelectorAll('.mood-item');
        moodItems.forEach(item => item.classList.remove('selected'));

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

        if (todayMood) {
            // 已记录今日心情
            moodHistory.innerHTML = `
                <div class="mood-today-recorded">
                    <div class="mood-today-info">
                        <span class="mood-today-emoji">${moodEmojis[todayMood.mood] || '📝'}</span>
                        <span class="mood-today-text">今天你的心情是: <strong>${moodLabels[todayMood.mood] || '心情'}</strong></span>
                    </div>
                </div>
            `;

            // 标记选中的心情
            const selectedItem = this.container.querySelector(`[data-mood="${todayMood.mood}"]`);
            if (selectedItem) {
                selectedItem.classList.add('selected');
            }
        } else {
            // 未记录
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
