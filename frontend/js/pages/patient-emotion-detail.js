/**
 * 医生端 - 患者情绪详情页面
 * 点击患者卡片后跳转到此页面，显示完整的情绪趋势图
 */

class PatientEmotionDetailPage {
    constructor(container, params = {}) {
        this.container = container;
        this.params = params;
        this.patientId = params.id;
        this.patientData = null;
        this.emotions = [];
        this.chartViewMode = 'week';
    }

    async render() {
        if (!window.authService || !authService.isAuthenticated()) {
            router?.navigate('/login');
            return;
        }

        const user = authService.getCurrentUser();
        if (user?.role !== 'doctor' && user?.role !== 'admin') {
            alert('此页面仅限医生访问');
            router?.navigate('/');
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
            <div class="patient-detail-page">
                <!-- 页面头部 -->
                <header class="detail-header">
                    <button class="back-btn" id="backBtn">← 返回</button>
                    <h1 id="pageTitle">患者情绪详情</h1>
                    <button class="export-pdf-btn" id="exportPdfBtn">
                        <span class="export-icon">📄</span>
                        <span class="export-text">导出 PDF</span>
                    </button>
                </header>

                <main class="detail-main">
                    <!-- 患者信息卡片 -->
                    <div class="patient-info-card" id="patientInfoCard">
                        <div class="loading">加载中...</div>
                    </div>

                    <!-- 情绪趋势图 -->
                    <div class="chart-section">
                        <div class="chart-header">
                            <h2>📈 情绪趋势</h2>
                            <div class="chart-toggle-buttons">
                                <button class="chart-toggle-btn active" data-mode="today">当天</button>
                                <button class="chart-toggle-btn" data-mode="week">本周</button>
                            </div>
                        </div>
                        <div class="chart-container">
                            <canvas id="emotionChart" style="width: 100%; height: 400px;"></canvas>
                        </div>
                    </div>

                    <!-- 情绪记录列表 -->
                    <div class="records-section">
                        <h2>📋 情绪记录</h2>
                        <div class="records-list" id="recordsList">
                            <div class="loading">加载中...</div>
                        </div>
                    </div>
                </main>

                <footer class="detail-footer">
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
                * { box-sizing: border-box; }
                html, body { overflow-x: hidden; max-width: 100vw; }
                .patient-detail-page {
                    min-height: 100vh; background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%);
                    display: flex; flex-direction: column;
                    overflow-x: hidden; max-width: 100vw;
                }

                /* 页面头部 */
                .detail-header {
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 16px 24px; background: white; border-bottom: 1px solid #EBEEF5;
                    flex-wrap: wrap; gap: 8px;
                }
                .detail-header h1 { font-size: 18px; font-weight: 600; color: #2C3E50; margin: 0; flex: 1; text-align: center; min-width: 0; }
                .back-btn {
                    padding: 8px 16px; background: #F5F7FA; border: 1px solid #DCDFE6;
                    border-radius: 8px; cursor: pointer; font-size: 14px; color: #606266;
                    transition: all 0.3s; white-space: nowrap;
                }
                .back-btn:hover { background: #E9E9EB; }

                /* 导出按钮 */
                .export-pdf-btn {
                    background: linear-gradient(135deg, #FF69B4, #FFB6C1);
                    border: none;
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    transition: all 0.3s;
                    white-space: nowrap;
                }
                .export-pdf-btn:hover {
                    background: linear-gradient(135deg, #FF1493, #FF69B4);
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(255, 105, 180, 0.3);
                }
                .export-pdf-btn.loading {
                    opacity: 0.7;
                    cursor: not-allowed;
                    pointer-events: none;
                }

                /* 主内容 */
                .detail-main { flex: 1; padding: 20px; max-width: 1000px; margin: 0 auto; width: 100%; overflow-x: hidden; }

                /* 患者信息卡片 */
                .patient-info-card {
                    background: white; border-radius: 12px; padding: 20px;
                    margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
                }
                .patient-card-content { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
                .patient-avatar-large {
                    width: 64px; height: 64px; border-radius: 50%;
                    background: linear-gradient(135deg, #FFB6D9, #A8D8EA); display: flex;
                    align-items: center; justify-content: center; font-size: 28px; font-weight: 600;
                    color: white; overflow: hidden; flex-shrink: 0;
                }
                .patient-avatar-large img { width: 100%; height: 100%; object-fit: cover; }
                .patient-details { flex: 1; min-width: 0; }
                .patient-name-large { font-size: 20px; font-weight: 600; color: #2C3E50; word-break: break-word; }
                .patient-stats-row { display: flex; gap: 24px; margin-top: 8px; flex-wrap: wrap; }
                .stat-badge { font-size: 14px; color: #606266; }
                .stat-badge strong { color: #FF69B4; font-size: 18px; }

                /* 图表区域 */
                .chart-section {
                    background: white; border-radius: 12px; padding: 20px;
                    margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
                    overflow: hidden;
                }
                .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px; }
                .chart-header h2 { font-size: 16px; color: #2C3E50; margin: 0; }
                .chart-toggle-buttons { display: flex; gap: 8px; flex-shrink: 0; }
                .chart-toggle-btn {
                    padding: 6px 16px; border: 1px solid #ddd; background: white;
                    border-radius: 20px; cursor: pointer; font-size: 13px; color: #606266;
                    white-space: nowrap;
                }
                .chart-toggle-btn.active { background: #FF69B4; color: white; border-color: #FF69B4; }
                .chart-container {
                    background: #fafafa; border-radius: 8px; padding: 16px;
                    overflow-x: auto; -webkit-overflow-scrolling: touch;
                }
                .chart-container canvas { display: block; max-width: 100%; }

                /* 记录列表 */
                .records-section {
                    background: white; border-radius: 12px; padding: 20px;
                    margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
                }
                .records-section h2 { font-size: 16px; color: #2C3E50; margin: 0 0 16px 0; }
                .records-list { display: flex; flex-direction: column; gap: 12px; }
                .record-item {
                    display: flex; align-items: center; gap: 12px; padding: 12px;
                    background: #fafafa; border-radius: 8px; border-left: 3px solid #FF69B4;
                }
                .record-emoji { font-size: 28px; }
                .record-info { flex: 1; }
                .record-emotion { font-weight: 600; color: #2C3E50; }
                .record-date { font-size: 12px; color: #909399; }
                .record-note { font-size: 13px; color: #606266; margin-top: 4px; }

                .loading { text-align: center; padding: 40px; color: #909399; }
                .detail-footer { text-align: center; padding: 20px; color: #909399; font-size: 12px; background: transparent; }
                .detail-footer .copyright { margin-bottom: 8px; }
                .detail-footer .icp-info { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; }
                .detail-footer .icp-info a { color: #909399; text-decoration: none; font-size: 12px; }
                .detail-footer .icp-info a:hover { color: #FF69B4; }
                .detail-footer .police-record { display: flex; align-items: center; gap: 4px; }
                .detail-footer .police-icon { width: 14px; height: 14px; }

                @media (max-width: 768px) {
                    html, body { overflow-x: hidden; }
                    .patient-detail-page { padding: 0; }
                    .detail-header { padding: 12px 16px; }
                    .detail-header h1 { font-size: 16px; }
                    .back-btn { padding: 6px 12px; font-size: 13px; }
                    .detail-main { padding: 12px; overflow-x: hidden; }
                    .patient-info-card { padding: 16px; }
                    .patient-avatar-large { width: 48px; height: 48px; font-size: 20px; }
                    .patient-name-large { font-size: 18px; }
                    .patient-stats-row { flex-wrap: wrap; gap: 12px; }
                    .stat-badge { font-size: 13px; }
                    .stat-badge strong { font-size: 16px; }
                    .chart-section { padding: 16px; }
                    .chart-header { flex-direction: column; align-items: stretch; gap: 12px; }
                    .chart-header h2 { font-size: 15px; }
                    .chart-toggle-buttons { justify-content: center; }
                    .chart-toggle-btn { padding: 8px 20px; font-size: 14px; }
                    .chart-container { padding: 12px; }
                    .record-item { padding: 10px; gap: 10px; }
                    .record-emoji { font-size: 24px; }
                }

                @media (max-width: 480px) {
                    .detail-header { padding: 10px 12px; }
                    .detail-header h1 { font-size: 14px; }
                    .back-btn { padding: 6px 10px; font-size: 12px; }
                    .detail-main { padding: 10px; }
                    .patient-info-card { padding: 12px; }
                    .patient-avatar-large { width: 40px; height: 40px; font-size: 16px; }
                    .patient-name-large { font-size: 16px; }
                    .patient-stats-row { gap: 8px; }
                    .stat-badge { font-size: 12px; }
                    .stat-badge strong { font-size: 14px; }
                    .chart-section { padding: 12px; }
                    .chart-header h2 { font-size: 14px; }
                    .chart-toggle-btn { padding: 6px 14px; font-size: 13px; }
                    .chart-container { padding: 10px; }
                }
            </style>
        `;
    }

    async loadData() {
        try {
            // 获取患者信息
            const patientResponse = await fetch(`/api/v1/doctor/patients/${this.patientId}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('child_care_token')}` }
            });

            if (!patientResponse.ok) throw new Error('获取患者信息失败');
            const patientData = await patientResponse.json();
            this.patientData = patientData.data;

            // 获取患者情绪记录
            const emotionsResponse = await fetch(`/api/v1/doctor/patients/${this.patientId}/emotions`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('child_care_token')}` }
            });

            if (!emotionsResponse.ok) throw new Error('获取情绪记录失败');
            const emotionsData = await emotionsResponse.json();
            this.emotions = emotionsData.data || [];

            this.renderPatientInfo();
            this.renderChart();
            this.renderRecordsList();
        } catch (e) {
            console.error('加载失败:', e);
            document.getElementById('patientInfoCard').innerHTML = '<div class="loading">加载失败</div>';
        }
    }

    renderPatientInfo() {
        const card = document.getElementById('patientInfoCard');
        const p = this.patientData;
        if (!p) return;

        const avatar = p.avatar_url
            ? `<img src="${p.avatar_url}?t=${Date.now()}">`
            : (p.nickname || p.username || '?').charAt(0).toUpperCase();

        // 计算统计数据
        const totalRecords = this.emotions.length;
        const avgScore = this.calculateAvgScore();

        card.innerHTML = `
            <div class="patient-card-content">
                <div class="patient-avatar-large">${avatar}</div>
                <div class="patient-details">
                    <div class="patient-name-large">${p.nickname || p.username || '未知患者'}</div>
                    <div class="patient-stats-row">
                        <span class="stat-badge">📝 总记录: <strong>${totalRecords}</strong></span>
                        <span class="stat-badge">📊 平均分: <strong>${avgScore}</strong></span>
                        <span class="stat-badge">📅 注册: ${new Date(p.created_at).toLocaleDateString('zh-CN')}</span>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('pageTitle').textContent = `${p.nickname || p.username || '患者'} - 情绪详情`;
    }

    calculateAvgScore() {
        if (this.emotions.length === 0) return '--';

        const emotionValues = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        const total = this.emotions.reduce((sum, e) => {
            return sum + (emotionValues[e.emotion] || 3);
        }, 0);

        return (total / this.emotions.length).toFixed(1);
    }

    renderChart() {
        const canvas = document.getElementById('emotionChart');
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = 400 * dpr;

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = 400;

        // 情绪到数值的映射（与患儿端完全一致）
        const emotionValues = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        // 根据模式过滤数据
        let records = [];
        if (this.chartViewMode === 'today') {
            const today = new Date().toLocaleDateString('zh-CN');
            records = this.emotions.filter(e => {
                const date = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
                return date === today;
            });
        } else {
            const now = new Date();
            const weekStart = new Date(now);
            const currentDay = now.getDay();
            const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
            weekStart.setDate(now.getDate() + mondayOffset);
            weekStart.setHours(0, 0, 0, 0);

            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            weekEnd.setHours(23, 59, 59, 999);

            records = this.emotions.filter(e => {
                const date = new Date(e.created_at);
                return date >= weekStart && date <= weekEnd;
            });
        }

        // 画布设置（与患儿端完全一致）
        const padding = { top: 50, right: 50, bottom: 80, left: 80 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        // 清空画布
        ctx.clearRect(0, 0, width, height);

        // 绘制背景
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        // 绘制标题
        ctx.fillStyle = '#5D4E6D';
        ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        const titleText = this.chartViewMode === 'today' ? '今日情绪变化' : '本周情绪变化';
        ctx.fillText(titleText, width / 2, 30);

        // 如果没有记录
        if (records.length === 0) {
            ctx.fillStyle = '#999';
            ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
            ctx.fillText(this.chartViewMode === 'today' ? '今天还没有情绪记录' : '本周还没有情绪记录', width / 2, height / 2);
            return;
        }

        // 准备数据
        const dataPoints = records.map(r => ({
            date: r.date || new Date(r.created_at).toLocaleDateString('zh-CN'),
            time: new Date(r.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
            value: emotionValues[r.emotion] || 3,
            emotion: r.emotion,
            emoji: emotionEmoji[r.emotion] || '😐'
        })).sort((a, b) => {
            const dateA = new Date(a.date + ' ' + a.time);
            const dateB = new Date(b.date + ' ' + b.time);
            return dateA - dateB;
        });

        // 绘制网格线和Y轴标签
        ctx.strokeStyle = '#E0E0E0';
        ctx.lineWidth = 1;
        ctx.fillStyle = '#666';
        ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        const yLabels = ['难过', '生气', '害怕', '平静', '兴奋', '开心'];
        const yValues = [1, 1.5, 2, 3, 4.5, 5];

        yValues.forEach((value, index) => {
            const y = padding.top + chartHeight - ((value - 1) / 4) * chartHeight;

            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + chartWidth, y);
            ctx.stroke();

            ctx.fillText(yLabels[index], padding.left - 15, y);
        });

        // 绘制坐标轴
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top);
        ctx.lineTo(padding.left, padding.top + chartHeight);
        ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
        ctx.stroke();

        // 绘制X轴标签
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('时间', width / 2, padding.top + chartHeight + 55);

        // 绘制Y轴标签
        ctx.save();
        ctx.translate(15, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText('情绪', 0, 0);
        ctx.restore();

        // 绘制阴影区域
        ctx.fillStyle = 'rgba(255, 105, 180, 0.1)';
        ctx.beginPath();

        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, padding.top + chartHeight);
                ctx.lineTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
        ctx.closePath();
        ctx.fill();

        // 绘制折线（粉色）
        ctx.strokeStyle = '#FF69B4';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();

        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;

            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // 绘制数据点和emoji
        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;

            // 绘制圆点外圈
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();

            // 绘制圆点
            ctx.fillStyle = '#FF69B4';
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();

            // 绘制emoji
            ctx.font = '24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(point.emoji, x, y - 12);

            // 绘制X轴标签
            ctx.font = '11px "Microsoft YaHei", sans-serif';
            ctx.fillStyle = '#666';
            ctx.textBaseline = 'top';
            ctx.save();
            ctx.translate(x, padding.top + chartHeight + 10);
            ctx.rotate(-Math.PI / 4);
            ctx.textAlign = 'right';
            const label = this.chartViewMode === 'today' ? point.time : point.date.split('/').slice(1).join('/');
            ctx.fillText(label, 0, 0);
            ctx.restore();
        });
    }

    renderRecordsList() {
        const list = document.getElementById('recordsList');
        if (this.emotions.length === 0) {
            list.innerHTML = '<div class="loading">暂无情绪记录</div>';
            return;
        }

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        list.innerHTML = this.emotions.slice(0, 20).map(e => `
            <div class="record-item">
                <div class="record-emoji">${emotionEmoji[e.emotion] || '😐'}</div>
                <div class="record-info">
                    <div class="record-emotion">${e.emotion}</div>
                    <div class="record-date">${e.date || new Date(e.created_at).toLocaleDateString('zh-CN')} ${new Date(e.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</div>
                    ${e.note ? `<div class="record-note">${e.note}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    attachEventListeners() {
        // 返回按钮
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (typeof router !== 'undefined') {
                    router.navigate('/doctor/emotions');
                }
            });
        }

        // 导出PDF按钮
        const exportPdfBtn = document.getElementById('exportPdfBtn');
        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => this.exportToPDF());
        }

        // 图表切换
        document.querySelectorAll('.chart-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.chart-toggle-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.chartViewMode = btn.dataset.mode;
                this.renderChart();
            });
        });
    }

    // ========================================
    // PDF导出功能
    // ========================================
    async exportToPDF() {
        const exportBtn = document.getElementById('exportPdfBtn');
        const exportText = exportBtn.querySelector('.export-text');
        const originalText = exportText.textContent;

        // 显示加载状态
        exportBtn.classList.add('loading');
        exportText.textContent = '正在生成...';

        let tempContainer = null;

        try {
            // 1. 动态加载 html2pdf.js
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default || html2pdfModule;

            // 2. 获取当前图表canvas并转换为图片
            const chartImageToday = this.generateChartImage('today');
            const chartImageWeek = this.generateChartImage('week');

            // 3. 创建临时容器（离屏渲染）
            tempContainer = document.createElement('div');
            tempContainer.id = 'pdf-export-container';
            tempContainer.style.cssText = `
                position: absolute;
                left: -9999px;
                top: -9999px;
                width: 800px;
                background-color: #ffffff;
                z-index: -1;
                overflow: visible;
            `;

            // 4. 生成PDF内容
            const patientName = this.patientData?.nickname || this.patientData?.username || '患者';
            const today = new Date();
            const dateStr = today.toLocaleDateString('zh-CN');

            tempContainer.innerHTML = `
                <div class="pdf-content" style="padding: 30px; font-family: 'Microsoft YaHei', sans-serif;">
                    <!-- 标题 -->
                    <h1 style="text-align: center; color: #2C3E50; font-size: 24px; margin-bottom: 10px;">
                        患者情绪趋势报告
                    </h1>
                    <p style="text-align: center; color: #666; font-size: 14px; margin-bottom: 30px;">
                        患者：${patientName} &nbsp;|&nbsp; 生成日期：${dateStr}
                    </p>

                    <!-- 患者信息卡片 -->
                    <div class="pdf-card" style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            👤 患者信息
                        </h2>
                        <div style="display: flex; gap: 30px; flex-wrap: wrap;">
                            <div style="flex: 1;">
                                <p style="margin: 8px 0; color: #333;"><strong>姓名：</strong>${patientName}</p>
                                <p style="margin: 8px 0; color: #333;"><strong>总记录数：</strong>${this.emotions.length} 条</p>
                            </div>
                            <div style="flex: 1;">
                                <p style="margin: 8px 0; color: #333;"><strong>平均情绪分：</strong>${this.calculateAvgScore()}</p>
                                <p style="margin: 8px 0; color: #333;"><strong>注册时间：</strong>${this.patientData?.created_at ? new Date(this.patientData.created_at).toLocaleDateString('zh-CN') : '--'}</p>
                            </div>
                        </div>
                    </div>

                    <!-- 当天情绪趋势图 -->
                    ${chartImageToday ? `
                    <div class="pdf-card" style="background: #ffffff; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📊 当天情绪趋势图
                        </h2>
                        <img src="${chartImageToday}" style="width: 100%; max-width: 700px; display: block; margin: 0 auto;">
                    </div>
                    ` : ''}

                    <!-- 当天情绪趋势表 -->
                    <div class="pdf-card" style="background: #ffffff; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📋 当天情绪趋势
                        </h2>
                        ${this.generateTodayTableHTML()}
                    </div>

                    <!-- 本周情绪趋势图 -->
                    ${chartImageWeek ? `
                    <div class="pdf-card" style="background: #ffffff; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📈 本周情绪趋势图
                        </h2>
                        <img src="${chartImageWeek}" style="width: 100%; max-width: 700px; display: block; margin: 0 auto;">
                    </div>
                    ` : ''}

                    <!-- 本周情绪趋势表 -->
                    <div class="pdf-card" style="background: #ffffff; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📋 本周情绪趋势
                        </h2>
                        ${this.generateWeekTableHTML()}
                    </div>

                    <!-- 页脚 -->
                    <div style="text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                        <p>童心画语 - 华北理工大学</p>
                        <p style="color: #ccc;">本报告由系统自动生成，仅供参考</p>
                    </div>
                </div>
            `;

            // 5. 添加到body
            document.body.appendChild(tempContainer);

            // 5. 样式固化
            this.forceSolidStyles(tempContainer);

            // 6. 配置参数
            const options = {
                margin: [15, 10, 15, 10],
                filename: `${patientName}_情绪趋势报告_${this.formatDate(today)}.pdf`,
                image: { type: 'jpeg', quality: 1.0 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    windowWidth: 800
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                }
            };

            // 7. 生成PDF
            await html2pdf().set(options).from(tempContainer.querySelector('.pdf-content')).save();

            // 提示成功
            if (typeof Notification !== 'undefined' && Notification.show) {
                Notification.show('PDF导出成功', 'success');
            }

        } catch (error) {
            console.error('导出PDF失败:', error);
            alert('导出PDF失败，请稍后重试');
        } finally {
            // 8. 清理临时容器
            if (tempContainer && tempContainer.parentNode) {
                document.body.removeChild(tempContainer);
            }
            exportBtn.classList.remove('loading');
            exportText.textContent = originalText;
        }
    }

    // 生成当天情绪趋势表格HTML
    generateTodayTableHTML() {
        const today = new Date().toLocaleDateString('zh-CN');
        const todayRecords = this.emotions.filter(e => {
            const date = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
            return date === today;
        });

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        const emotionScore = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        if (todayRecords.length === 0) {
            return `<p style="text-align: center; color: #999; padding: 30px;">今天暂无情绪记录</p>`;
        }

        const rows = todayRecords.map(e => `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                    ${new Date(e.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                    ${emotionEmoji[e.emotion] || '😐'} ${e.emotion}
                </td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                    ${emotionScore[e.emotion] || 3}
                </td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">
                    ${e.note || '--'}
                </td>
            </tr>
        `).join('');

        return `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f5f5f5;">
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">时间</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">情绪</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">分数</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">备注</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
            <p style="color: #666; font-size: 12px; margin-top: 10px;">
                📊 今日共 ${todayRecords.length} 条记录 | 平均分：${this.calculateAvgScoreForRecords(todayRecords)}
            </p>
        `;
    }

    // 生成本周情绪趋势表格HTML
    generateWeekTableHTML() {
        const now = new Date();
        const currentDay = now.getDay();
        const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() + mondayOffset);
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        const weekRecords = this.emotions.filter(e => {
            const date = new Date(e.created_at);
            return date >= weekStart && date <= weekEnd;
        });

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        const emotionScore = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        // 按日期分组统计
        const dailyStats = {};
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(weekStart.getDate() + i);
            const dateStr = date.toLocaleDateString('zh-CN');
            dailyStats[dateStr] = {
                date: dateStr,
                weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()],
                records: [],
                avgScore: null,
                mainEmotion: null
            };
        }

        weekRecords.forEach(e => {
            const date = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
            if (dailyStats[date]) {
                dailyStats[date].records.push(e);
            }
        });

        // 计算每日统计
        Object.values(dailyStats).forEach(day => {
            if (day.records.length > 0) {
                const scores = day.records.map(r => emotionScore[r.emotion] || 3);
                day.avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);

                // 找出主要情绪
                const emotionCount = {};
                day.records.forEach(r => {
                    emotionCount[r.emotion] = (emotionCount[r.emotion] || 0) + 1;
                });
                day.mainEmotion = Object.entries(emotionCount).sort((a, b) => b[1] - a[1])[0][0];
            }
        });

        const rows = Object.values(dailyStats).map(day => {
            const mainEmotionDisplay = day.mainEmotion
                ? `${emotionEmoji[day.mainEmotion] || '😐'} ${day.mainEmotion}`
                : '--';
            const recordCount = day.records.length;
            const avgScore = day.avgScore || '--';

            return `
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                        ${day.date}
                    </td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                        ${day.weekday}
                    </td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                        ${recordCount}
                    </td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                        ${mainEmotionDisplay}
                    </td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
                        ${avgScore}
                    </td>
                </tr>
            `;
        }).join('');

        const weekStartStr = weekStart.toLocaleDateString('zh-CN');
        const weekEndStr = weekEnd.toLocaleDateString('zh-CN');

        return `
            <p style="color: #666; font-size: 12px; margin-bottom: 10px;">
                📅 统计周期：${weekStartStr} - ${weekEndStr}
            </p>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f5f5f5;">
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">日期</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">星期</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">记录数</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">主要情绪</th>
                        <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">平均分</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
            <p style="color: #666; font-size: 12px; margin-top: 10px;">
                📊 本周共 ${weekRecords.length} 条记录 | 总平均分：${weekRecords.length > 0 ? this.calculateAvgScoreForRecords(weekRecords) : '--'}
            </p>
        `;
    }

    // 计算指定记录的平均分
    calculateAvgScoreForRecords(records) {
        if (records.length === 0) return '--';

        const emotionValues = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        const total = records.reduce((sum, e) => {
            return sum + (emotionValues[e.emotion] || 3);
        }, 0);

        return (total / records.length).toFixed(1);
    }

    // 生成图表图片用于PDF导出
    generateChartImage(mode) {
        // 创建临时canvas
        const canvas = document.createElement('canvas');
        canvas.width = 700;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');

        const emotionValues = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        // 根据模式过滤数据
        let records = [];
        let titleText = '';

        if (mode === 'today') {
            const today = new Date().toLocaleDateString('zh-CN');
            records = this.emotions.filter(e => {
                const date = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
                return date === today;
            });
            titleText = '今日情绪变化';
        } else {
            const now = new Date();
            const currentDay = now.getDay();
            const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() + mondayOffset);
            weekStart.setHours(0, 0, 0, 0);

            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            weekEnd.setHours(23, 59, 59, 999);

            records = this.emotions.filter(e => {
                const date = new Date(e.created_at);
                return date >= weekStart && date <= weekEnd;
            });
            titleText = '本周情绪变化';
        }

        const padding = { top: 50, right: 50, bottom: 80, left: 80 };
        const chartWidth = 700 - padding.left - padding.right;
        const chartHeight = 400 - padding.top - padding.bottom;

        // 绘制白色背景
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 700, 400);

        // 绘制标题
        ctx.fillStyle = '#5D4E6D';
        ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(titleText, 350, 30);

        // 如果没有记录
        if (records.length === 0) {
            ctx.fillStyle = '#999';
            ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
            ctx.fillText(mode === 'today' ? '今天还没有情绪记录' : '本周还没有情绪记录', 350, 200);
            return canvas.toDataURL('image/png');
        }

        // 准备数据
        const dataPoints = records.map(r => ({
            date: r.date || new Date(r.created_at).toLocaleDateString('zh-CN'),
            time: new Date(r.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
            value: emotionValues[r.emotion] || 3,
            emotion: r.emotion,
            emoji: emotionEmoji[r.emotion] || '😐'
        })).sort((a, b) => {
            const dateA = new Date(a.date + ' ' + a.time);
            const dateB = new Date(b.date + ' ' + b.time);
            return dateA - dateB;
        });

        // 绘制网格线和Y轴标签
        ctx.strokeStyle = '#E0E0E0';
        ctx.lineWidth = 1;
        ctx.fillStyle = '#666';
        ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        const yLabels = ['难过', '生气', '害怕', '平静', '兴奋', '开心'];
        const yValues = [1, 1.5, 2, 3, 4.5, 5];

        yValues.forEach((value, index) => {
            const y = padding.top + chartHeight - ((value - 1) / 4) * chartHeight;

            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + chartWidth, y);
            ctx.stroke();

            ctx.fillText(yLabels[index], padding.left - 15, y);
        });

        // 绘制坐标轴
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top);
        ctx.lineTo(padding.left, padding.top + chartHeight);
        ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
        ctx.stroke();

        // 绘制X轴标签
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('时间', 350, padding.top + chartHeight + 55);

        // 绘制Y轴标签
        ctx.save();
        ctx.translate(20, 200);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText('情绪', 0, 0);
        ctx.restore();

        // 绘制阴影区域
        ctx.fillStyle = 'rgba(255, 105, 180, 0.1)';
        ctx.beginPath();

        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, padding.top + chartHeight);
                ctx.lineTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
        ctx.closePath();
        ctx.fill();

        // 绘制折线（粉色）
        ctx.strokeStyle = '#FF69B4';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();

        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;

            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // 绘制数据点和emoji
        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;

            // 绘制圆点外圈
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();

            // 绘制圆点
            ctx.fillStyle = '#FF69B4';
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();

            // 绘制emoji
            ctx.font = '20px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(point.emoji, x, y - 12);

            // 绘制X轴标签
            ctx.font = '11px "Microsoft YaHei", sans-serif';
            ctx.fillStyle = '#666';
            ctx.textBaseline = 'top';
            ctx.save();
            ctx.translate(x, padding.top + chartHeight + 10);
            ctx.rotate(-Math.PI / 4);
            ctx.textAlign = 'right';
            const label = mode === 'today' ? point.time : point.date.split('/').slice(1).join('/');
            ctx.fillText(label, 0, 0);
            ctx.restore();
        });

        return canvas.toDataURL('image/png');
    }

    // 样式固化方法
    forceSolidStyles(rootElement) {
        const allElements = rootElement.querySelectorAll('*');

        allElements.forEach(el => {
            el.style.setProperty('opacity', '1', 'important');
            el.style.setProperty('overflow', 'visible', 'important');
            el.style.setProperty('max-height', 'none', 'important');

            const tagName = el.tagName.toLowerCase();
            const className = el.className || '';

            // 标题
            if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
                el.style.setProperty('color', '#2C3E50', 'important');
                el.style.setProperty('font-weight', '700', 'important');
            }

            // 表格
            if (tagName === 'table') {
                el.style.setProperty('border-collapse', 'collapse', 'important');
                el.style.setProperty('width', '100%', 'important');
            }

            if (tagName === 'th') {
                el.style.setProperty('background-color', '#f5f5f5', 'important');
                el.style.setProperty('color', '#333', 'important');
                el.style.setProperty('font-weight', '600', 'important');
            }

            if (tagName === 'td') {
                el.style.setProperty('color', '#333', 'important');
            }

            // 卡片
            if (typeof className === 'string' && className.includes('pdf-card')) {
                el.style.setProperty('background-color', '#ffffff', 'important');
                el.style.setProperty('border', '1px solid #e9ecef', 'important');
                el.style.setProperty('page-break-inside', 'avoid', 'important');
                el.style.setProperty('break-inside', 'avoid', 'important');
            }
        });

        rootElement.style.cssText = `
            width: 800px;
            overflow: visible;
            background-color: #ffffff;
            opacity: 1;
        `;
    }

    // 辅助方法：格式化日期
    formatDate(date) {
        return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    }

    exportData() {
        let csv = '\uFEFF';
        csv += '日期,时间,情绪,备注\n';

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        this.emotions.forEach(e => {
            const row = [
                e.date || new Date(e.created_at).toLocaleDateString('zh-CN'),
                new Date(e.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
                e.emotion,
                `"${(e.note || '').replace(/"/g, '""')}"`
            ];
            csv += row.join(',') + '\n';
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        const name = this.patientData?.nickname || this.patientData?.username || '患者';
        link.href = URL.createObjectURL(blob);
        link.download = `${name}_情绪记录_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();

        if (typeof Notification !== 'undefined' && Notification.show) {
            Notification.show('数据已导出', 'success');
        }
    }

    destroy() {}
}

window.PatientEmotionDetailPage = PatientEmotionDetailPage;
export { PatientEmotionDetailPage };
