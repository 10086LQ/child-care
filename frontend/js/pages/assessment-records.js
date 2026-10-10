/**
 * 医生端评估记录页面组件
 * 展示所有患者的评估记录
 */

class AssessmentRecordsPage {
    constructor(container) {
        this.container = container;
        this.assessments = [];
        this.stats = null;
        this.currentFilter = 'all';  // 当前筛选类型
        this.searchKeyword = '';      // 搜索关键词
    }

    async render() {
        // 检查登录状态和角色
        if (!window.authService || !authService.isAuthenticated()) {
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            }
            return;
        }

        const user = authService.getCurrentUser();
        if (user?.role !== 'doctor' && user?.role !== 'admin') {
            alert('此页面仅限医生访问');
            if (typeof router !== 'undefined') {
                router.navigate('/');
            }
            return;
        }

        // 立即隐藏患儿端导航栏（在任何异步操作之前）
        const navigation = document.getElementById('navigation');
        if (navigation) {
            navigation.style.display = 'none';
        }

        this.container.innerHTML = this.getHTML();
        await this.loadData();
        this.attachEventListeners();
    }

    getHTML() {
        return `
            <div class="assessment-records-page">
                <!-- 主内容区域 -->
                <main class="assessment-main">
                    <!-- 统计卡片 -->
                    <div class="stats-cards" id="statsCards">
                        <div class="stat-card total">
                            <div class="stat-icon">📋</div>
                            <div class="stat-info">
                                <div class="stat-number" id="totalCount">--</div>
                                <div class="stat-label">总评估次数</div>
                            </div>
                        </div>
                        <div class="stat-card today">
                            <div class="stat-icon">📅</div>
                            <div class="stat-info">
                                <div class="stat-number" id="todayCount">--</div>
                                <div class="stat-label">今日评估</div>
                            </div>
                        </div>
                        <div class="stat-card abnormal">
                            <div class="stat-icon">⚠️</div>
                            <div class="stat-info">
                                <div class="stat-number" id="abnormalCount">--</div>
                                <div class="stat-label">异常警报</div>
                            </div>
                        </div>
                    </div>

                    <!-- 类型统计 -->
                    <div class="type-stats">
                        <div class="type-stat-item">
                            <span class="type-icon">😢</span>
                            <span class="type-name">抑郁量表</span>
                            <span class="type-count" id="depressionCount">--</span>
                        </div>
                        <div class="type-stat-item">
                            <span class="type-icon">😰</span>
                            <span class="type-name">焦虑量表</span>
                            <span class="type-count" id="anxietyCount">--</span>
                        </div>
                        <div class="type-stat-item">
                            <span class="type-icon">🤕</span>
                            <span class="type-name">疼痛量表</span>
                            <span class="type-count" id="painCount">--</span>
                        </div>
                    </div>

                    <!-- 筛选和搜索 -->
                    <div class="filter-toolbar">
                        <div class="filter-tabs">
                            <button class="filter-tab active" data-type="all">全部</button>
                            <button class="filter-tab" data-type="depression">抑郁量表</button>
                            <button class="filter-tab" data-type="anxiety">焦虑量表</button>
                            <button class="filter-tab" data-type="pain">疼痛量表</button>
                        </div>
                        <div class="search-box">
                            <input type="text" id="searchInput" placeholder="搜索患者姓名...">
                        </div>
                    </div>

                    <!-- 评估记录列表 -->
                    <div class="assessment-list" id="assessmentList">
                        <!-- 加载中状态 -->
                        <div class="loading-state">
                            <div class="loading-spinner"></div>
                            <p>加载中...</p>
                        </div>
                    </div>

                    <!-- 空状态 -->
                    <div class="empty-state" id="emptyState" style="display: none;">
                        <span class="empty-icon">📊</span>
                        <p>暂无评估记录</p>
                    </div>
                </main>

                <!-- 底部版权信息 -->
                <footer class="doctor-footer page-footer">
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

            <style>
                /* ========================================
                   评估记录页面样式
                   ======================================== */

                .assessment-records-page {
                    min-height: 100vh;
                    background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                    display: flex;
                    flex-direction: column;
                }

                /* ========================================
                   主内容区域
                   ======================================== */
                .assessment-main {
                    flex: 1;
                    padding: 24px 32px;
                    max-width: 1400px;
                    margin: 0 auto;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* ========================================
                   统计卡片
                   ======================================== */
                .stats-cards {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                    margin-bottom: 20px;
                }

                .stat-card {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    border: 1px solid #EBEEF5;
                    transition: all 0.3s;
                }

                .stat-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }

                .stat-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 24px;
                }

                .stat-card.total .stat-icon {
                    background: linear-gradient(135deg, #E8F4FD 0%, #D4EDFC 100%);
                }

                .stat-card.today .stat-icon {
                    background: linear-gradient(135deg, #E8F8F5 0%, #D1F2EB 100%);
                }

                .stat-card.abnormal .stat-icon {
                    background: linear-gradient(135deg, #FEF0F0 0%, #FDE2E2 100%);
                }

                .stat-info {
                    flex: 1;
                }

                .stat-number {
                    font-size: 28px;
                    font-weight: 700;
                    color: #2C3E50;
                }

                .stat-card.abnormal .stat-number {
                    color: #F56C6C;
                }

                .stat-label {
                    font-size: 13px;
                    color: #909399;
                    margin-top: 4px;
                }

                /* ========================================
                   类型统计
                   ======================================== */
                .type-stats {
                    display: flex;
                    gap: 16px;
                    margin-bottom: 20px;
                }

                .type-stat-item {
                    background: white;
                    border-radius: 8px;
                    padding: 12px 20px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    border: 1px solid #EBEEF5;
                    flex: 1;
                }

                .type-icon {
                    font-size: 20px;
                }

                .type-name {
                    font-size: 14px;
                    color: #606266;
                    flex: 1;
                }

                .type-count {
                    font-size: 16px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                /* ========================================
                   筛选工具栏
                   ======================================== */
                .filter-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                .filter-tabs {
                    display: flex;
                    gap: 8px;
                }

                .filter-tab {
                    padding: 8px 16px;
                    background: white;
                    border: 1px solid #DCDFE6;
                    border-radius: 20px;
                    font-size: 13px;
                    color: #606266;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .filter-tab:hover {
                    border-color: #409EFF;
                    color: #409EFF;
                }

                .filter-tab.active {
                    background: #409EFF;
                    border-color: #409EFF;
                    color: white;
                }

                .search-box {
                    width: 240px;
                }

                .search-box input {
                    width: 100%;
                    padding: 10px 16px;
                    border: 1px solid #DCDFE6;
                    border-radius: 20px;
                    font-size: 13px;
                    transition: all 0.3s;
                }

                .search-box input:focus {
                    outline: none;
                    border-color: #409EFF;
                    box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
                }

                /* ========================================
                   评估记录列表
                   ======================================== */
                .assessment-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .assessment-item {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    border: 1px solid #EBEEF5;
                    transition: all 0.3s;
                    cursor: pointer;
                }

                .assessment-item:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    border-color: #409EFF;
                }

                .assessment-item.abnormal {
                    border-left: 4px solid #E6A23C;
                    background: linear-gradient(90deg, #FDF6EC 0%, #FFFFFF 20%);
                }

                .assessment-item.danger {
                    border-left: 4px solid #F56C6C;
                    background: linear-gradient(90deg, #FEF0F0 0%, #FFFFFF 20%);
                }

                .patient-avatar {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #FFB6D9 0%, #A8D8EA 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 18px;
                    font-weight: 600;
                    color: white;
                    flex-shrink: 0;
                    overflow: hidden;
                }

                .patient-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .assessment-info {
                    flex: 1;
                    min-width: 0;
                }

                .assessment-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 8px;
                }

                .patient-name {
                    font-size: 15px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .assessment-type-tag {
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: 500;
                }

                .assessment-type-tag.depression {
                    background: #E8F4FD;
                    color: #409EFF;
                }

                .assessment-type-tag.anxiety {
                    background: #FDF6EC;
                    color: #E6A23C;
                }

                .assessment-type-tag.pain {
                    background: #FEF0F0;
                    color: #F56C6C;
                }

                .assessment-meta {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    font-size: 13px;
                    color: #909399;
                }

                .assessment-score {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .score-value {
                    font-weight: 600;
                    color: #2C3E50;
                }

                .score-value.abnormal {
                    color: #E6A23C;
                }

                .score-value.danger {
                    color: #F56C6C;
                }

                .assessment-level {
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    background: #F5F7FA;
                    color: #606266;
                }

                .assessment-level.mild {
                    background: #FDF6EC;
                    color: #E6A23C;
                }

                .assessment-level.moderate {
                    background: #FEF0F0;
                    color: #F56C6C;
                }

                .assessment-level.severe {
                    background: #F56C6C;
                    color: white;
                }

                .assessment-time {
                    font-size: 12px;
                    color: #C0C4CC;
                    white-space: nowrap;
                }

                .assessment-actions {
                    display: flex;
                    gap: 8px;
                }

                .action-btn {
                    padding: 8px 16px;
                    border-radius: 6px;
                    font-size: 13px;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .action-btn.primary {
                    background: #409EFF;
                    color: white;
                    border: none;
                }

                .action-btn.primary:hover {
                    background: #66B1FF;
                }

                /* ========================================
                   加载状态
                   ======================================== */
                .loading-state {
                    text-align: center;
                    padding: 60px 20px;
                }

                .loading-spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid #EBEEF5;
                    border-top-color: #409EFF;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 16px;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                .loading-state p {
                    font-size: 14px;
                    color: #909399;
                }

                /* ========================================
                   空状态
                   ======================================== */
                .empty-state {
                    text-align: center;
                    padding: 80px 20px;
                }

                .empty-icon {
                    font-size: 64px;
                    display: block;
                    margin-bottom: 16px;
                }

                .empty-state p {
                    font-size: 16px;
                    color: #909399;
                }

                /* ========================================
                   AI解读按钮样式
                   ======================================== */
                .action-btn.ai-btn {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                }

                .action-btn.ai-btn:hover {
                    background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
                }

                .action-btn.ai-btn.analyzed {
                    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
                }

                .ai-analyzed-tag {
                    font-size: 11px;
                    padding: 2px 6px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-radius: 4px;
                    margin-left: 8px;
                }

                /* ========================================
                   AI解读弹窗样式
                   ======================================== */
                .ai-analysis-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    animation: fadeIn 0.3s ease;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .ai-analysis-content {
                    background: white;
                    border-radius: 16px;
                    width: 90%;
                    max-width: 700px;
                    max-height: 85vh;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                    animation: slideUp 0.3s ease;
                }

                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }

                .ai-analysis-header {
                    padding: 20px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .ai-analysis-header h3 {
                    margin: 0;
                    font-size: 18px;
                    font-weight: 600;
                }

                .ai-analysis-header .close-btn {
                    background: rgba(255, 255, 255, 0.15);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    color: white;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    font-size: 24px;
                    line-height: 1;
                    cursor: pointer;
                    transition: all 0.25s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0;
                    backdrop-filter: blur(4px);
                }

                .ai-analysis-header .close-btn:hover {
                    background: rgba(255, 255, 255, 0.95);
                    border-color: transparent;
                    color: #667eea;
                    transform: rotate(90deg) scale(1.1);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                }

                .ai-analysis-header .close-btn:active {
                    transform: rotate(90deg) scale(0.95);
                }

                /* ========================================
                   导出PDF按钮样式
                   ======================================== */
                .ai-analysis-header .header-actions {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .ai-analysis-header .export-pdf-btn {
                    background: rgba(255, 255, 255, 0.2);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.25s ease;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    backdrop-filter: blur(4px);
                    font-weight: 500;
                }

                .ai-analysis-header .export-pdf-btn:hover {
                    background: rgba(255, 255, 255, 0.95);
                    border-color: transparent;
                    color: #667eea;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    transform: scale(1.05);
                }

                .ai-analysis-header .export-pdf-btn:active {
                    transform: scale(0.95);
                }

                .ai-analysis-header .export-pdf-btn.loading {
                    opacity: 0.7;
                    cursor: not-allowed;
                    pointer-events: none;
                }

                .ai-analysis-header .export-pdf-btn .export-icon {
                    font-size: 16px;
                }

                .ai-analysis-header .export-pdf-btn .export-text {
                    white-space: nowrap;
                }

                /* ========================================
                   PDF导出专用样式（打印时应用）
                   ======================================== */
                .pdf-export-mode .ai-analysis-header .header-actions {
                    display: none;
                }

                .pdf-export-mode .ai-analysis-header {
                    padding: 24px;
                    justify-content: center;
                }

                .pdf-export-mode .ai-analysis-header h3 {
                    font-size: 22px;
                }

                .pdf-export-mode .ai-analysis-body {
                    padding: 32px;
                }

                .ai-analysis-body {
                    padding: 24px;
                    overflow-y: auto;
                    flex: 1;
                }

                .ai-analysis-body .loading-state {
                    text-align: center;
                    padding: 60px 20px;
                }

                .ai-analysis-body .loading-spinner {
                    width: 50px;
                    height: 50px;
                    border: 4px solid #EBEEF5;
                    border-top-color: #667eea;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 16px;
                }

                .ai-analysis-body .error-state {
                    text-align: center;
                    padding: 60px 20px;
                }

                .ai-analysis-body .error-icon {
                    font-size: 48px;
                    display: block;
                    margin-bottom: 12px;
                }

                /* ========================================
                   AI分析结果卡片样式
                   ======================================== */
                .analysis-result {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }

                .result-card {
                    background: #F8F9FA;
                    border-radius: 12px;
                    overflow: hidden;
                }

                .result-card .card-header {
                    padding: 12px 16px;
                    background: white;
                    border-bottom: 1px solid #EBEEF5;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .result-card .card-icon {
                    font-size: 18px;
                }

                .result-card .card-title {
                    font-size: 14px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .result-card .card-body {
                    padding: 16px;
                }

                .info-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 8px 0;
                    border-bottom: 1px dashed #EBEEF5;
                }

                .info-row:last-child {
                    border-bottom: none;
                }

                .info-label {
                    color: #909399;
                    font-size: 13px;
                }

                .info-value {
                    font-weight: 600;
                    color: #2C3E50;
                    font-size: 13px;
                }

                .info-value.score-mild { color: #E6A23C; }
                .info-value.score-moderate { color: #F56C6C; }
                .info-value.score-severe { color: #F56C6C; }

                .info-value.risk-low { color: #67C23A; }
                .info-value.risk-medium { color: #E6A23C; }
                .info-value.risk-high { color: #F56C6C; }

                .summary-text {
                    font-size: 14px;
                    line-height: 1.8;
                    color: #2C3E50;
                    margin: 0;
                }

                .findings-list, .suggestions-list {
                    margin: 0;
                    padding-left: 20px;
                }

                .findings-list li, .suggestions-list li {
                    font-size: 13px;
                    color: #606266;
                    line-height: 1.8;
                    margin-bottom: 8px;
                }

                .trend-summary {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 16px;
                }

                .trend-label {
                    font-size: 13px;
                    color: #909399;
                }

                .trend-value {
                    font-size: 14px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .trend-stats {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 12px;
                    margin-bottom: 12px;
                }

                .trend-stats .stat-item {
                    text-align: center;
                    background: white;
                    padding: 12px;
                    border-radius: 8px;
                }

                .trend-stats .stat-label {
                    display: block;
                    font-size: 12px;
                    color: #909399;
                    margin-bottom: 4px;
                }

                .trend-stats .stat-value {
                    display: block;
                    font-size: 16px;
                    font-weight: 600;
                    color: #2C3E50;
                }

                .trend-detail {
                    font-size: 13px;
                    color: #606266;
                    padding: 12px;
                    background: white;
                    border-radius: 8px;
                    border-left: 3px solid #409EFF;
                }

                .analysis-time {
                    text-align: center;
                    font-size: 12px;
                    color: #C0C4CC;
                    margin-top: 12px;
                }

                /* ========================================
                   底部版权
                   ======================================== */
                .doctor-footer {
                    padding: 20px 32px;
                    text-align: center;
                    color: #909399;
                    font-size: 13px;
                    border-top: none;
                    background: transparent;
                }

                /* ========================================
                   响应式设计
                   ======================================== */
                @media (max-width: 992px) {
                    .stats-cards {
                        grid-template-columns: 1fr;
                    }

                    .type-stats {
                        flex-wrap: wrap;
                    }

                    .type-stat-item {
                        flex: 1 1 calc(50% - 8px);
                        min-width: 140px;
                    }
                }

                @media (max-width: 768px) {
                    .assessment-main {
                        padding: 16px;
                    }

                    .filter-toolbar {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .filter-tabs {
                        flex-wrap: wrap;
                    }

                    .search-box {
                        width: 100%;
                    }

                    .assessment-item {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .assessment-meta {
                        flex-wrap: wrap;
                    }

                    .assessment-actions {
                        width: 100%;
                        margin-top: 12px;
                    }

                    .action-btn {
                        flex: 1;
                        text-align: center;
                    }
                }
            </style>
        `;
    }

    // 加载数据
    async loadData() {
        try {
            // 并行加载统计数据和评估记录
            const [statsResponse, assessmentsResponse] = await Promise.all([
                this.fetchStats(),
                this.fetchAssessments()
            ]);

            this.stats = statsResponse || {};
            this.assessments = assessmentsResponse?.data || [];

            this.updateStatsUI();
            this.renderAssessmentList();
        } catch (error) {
            console.error('加载数据失败:', error);
            this.showError('加载数据失败，请稍后重试');
        }
    }

    // 获取统计数据
    async fetchStats() {
        const response = await fetch('/api/v1/doctor/assessments/stats', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('child_care_token')}`
            }
        });

        if (!response.ok) {
            throw new Error('获取统计数据失败');
        }

        return response.json();
    }

    // 获取评估记录
    async fetchAssessments(type = null) {
        let url = '/api/v1/doctor/assessments';
        if (type && type !== 'all') {
            url += `?type=${type}`;
        }

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('child_care_token')}`
            }
        });

        if (!response.ok) {
            throw new Error('获取评估记录失败');
        }

        return response.json();
    }

    // 更新统计UI
    updateStatsUI() {
        const stats = this.stats || {};

        document.getElementById('totalCount').textContent = stats.total_count || 0;
        document.getElementById('todayCount').textContent = stats.today_count || 0;
        document.getElementById('abnormalCount').textContent = stats.abnormal_count || 0;
        document.getElementById('depressionCount').textContent = stats.depression_count || 0;
        document.getElementById('anxietyCount').textContent = stats.anxiety_count || 0;
        document.getElementById('painCount').textContent = stats.pain_count || 0;
    }

    // 渲染评估记录列表
    renderAssessmentList() {
        const listContainer = document.getElementById('assessmentList');
        const emptyState = document.getElementById('emptyState');

        if (!listContainer) return;

        // 应用筛选
        let filteredList = this.assessments;

        // 按类型筛选
        if (this.currentFilter !== 'all') {
            filteredList = filteredList.filter(a => a.assessment_type === this.currentFilter);
        }

        // 按关键词搜索
        if (this.searchKeyword) {
            const keyword = this.searchKeyword.toLowerCase();
            filteredList = filteredList.filter(a => {
                const patientName = a.patient?.nickname || a.patient?.username || '';
                return patientName.toLowerCase().includes(keyword);
            });
        }

        if (filteredList.length === 0) {
            listContainer.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        listContainer.style.display = 'flex';
        emptyState.style.display = 'none';

        listContainer.innerHTML = filteredList.map(assessment => this.renderAssessmentItem(assessment)).join('');
    }

    // 渲染单个评估记录
    renderAssessmentItem(assessment) {
        const patient = assessment.patient || {};
        const initial = (patient.nickname || patient.username || '?').charAt(0).toUpperCase();
        const avatarHTML = patient.avatar_url
            ? `<img src="${patient.avatar_url}?t=${Date.now()}" alt="头像">`
            : initial;

        const typeInfo = this.getTypeInfo(assessment.assessment_type);
        const scoreLevel = this.getScoreLevel(assessment.assessment_type, assessment.score);
        const isAbnormal = this.isAbnormalScore(assessment.assessment_type, assessment.score);
        const isDanger = this.isDangerScore(assessment.assessment_type, assessment.score);

        const itemClass = isDanger ? 'danger' : (isAbnormal ? 'abnormal' : '');
        const scoreClass = isDanger ? 'danger' : (isAbnormal ? 'abnormal' : '');

        // 判断是否已有AI分析
        const hasAIAnalysis = assessment.ai_analysis && assessment.ai_analysis.length > 0;

        return `
            <div class="assessment-item ${itemClass}" data-id="${assessment.id}">
                <div class="patient-avatar">${avatarHTML}</div>
                <div class="assessment-info">
                    <div class="assessment-header">
                        <span class="patient-name">${patient.nickname || patient.username || '未知患者'}</span>
                        <span class="assessment-type-tag ${assessment.assessment_type}">${typeInfo.name}</span>
                        ${hasAIAnalysis ? '<span class="ai-analyzed-tag">🤖 已解读</span>' : ''}
                    </div>
                    <div class="assessment-meta">
                        <span class="assessment-score">
                            得分：<span class="score-value ${scoreClass}">${assessment.score}</span>分
                        </span>
                        <span class="assessment-level ${scoreLevel.class}">${assessment.level || scoreLevel.label}</span>
                        <span class="assessment-time">${this.formatDateTime(assessment.created_at)}</span>
                    </div>
                </div>
                <div class="assessment-actions">
                    <button class="action-btn ai-btn ${hasAIAnalysis ? 'analyzed' : ''}" data-id="${assessment.id}" data-patient-id="${patient.id}" data-type="${assessment.assessment_type}">
                        ${hasAIAnalysis ? '查看解读' : '🤖 AI解读'}
                    </button>
                    <button class="action-btn primary" data-patient-id="${patient.id}">查看患者</button>
                </div>
            </div>
        `;
    }

    // 获取量表类型信息
    getTypeInfo(type) {
        const types = {
            'depression': { name: '抑郁量表', icon: '😢' },
            'anxiety': { name: '焦虑量表', icon: '😰' },
            'pain': { name: '疼痛量表', icon: '🤕' }
        };
        return types[type] || { name: '未知量表', icon: '📊' };
    }

    // 根据分数获取等级
    getScoreLevel(type, score) {
        if (type === 'depression') {
            if (score <= 15) return { label: '正常', class: '' };
            if (score <= 20) return { label: '轻度抑郁', class: 'mild' };
            if (score <= 25) return { label: '中度抑郁', class: 'moderate' };
            return { label: '重度抑郁', class: 'severe' };
        } else if (type === 'anxiety') {
            if (score < 23) return { label: '正常', class: '' };
            if (score <= 29) return { label: '轻度焦虑', class: 'mild' };
            if (score <= 39) return { label: '中度焦虑', class: 'moderate' };
            return { label: '重度焦虑', class: 'severe' };
        } else if (type === 'pain') {
            if (score <= 2) return { label: '正常', class: '' };
            if (score === 4) return { label: '轻度疼痛', class: 'mild' };
            if (score === 6) return { label: '中度疼痛', class: 'moderate' };
            return { label: '严重疼痛', class: 'severe' };
        }
        return { label: '未知', class: '' };
    }

    // 判断是否异常
    isAbnormalScore(type, score) {
        if (type === 'depression') return score > 15;
        if (type === 'anxiety') return score >= 23;
        if (type === 'pain') return score >= 4;
        return false;
    }

    // 判断是否危险（重度）
    isDangerScore(type, score) {
        if (type === 'depression') return score > 25;
        if (type === 'anxiety') return score >= 40;
        if (type === 'pain') return score >= 8;
        return false;
    }

    attachEventListeners() {
        // 筛选标签点击
        const filterTabs = document.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', async (e) => {
                // 更新激活状态
                filterTabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');

                // 更新筛选
                this.currentFilter = e.target.dataset.type;

                // 重新加载数据
                try {
                    const response = await this.fetchAssessments(this.currentFilter);
                    this.assessments = response?.data || [];
                    this.renderAssessmentList();
                } catch (error) {
                    console.error('加载评估记录失败:', error);
                }
            });
        });

        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchKeyword = e.target.value.trim();
                this.renderAssessmentList();
            });
        }

        // 评估记录列表点击事件
        const listContainer = document.getElementById('assessmentList');
        if (listContainer) {
            listContainer.addEventListener('click', async (e) => {
                const btn = e.target.closest('.action-btn');
                if (btn) {
                    // AI解读按钮
                    if (btn.classList.contains('ai-btn')) {
                        const assessmentId = btn.dataset.id;
                        const patientId = btn.dataset.patientId;
                        const assessmentType = btn.dataset.type;
                        await this.showAIAnalysisDialog(assessmentId, patientId, assessmentType);
                    }
                    // 查看患者按钮
                    else if (btn.classList.contains('primary')) {
                        const patientId = btn.dataset.patientId;
                        if (patientId && typeof router !== 'undefined') {
                            router.navigate(`/doctor/patients`);
                        }
                    }
                }
            });
        }
    }

    // ========================================
    // 显示AI解读弹窗
    // ========================================
    async showAIAnalysisDialog(assessmentId, patientId, assessmentType) {
        // 先移除已存在的弹窗（防止重复弹窗）
        const existingModal = document.querySelector('.ai-analysis-modal');
        if (existingModal) {
            existingModal.remove();
        }

        // 创建弹窗容器
        const modal = document.createElement('div');
        modal.className = 'ai-analysis-modal';
        // 使用唯一的ID
        const modalId = `aiModal_${Date.now()}`;
        modal.id = modalId;
        modal.innerHTML = `
            <div class="ai-analysis-content">
                <div class="ai-analysis-header">
                    <h3>🤖 AI智能解读报告</h3>
                    <div class="header-actions">
                        <button class="export-pdf-btn" id="exportPdfBtn">
                            <span class="export-icon">📄</span>
                            <span class="export-text">导出 PDF</span>
                        </button>
                        <button class="close-btn">&times;</button>
                    </div>
                </div>
                <div class="ai-analysis-body" id="aiAnalysisBody">
                    <div class="loading-state">
                        <div class="loading-spinner"></div>
                        <p>AI正在分析中...</p>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // 保存body元素的引用
        const bodyElement = modal.querySelector('.ai-analysis-body');

        // 关闭按钮事件
        modal.querySelector('.close-btn').addEventListener('click', () => {
            modal.remove();
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // 导出PDF按钮事件
        modal.querySelector('#exportPdfBtn').addEventListener('click', async () => {
            await this.exportToPDF(modal, bodyElement);
        });

        try {
            // 先尝试获取已有的分析结果
            let analysisResult = await authService.getAssessmentAnalysis(assessmentId);
            let assessment = analysisResult?.data;

            // 如果没有AI分析结果，则调用AI分析接口
            if (!assessment?.ai_analysis) {
                analysisResult = await authService.analyzeAssessment(assessmentId);
                assessment = analysisResult?.data;
            }

            // 获取趋势数据
            let trendData = null;
            try {
                const trendResponse = await authService.getPatientAssessmentTrend(patientId, assessmentType);
                trendData = trendResponse;
            } catch (err) {
                console.warn('获取趋势数据失败:', err);
            }

            // 渲染分析结果（直接使用保存的引用）
            this.renderAIAnalysisResult(assessment, trendData, bodyElement);

        } catch (error) {
            console.error('AI分析失败:', error);
            if (bodyElement) {
                bodyElement.innerHTML = `
                    <div class="error-state">
                        <span class="error-icon">⚠️</span>
                        <p>AI分析失败: ${error.message || '请稍后重试'}</p>
                    </div>
                `;
            }
        }
    }

    // 渲染AI分析结果
    renderAIAnalysisResult(assessment, trendData, bodyElement = null) {
        // 使用传入的元素引用，或者尝试通过ID获取
        const body = bodyElement || document.getElementById('aiAnalysisBody');
        if (!body) return;

        const typeInfo = this.getTypeInfo(assessment.assessment_type);
        const scoreLevel = this.getScoreLevel(assessment.assessment_type, assessment.score);
        const riskLevel = assessment.risk_level || 'low';
        const riskLevelMap = {
            'low': { label: '低风险', class: 'low', color: '#67C23A' },
            'medium': { label: '中风险', class: 'medium', color: '#E6A23C' },
            'high': { label: '高风险', class: 'high', color: '#F56C6C' }
        };
        const riskInfo = riskLevelMap[riskLevel] || riskLevelMap['low'];

        // 解析关键发现
        let keyFindings = [];
        try {
            if (assessment.key_findings) {
                keyFindings = JSON.parse(assessment.key_findings);
            }
        } catch (e) {
            keyFindings = assessment.key_findings ? [assessment.key_findings] : [];
        }

        // 解析建议
        let suggestions = [];
        try {
            if (assessment.suggestions) {
                suggestions = JSON.parse(assessment.suggestions);
            }
        } catch (e) {
            suggestions = assessment.suggestions ? [assessment.suggestions] : [];
        }

        body.innerHTML = `
            <div class="analysis-result">
                <!-- 基本信息卡片 -->
                <div class="result-card info-card">
                    <div class="card-header">
                        <span class="card-icon">📊</span>
                        <span class="card-title">评估基本信息</span>
                    </div>
                    <div class="card-body">
                        <div class="info-row">
                            <span class="info-label">量表类型：</span>
                            <span class="info-value">${typeInfo.name}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">评估得分：</span>
                            <span class="info-value score-${scoreLevel.class}">${assessment.score}分</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">评估等级：</span>
                            <span class="info-value">${assessment.level || scoreLevel.label}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">风险等级：</span>
                            <span class="info-value risk-${riskInfo.class}">${riskInfo.label}</span>
                        </div>
                    </div>
                </div>

                <!-- AI摘要卡片 -->
                <div class="result-card summary-card">
                    <div class="card-header">
                        <span class="card-icon">🤖</span>
                        <span class="card-title">AI智能摘要</span>
                    </div>
                    <div class="card-body">
                        <p class="summary-text">${assessment.ai_analysis || '暂无AI分析结果'}</p>
                    </div>
                </div>

                <!-- 关键发现卡片 -->
                ${keyFindings.length > 0 ? `
                <div class="result-card findings-card">
                    <div class="card-header">
                        <span class="card-icon">🔍</span>
                        <span class="card-title">关键发现</span>
                    </div>
                    <div class="card-body">
                        <ul class="findings-list">
                            ${keyFindings.map(f => `<li>${f}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                ` : ''}

                <!-- 干预建议卡片 -->
                ${suggestions.length > 0 ? `
                <div class="result-card suggestions-card">
                    <div class="card-header">
                        <span class="card-icon">💡</span>
                        <span class="card-title">干预建议</span>
                    </div>
                    <div class="card-body">
                        <ul class="suggestions-list">
                            ${suggestions.map(s => `<li>${s}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                ` : ''}

                <!-- 趋势分析卡片 -->
                ${trendData && trendData.data && trendData.data.length > 0 ? `
                <div class="result-card trend-card">
                    <div class="card-header">
                        <span class="card-icon">📈</span>
                        <span class="card-title">历史趋势分析</span>
                    </div>
                    <div class="card-body">
                        <div class="trend-summary">
                            <span class="trend-label">变化趋势：</span>
                            <span class="trend-value">${trendData.trend}</span>
                        </div>
                        <div class="trend-stats">
                            <div class="stat-item">
                                <span class="stat-label">平均分</span>
                                <span class="stat-value">${trendData.avg_score?.toFixed(1) || '--'}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">最高分</span>
                                <span class="stat-value">${trendData.max_score || '--'}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">最低分</span>
                                <span class="stat-value">${trendData.min_score || '--'}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">评估次数</span>
                                <span class="stat-value">${trendData.total_records || 0}</span>
                            </div>
                        </div>
                        <div class="trend-detail">${trendData.trend_detail || ''}</div>
                    </div>
                </div>
                ` : ''}

                <!-- 分析时间 -->
                ${assessment.analyzed_at ? `
                <div class="analysis-time">
                    AI分析时间：${this.formatDateTime(assessment.analyzed_at)}
                </div>
                ` : ''}
            </div>
        `;
    }

    // ========================================
    // 导出PDF功能（DOM遍历暴力固化法）
    // ========================================
    async exportToPDF(modal, bodyElement) {
        const exportBtn = modal.querySelector('#exportPdfBtn');
        const exportText = exportBtn.querySelector('.export-text');
        const originalText = exportText.textContent;

        // 显示加载状态
        exportBtn.classList.add('loading');
        exportText.textContent = '正在生成...';

        let tempContainer = null;

        try {
            // 动态加载 html2pdf.js
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default || html2pdfModule;

            // 获取要导出的内容元素
            const contentElement = modal.querySelector('.ai-analysis-content');

            // ========================================
            // 创建临时容器（用于离屏渲染）
            // ========================================
            tempContainer = document.createElement('div');
            tempContainer.id = 'pdf-export-container';
            tempContainer.style.cssText = `
                position: absolute;
                left: -9999px;
                top: -9999px;
                width: 700px;
                background-color: #ffffff;
                z-index: -1;
                overflow: visible;
            `;

            // 深拷贝内容元素
            const clone = contentElement.cloneNode(true);

            // ========================================
            // 第一步：移除header中的按钮，保留标题
            // ========================================
            const header = clone.querySelector('.ai-analysis-header');
            if (header) {
                const headerActions = header.querySelector('.header-actions');
                if (headerActions) {
                    headerActions.remove();
                }
            }

            // ========================================
            // 第二步：DOM深度遍历暴力固化样式
            // ========================================
            this.forceSolidStyles(clone);

            // ========================================
            // 第三步：将克隆节点放入临时容器
            // ========================================
            tempContainer.appendChild(clone);
            document.body.appendChild(tempContainer);

            // ========================================
            // 配置 html2pdf 选项（最高质量）
            // ========================================
            const options = {
                margin: [15, 10, 15, 10],
                filename: `AI智能解读报告_${this.formatDate(new Date())}.pdf`,
                image: {
                    type: 'jpeg',
                    quality: 1.0
                },
                html2canvas: {
                    scale: 3,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    windowWidth: 700,
                    scrollY: 0,
                    scrollX: 0,
                    allowTaint: true,
                    foreignObjectRendering: false
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                },
                pagebreak: {
                    mode: 'css',
                    before: '.html2pdf__page-break--before',
                    after: '.html2pdf__page-break--after',
                    avoid: '.html2pdf__page-break--avoid'
                }
            };

            // 生成PDF
            await html2pdf().set(options).from(clone).save();

        } catch (error) {
            console.error('导出PDF失败:', error);
            alert('导出PDF失败，请稍后重试');
        } finally {
            // 清理临时容器
            if (tempContainer && tempContainer.parentNode) {
                document.body.removeChild(tempContainer);
            }
            // 恢复按钮状态
            exportBtn.classList.remove('loading');
            exportText.textContent = originalText;
        }
    }

    // ========================================
    // DOM遍历暴力固化样式方法（核心！）
    // ========================================
    forceSolidStyles(rootElement) {
        // ========================================
        // 第一步：布局降级预处理（关键！解决分页斩断）
        // html2canvas无法正确计算flex/grid布局的分页位置
        // 必须强制降级为block布局
        // ========================================

        // 1. 强制降级外层容器为block布局
        rootElement.style.setProperty('display', 'block', 'important');

        // 2. 找到所有可能使用flex/grid的容器并强制降级
        const flexGridContainers = rootElement.querySelectorAll('[class*="flex"], [class*="grid"], [style*="flex"], [style*="grid"]');
        flexGridContainers.forEach(container => {
            const className = container.className || '';

            // 跳过需要保持flex的内部布局（如卡片头部、信息行、趋势统计）
            if (className.includes('card-header') ||
                className.includes('info-row') ||
                className.includes('trend-stats') ||
                className.includes('stat-item') ||
                className.includes('trend-summary')) {
                // 这些小范围的flex布局可以保留，不影响分页
                return;
            }

            // 其他容器强制降级为block
            container.style.setProperty('display', 'block', 'important');
            container.style.setProperty('flex-direction', 'column', 'important');
            container.style.setProperty('flex-wrap', 'nowrap', 'important');
            container.style.setProperty('gap', '20px', 'important');  // 补充因flex丢失的间距
        });

        // 3. 特殊处理：分析结果容器强制block
        const analysisResult = rootElement.querySelector('.analysis-result');
        if (analysisResult) {
            analysisResult.style.cssText = `
                display: block;
                overflow: visible;
                height: auto;
                max-height: none;
                padding: 0;
                background-color: #ffffff;
                opacity: 1;
                gap: 20px;
            `;
        }

        // 4. body容器强制block
        const bodyContainer = rootElement.querySelector('.ai-analysis-body');
        if (bodyContainer) {
            bodyContainer.style.cssText = `
                padding: 32px;
                max-height: none;
                height: auto;
                overflow: visible;
                display: block;
                background-color: #ffffff;
                opacity: 1;
            `;
        }

        // ========================================
        // 第二步：遍历所有元素，固化样式
        // ========================================
        const allElements = rootElement.querySelectorAll('*');

        allElements.forEach(el => {
            // 强制透明度为1
            el.style.setProperty('opacity', '1', 'important');
            el.style.setProperty('overflow', 'visible', 'important');
            el.style.setProperty('max-height', 'none', 'important');

            const tagName = el.tagName.toLowerCase();
            const className = el.className || '';

            // ========================================
            // 处理header区域（保持flex居中）
            // ========================================
            if (className.includes('ai-analysis-header')) {
                el.style.cssText = `
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: #ffffff;
                    border-radius: 16px 16px 0 0;
                    opacity: 1;
                    overflow: visible;
                `;
                const h3 = el.querySelector('h3');
                if (h3) {
                    h3.style.setProperty('color', '#ffffff', 'important');
                    h3.style.setProperty('font-weight', '600', 'important');
                }
                return;
            }

            // ========================================
            // 处理卡片（核心！防截断 + 布局降级）
            // ========================================
            if (className.includes('result-card') || className.includes('info-card') ||
                className.includes('summary-card') || className.includes('findings-card') ||
                className.includes('suggestions-card') || className.includes('trend-card')) {

                // 根据卡片类型设置不同背景
                let bgColor = '#ffffff';
                if (className.includes('info-card')) bgColor = '#f3f4f6';
                else if (className.includes('summary-card')) bgColor = '#fef3c7';
                else if (className.includes('findings-card')) bgColor = '#dbeafe';
                else if (className.includes('suggestions-card')) bgColor = '#d1fae5';
                else if (className.includes('trend-card')) bgColor = '#ede9fe';

                // ★关键★ 强制block布局 + 防截断样式
                el.style.cssText = `
                    display: block;
                    overflow: visible;
                    height: auto;
                    max-height: none;
                    margin-bottom: 20px;
                    background-color: ${bgColor};
                    border: 2px solid #d1d5db;
                    border-radius: 12px;
                    padding: 20px;
                    opacity: 1;
                    box-shadow: none;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            // ========================================
            // 处理卡片头部（保持flex，但添加防截断）
            // ========================================
            if (className.includes('card-header')) {
                el.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 16px;
                    padding-bottom: 12px;
                    border-bottom: 1px solid #e5e7eb;
                    opacity: 1;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                const cardTitle = el.querySelector('.card-title');
                if (cardTitle) {
                    cardTitle.style.setProperty('color', '#000000', 'important');
                    cardTitle.style.setProperty('font-weight', '700', 'important');
                    cardTitle.style.setProperty('font-size', '16px', 'important');
                }
                const cardIcon = el.querySelector('.card-icon');
                if (cardIcon) {
                    cardIcon.style.setProperty('color', '#374151', 'important');
                    cardIcon.style.setProperty('font-size', '20px', 'important');
                }
                return;
            }

            // ========================================
            // 处理卡片内容体（强制block）
            // ========================================
            if (className.includes('card-body')) {
                el.style.cssText = `
                    display: block;
                    overflow: visible;
                    height: auto;
                    opacity: 1;
                    background-color: transparent;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            // ========================================
            // 处理信息行（保持flex居中 + 防截断）
            // ========================================
            if (className.includes('info-row')) {
                el.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 8px 0;
                    border-bottom: 1px solid #f3f4f6;
                    opacity: 1;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                const label = el.querySelector('.info-label');
                if (label) {
                    label.style.setProperty('color', '#1f2937', 'important');
                    label.style.setProperty('font-weight', '600', 'important');
                    label.style.setProperty('font-size', '14px', 'important');
                }
                const value = el.querySelector('.info-value');
                if (value) {
                    value.style.setProperty('color', '#000000', 'important');
                    value.style.setProperty('font-weight', '600', 'important');
                    value.style.setProperty('font-size', '14px', 'important');
                }
                return;
            }

            // ========================================
            // 处理分数/风险等级
            // ========================================
            if (className.includes('score-') || className.includes('risk-')) {
                let color = '#000000';
                let bgColor = '#ffffff';
                if (className.includes('low')) {
                    color = '#16a34a';
                    bgColor = '#dcfce7';
                } else if (className.includes('medium')) {
                    color = '#ca8a04';
                    bgColor = '#fef9c3';
                } else if (className.includes('high')) {
                    color = '#dc2626';
                    bgColor = '#fee2e2';
                }
                el.style.setProperty('color', color, 'important');
                el.style.setProperty('background-color', bgColor, 'important');
                el.style.setProperty('font-weight', '700', 'important');
                el.style.setProperty('padding', '4px 12px', 'important');
                el.style.setProperty('border-radius', '6px', 'important');
                el.style.setProperty('opacity', '1', 'important');
                el.style.setProperty('display', 'inline-block', 'important');
                return;
            }

            // ========================================
            // 处理列表项（防截断）
            // ========================================
            if (tagName === 'li') {
                el.style.cssText = `
                    display: block;
                    color: #1f2937;
                    font-weight: 500;
                    font-size: 14px;
                    line-height: 1.6;
                    margin-bottom: 10px;
                    padding-left: 20px;
                    opacity: 1;
                    overflow: visible;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            // ========================================
            // 处理摘要文本
            // ========================================
            if (className.includes('summary-text')) {
                el.style.cssText = `
                    display: block;
                    color: #1f2937;
                    font-weight: 500;
                    font-size: 14px;
                    line-height: 1.8;
                    opacity: 1;
                    background-color: transparent;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            // ========================================
            // 处理趋势统计块（保持flex + 防截断）
            // ========================================
            if (className.includes('trend-stats')) {
                el.style.cssText = `
                    display: flex;
                    flex-wrap: wrap;
                    gap: 16px;
                    margin-top: 16px;
                    opacity: 1;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            if (className.includes('stat-item')) {
                el.style.cssText = `
                    display: block;
                    flex: 1;
                    min-width: 120px;
                    text-align: center;
                    padding: 12px;
                    background-color: #f9fafb;
                    border-radius: 8px;
                    opacity: 1;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                const label = el.querySelector('.stat-label');
                if (label) {
                    label.style.setProperty('color', '#374151', 'important');
                    label.style.setProperty('font-weight', '500', 'important');
                    label.style.setProperty('font-size', '12px', 'important');
                }
                const value = el.querySelector('.stat-value');
                if (value) {
                    value.style.setProperty('color', '#000000', 'important');
                    value.style.setProperty('font-weight', '700', 'important');
                    value.style.setProperty('font-size', '18px', 'important');
                }
                return;
            }

            if (className.includes('trend-summary')) {
                el.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 12px;
                    opacity: 1;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                const label = el.querySelector('.trend-label');
                if (label) {
                    label.style.setProperty('color', '#1f2937', 'important');
                    label.style.setProperty('font-weight', '600', 'important');
                }
                const value = el.querySelector('.trend-value');
                if (value) {
                    value.style.setProperty('color', '#000000', 'important');
                    value.style.setProperty('font-weight', '700', 'important');
                }
                return;
            }

            // ========================================
            // 处理分析时间
            // ========================================
            if (className.includes('analysis-time')) {
                el.style.cssText = `
                    display: block;
                    text-align: center;
                    color: #6b7280;
                    font-size: 12px;
                    margin-top: 20px;
                    padding-top: 16px;
                    border-top: 1px solid #e5e7eb;
                    opacity: 1;
                    page-break-inside: avoid;
                    break-inside: avoid;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            // ========================================
            // 处理列表容器（ul/ol强制block）
            // ========================================
            if (tagName === 'ul' || tagName === 'ol') {
                el.style.cssText = `
                    display: block;
                    list-style-type: disc;
                    padding-left: 0;
                    margin: 0;
                    opacity: 1;
                    overflow: visible;
                `;
                el.classList.add('html2pdf__page-break--avoid');
                return;
            }

            // ========================================
            // 通用文本元素暴力固化
            // ========================================
            if (tagName === 'p' || tagName === 'span' || tagName === 'div') {
                if (!el.style.color || el.style.color === '') {
                    el.style.setProperty('color', '#1f2937', 'important');
                }
                el.style.setProperty('font-weight', '500', 'important');
                el.style.setProperty('display', 'block', 'important');
                el.style.setProperty('opacity', '1', 'important');
            }

            if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3' || tagName === 'h4') {
                el.style.setProperty('color', '#000000', 'important');
                el.style.setProperty('font-weight', '700', 'important');
                el.style.setProperty('display', 'block', 'important');
                el.style.setProperty('opacity', '1', 'important');
                el.style.setProperty('page-break-inside', 'avoid', 'important');
                el.style.setProperty('break-inside', 'avoid', 'important');
            }
        });

        // ========================================
        // 最后：强制根容器背景纯白 + block布局
        // ========================================
        rootElement.style.cssText = `
            width: 700px;
            max-height: none;
            height: auto;
            overflow: visible;
            display: block;
            background-color: #ffffff;
            border-radius: 16px;
            box-shadow: none;
            opacity: 1;
        `;
    }

    // 格式化日期（用于文件名）
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}${month}${day}`;
    }

    // 格式化日期时间
    formatDateTime(dateString) {
        if (!dateString) return '--';
        const date = new Date(dateString);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    // 显示错误
    showError(message) {
        const listContainer = document.getElementById('assessmentList');
        if (listContainer) {
            listContainer.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">⚠️</span>
                    <p>${message}</p>
                </div>
            `;
        }
    }

    destroy() {
        // 清理
    }
}

// 导出
window.AssessmentRecordsPage = AssessmentRecordsPage;
export { AssessmentRecordsPage };
