/**
 * 医生端情绪追踪页面
 * 功能：查看所有患者的情绪数据，样式与患儿端一致
 */

class EmotionTrackingPage {
    constructor(container) {
        this.container = container;
        this.stats = null;
        this.patientStats = [];
        this.attentionPatients = [];
        this.allEmotions = [];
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
            <div class="emotion-page">
                <main class="emotion-main">
                    <!-- 统计行 -->
                    <div class="stats-row">
                        <div class="stat-item"><span class="stat-num" id="totalCount">--</span><span class="stat-label">总记录</span></div>
                        <div class="stat-item"><span class="stat-num" id="todayCount">--</span><span class="stat-label">今日</span></div>
                        <div class="stat-item highlight"><span class="stat-num" id="attentionCount">--</span><span class="stat-label">需关注</span></div>
                        <div class="stat-item"><span class="stat-num" id="avgScore">--</span><span class="stat-label">平均分</span></div>
                    </div>

                    <!-- 关注提醒区 -->
                    <div class="attention-section" id="attentionSection" style="display:none;">
                        <div class="attention-header" id="attentionHeader">
                            <span class="attention-icon">⚠️</span>
                            <span class="attention-title">需要关注的患者</span>
                            <span class="attention-count" id="attentionCountBadge">0</span>
                            <span class="attention-toggle" id="attentionToggle">收起 ▲</span>
                        </div>
                        <div class="attention-list" id="attentionList"></div>
                    </div>

                    <!-- 搜索 -->
                    <div class="toolbar">
                        <input type="text" id="searchInput" placeholder="搜索患者..." class="search-input">
                        <button class="export-pdf-btn" id="exportPdfBtn">
                            <span class="export-icon">📄</span>
                            <span class="export-text">导出报告</span>
                        </button>
                    </div>

                    <!-- 患者卡片列表 -->
                    <div class="patient-grid" id="patientGrid">
                        <div class="loading">加载中...</div>
                    </div>
                </main>

                <footer class="doctor-footer">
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
                .emotion-page { min-height: 100vh; background: linear-gradient(180deg, #FFF5F7 0%, #F0F8FF 50%, #FFFACD 100%); display: flex; flex-direction: column; overflow-x: hidden; max-width: 100vw; }

                /* 主内容 */
                .emotion-main { flex: 1; padding: 24px; max-width: 1400px; margin: 0 auto; width: 100%; overflow-x: hidden; }

                /* 统计行 */
                .stats-row { display: flex; gap: 16px; margin-bottom: 20px; }
                .stat-item { flex: 1; background: white; padding: 20px; border-radius: 16px; text-align: center; box-shadow: 0 4px 15px rgba(0,0,0,0.05); transition: transform 0.2s; }
                .stat-item:hover { transform: translateY(-3px); }
                .stat-item.highlight { background: linear-gradient(135deg, #FF6B6B, #EE5A5A); box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3); }
                .stat-item.highlight .stat-num, .stat-item.highlight .stat-label { color: white; }
                .stat-num { font-size: 28px; font-weight: 700; color: #FF69B4; display: block; }
                .stat-label { font-size: 13px; color: #909399; margin-top: 4px; }

                /* 关注提醒区 */
                .attention-section { background: linear-gradient(135deg, #FFF5F5 0%, #FFF0F0 100%); border: 2px solid #FFB6B6; border-radius: 16px; margin-bottom: 20px; overflow: hidden; }
                .attention-header { display: flex; align-items: center; gap: 10px; padding: 14px 20px; cursor: pointer; background: rgba(255, 107, 107, 0.1); }
                .attention-header:hover { background: rgba(255, 107, 107, 0.15); }
                .attention-icon { font-size: 20px; }
                .attention-title { font-size: 15px; font-weight: 600; color: #FF6B6B; flex: 1; }
                .attention-count { background: #FF6B6B; color: white; padding: 4px 12px; border-radius: 12px; font-size: 13px; font-weight: 600; }
                .attention-toggle { font-size: 13px; color: #FF6B6B; }
                .attention-list { padding: 12px 20px; }
                .attention-item { display: flex; align-items: center; gap: 14px; padding: 12px 16px; background: white; border-radius: 12px; margin-bottom: 10px; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
                .attention-item:hover { background: #FFF5F5; transform: translateX(5px); }
                .attention-item:last-child { margin-bottom: 0; }
                .attention-patient-name { font-weight: 600; color: #2C3E50; font-size: 15px; }
                .attention-reason { font-size: 13px; color: #FF6B6B; margin-left: auto; background: #FFF0F0; padding: 4px 10px; border-radius: 8px; }

                /* 工具栏 */
                .toolbar { margin-bottom: 20px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
                .search-input { padding: 12px 20px; border: 2px solid #FFB6C1; border-radius: 25px; font-size: 15px; width: 100%; max-width: 320px; background: white; transition: all 0.2s; }
                .search-input:focus { outline: none; border-color: #FF69B4; box-shadow: 0 0 0 3px rgba(255, 105, 180, 0.1); }

                /* 导出按钮 */
                .export-pdf-btn {
                    background: linear-gradient(135deg, #FF69B4, #FFB6C1);
                    border: none;
                    color: white;
                    padding: 12px 20px;
                    border-radius: 25px;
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

                /* 患者网格 */
                .patient-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 20px; }

                /* 患者卡片 - 全新设计 */
                .patient-card {
                    background: white; border-radius: 20px; padding: 24px;
                    border: 3px solid transparent; cursor: pointer;
                    transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(0,0,0,0.06);
                    position: relative; overflow: hidden;
                }
                .patient-card::before {
                    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px;
                    background: linear-gradient(90deg, #FF69B4, #FFB6C1, #87CEEB);
                    opacity: 0; transition: opacity 0.3s;
                }
                .patient-card:hover { transform: translateY(-5px); box-shadow: 0 8px 30px rgba(255, 105, 180, 0.15); border-color: #FFB6C1; }
                .patient-card:hover::before { opacity: 1; }
                .patient-card.attention { border-color: #FF6B6B; background: linear-gradient(135deg, #FFF5F5 0%, #FFFFFF 100%); }
                .patient-card.attention::before { background: linear-gradient(90deg, #FF6B6B, #FFB6B6); opacity: 1; }

                .card-header { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
                .patient-avatar {
                    width: 56px; height: 56px; border-radius: 50%;
                    background: linear-gradient(135deg, #FF69B4, #FFB6C1); display: flex;
                    align-items: center; justify-content: center; font-size: 24px; font-weight: 600;
                    color: white; overflow: hidden; flex-shrink: 0; box-shadow: 0 4px 12px rgba(255, 105, 180, 0.3);
                }
                .patient-avatar img { width: 100%; height: 100%; object-fit: cover; }
                .patient-info { flex: 1; }
                .patient-name { font-size: 18px; font-weight: 600; color: #2C3E50; margin-bottom: 4px; }
                .patient-meta { font-size: 13px; color: #909399; }
                .avg-score-badge { padding: 8px 18px; border-radius: 20px; font-size: 15px; font-weight: 600; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
                .score-high { background: linear-gradient(135deg, #67C23A, #85CE61); color: white; }
                .score-mid { background: linear-gradient(135deg, #E6A23C, #F0C78A); color: white; }
                .score-low { background: linear-gradient(135deg, #F56C6C, #F89898); color: white; }

                /* 情绪分布条 */
                .emotion-bar-container { height: 12px; background: #f5f5f5; border-radius: 6px; overflow: hidden; display: flex; margin-bottom: 14px; }
                .emotion-bar-segment { height: 100%; transition: width 0.3s; }
                .emotion-bar-legend { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
                .legend-item { font-size: 12px; display: flex; align-items: center; gap: 6px; color: #606266; }
                .legend-dot { width: 10px; height: 10px; border-radius: 50%; }

                /* 备注 */
                .note-section { background: linear-gradient(135deg, #F5F7FA 0%, #F0F2F5 100%); border-radius: 10px; padding: 12px 14px; margin-bottom: 18px; }
                .note-label { font-size: 12px; color: #909399; margin-bottom: 4px; }
                .note-text { font-size: 13px; color: #606266; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

                .view-detail { color: #FF69B4; font-size: 14px; text-align: right; font-weight: 500; display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
                .view-detail:hover { text-decoration: underline; }

                .loading { text-align: center; padding: 60px; color: #909399; grid-column: 1 / -1; font-size: 16px; }
                .doctor-footer { text-align: center; padding: 24px; color: #909399; font-size: 13px; background: transparent; margin-top: auto; }
                .doctor-footer .copyright { margin-bottom: 8px; }
                .doctor-footer .icp-info { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; }
                .doctor-footer .icp-info a { color: #909399; text-decoration: none; font-size: 12px; }
                .doctor-footer .icp-info a:hover { color: #FF69B4; }
                .doctor-footer .police-record { display: flex; align-items: center; gap: 4px; }
                .doctor-footer .police-icon { width: 14px; height: 14px; }

                @media (max-width: 768px) {
                    html, body { overflow-x: hidden; }
                    .emotion-page { padding: 0; }
                    .emotion-main { padding: 12px; overflow-x: hidden; }

                    /* 统计行优化 */
                    .stats-row { flex-wrap: wrap; gap: 10px; }
                    .stat-item { flex: 1 1 calc(50% - 5px); min-width: calc(50% - 5px); padding: 14px 10px; }
                    .stat-num { font-size: 22px; }
                    .stat-label { font-size: 12px; }

                    /* 关注提醒区优化 */
                    .attention-header { padding: 12px 14px; gap: 8px; }
                    .attention-title { font-size: 14px; }
                    .attention-item { padding: 10px 12px; gap: 10px; }
                    .attention-patient-name { font-size: 14px; }
                    .attention-reason { font-size: 12px; padding: 3px 8px; }

                    /* 搜索框优化 */
                    .search-input { padding: 10px 16px; font-size: 14px; }

                    /* 患者卡片 - 移动端简化版 */
                    .patient-grid { grid-template-columns: 1fr; gap: 12px; }
                    .patient-card { padding: 16px; border-radius: 16px; }
                    .card-header { gap: 12px; margin-bottom: 0; }
                    .patient-avatar { width: 48px; height: 48px; font-size: 20px; }
                    .patient-name { font-size: 16px; margin-bottom: 2px; }
                    .patient-meta { font-size: 12px; }
                    .avg-score-badge { padding: 6px 14px; font-size: 14px; }

                    /* 移动端隐藏情绪分布条 */
                    .emotion-bar-container { display: none; }
                    .emotion-bar-legend { display: none; }

                    /* 移动端隐藏备注 */
                    .note-section { display: none; }

                    /* 查看详情优化 */
                    .view-detail { font-size: 13px; margin-top: 12px; padding-top: 12px; border-top: 1px solid #f0f0f0; }
                }

                @media (max-width: 480px) {
                    html, body { overflow-x: hidden; }
                    .emotion-main { padding: 10px; overflow-x: hidden; }
                    .stats-row { gap: 8px; }
                    .stat-item { flex: 1 1 calc(50% - 4px); padding: 12px 8px; }
                    .stat-num { font-size: 20px; }
                    .patient-avatar { width: 44px; height: 44px; font-size: 18px; }
                    .patient-name { font-size: 15px; }
                    .avg-score-badge { padding: 5px 12px; font-size: 13px; }
                    .patient-card { padding: 12px; }
                }
            </style>
        `;
    }

    async loadData() {
        try {
            const emotionsResponse = await fetch('/api/v1/doctor/emotions', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('child_care_token')}` }
            });

            if (!emotionsResponse.ok) throw new Error('加载情绪记录失败');
            const emotionsData = await emotionsResponse.json();
            this.allEmotions = emotionsData.data || [];

            const statsResponse = await fetch('/api/v1/doctor/emotions/stats', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('child_care_token')}` }
            });

            if (!statsResponse.ok) throw new Error('加载统计失败');

            this.stats = await statsResponse.json();
            this.patientStats = this.stats.patient_stats || [];
            this.attentionPatients = this.stats.attention_patients || [];

            this.renderStats();
            this.renderAttentionSection();
            this.renderPatientCards();
        } catch (e) {
            console.error('加载失败:', e);
            document.getElementById('patientGrid').innerHTML = '<div class="loading">加载失败，请刷新重试</div>';
        }
    }

    renderStats() {
        document.getElementById('totalCount').textContent = this.stats.total_count || 0;
        document.getElementById('todayCount').textContent = this.stats.today_count || 0;
        document.getElementById('attentionCount').textContent = this.attentionPatients.length;
        document.getElementById('avgScore').textContent = this.stats.avg_score || '--';
    }

    renderAttentionSection() {
        const section = document.getElementById('attentionSection');
        const list = document.getElementById('attentionList');
        const badge = document.getElementById('attentionCountBadge');

        if (this.attentionPatients.length === 0) {
            section.style.display = 'none';
            return;
        }

        section.style.display = 'block';
        badge.textContent = this.attentionPatients.length;

        list.innerHTML = this.attentionPatients.map(p => `
            <div class="attention-item" data-patient-id="${p.user_id}">
                <span class="attention-patient-name">${p.patient?.nickname || p.patient?.username || '未知'}</span>
                <span class="attention-reason">${p.alert_detail}</span>
            </div>
        `).join('');
    }

    renderPatientCards(keyword = '') {
        const container = document.getElementById('patientGrid');
        let patients = this.patientStats;

        if (keyword) {
            patients = patients.filter(p =>
                (p.patient?.nickname || p.patient?.username || '').toLowerCase().includes(keyword.toLowerCase())
            );
        }

        if (patients.length === 0) {
            container.innerHTML = '<div class="loading">没有找到相关患者</div>';
            return;
        }

        const attentionIds = new Set(this.attentionPatients.map(p => p.user_id));

        container.innerHTML = patients.map(p => {
            const isAttention = attentionIds.has(p.user_id);
            const avatar = p.patient?.avatar_url
                ? `<img src="${p.patient.avatar_url}?t=${Date.now()}">`
                : (p.patient?.nickname || p.patient?.username || '?').charAt(0).toUpperCase();

            let scoreClass = 'score-high';
            if (p.avg_score < 4) scoreClass = 'score-low';
            else if (p.avg_score < 6) scoreClass = 'score-mid';

            const emotionBar = this.renderEmotionBar(p.emotion_counts || {});

            const noteHTML = p.latest_note ? `
                <div class="note-section">
                    <div class="note-label">💬 最新备注</div>
                    <div class="note-text">${p.latest_note}</div>
                </div>
            ` : '';

            return `
                <div class="patient-card ${isAttention ? 'attention' : ''}" data-patient-id="${p.user_id}">
                    <div class="card-header">
                        <div class="patient-avatar">${avatar}</div>
                        <div class="patient-info">
                            <div class="patient-name">${p.patient?.nickname || p.patient?.username || '未知'}</div>
                            <div class="patient-meta">📝 ${p.record_count}条记录 · ⭐ 平均分 ${p.avg_score}</div>
                        </div>
                        <div class="avg-score-badge ${scoreClass}">${p.avg_score}分</div>
                    </div>
                    ${emotionBar}
                    ${noteHTML}
                    <div class="view-detail">查看详情 →</div>
                </div>
            `;
        }).join('');
    }

    drawTrendChart(canvasId, patientData) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;

        const patientEmotions = this.allEmotions.filter(e => e.user_id === patientData.user_id);

        const emotionValues = {
            '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1,
            '疲惫': 2.5, '焦虑': 2
        };

        const emotionEmoji = {
            '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨',
            '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰'
        };

        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d.toISOString().split('T')[0]);
        }

        const dailyData = days.map(day => {
            const dayRecords = patientEmotions.filter(e => {
                const recordDate = e.date || new Date(e.created_at).toISOString().split('T')[0];
                return recordDate === day;
            });

            if (dayRecords.length === 0) return null;

            const latest = dayRecords[0];
            return {
                emotion: latest.emotion,
                value: emotionValues[latest.emotion] || 3,
                emoji: emotionEmoji[latest.emotion] || '😐'
            };
        });

        const padding = { top: 25, right: 15, bottom: 30, left: 40 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        ctx.clearRect(0, 0, width, height);

        // 如果没有数据 - 更友好的提示
        if (dailyData.every(d => d === null)) {
            // 绘制背景装饰
            ctx.fillStyle = '#FFF5F7';
            ctx.fillRect(0, 0, width, height);

            // 绘制装饰圆点
            ctx.fillStyle = '#FFE4EC';
            for (let i = 0; i < 5; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                ctx.beginPath();
                ctx.arc(x, y, Math.random() * 15 + 5, 0, Math.PI * 2);
                ctx.fill();
            }

            // 绘制提示文字
            ctx.fillStyle = '#FFB6C1';
            ctx.font = '32px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('📊', width / 2, height / 2 - 15);

            ctx.fillStyle = '#909399';
            ctx.font = '13px "Microsoft YaHei", sans-serif';
            ctx.fillText('近7天暂无情绪记录', width / 2, height / 2 + 15);

            ctx.fillStyle = '#C0C4CC';
            ctx.font = '11px "Microsoft YaHei", sans-serif';
            ctx.fillText('等待患者记录第一笔心情~', width / 2, height / 2 + 35);
            return;
        }

        // 绘制网格线
        ctx.strokeStyle = '#F0F0F0';
        ctx.lineWidth = 1;

        const yLabels = ['难过', '平静', '开心'];
        const yValues = [1, 3, 5];

        ctx.font = '11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        yValues.forEach((value, index) => {
            const y = padding.top + chartHeight - ((value - 1) / 4) * chartHeight;

            ctx.beginPath();
            ctx.setLineDash([3, 3]);
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + chartWidth, y);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#999';
            ctx.fillText(yLabels[index], padding.left - 8, y);
        });

        const baseScore = patientData.avg_score || 3;
        const dataPoints = dailyData.map(d => d || { value: baseScore, emoji: '', emotion: '' });

        // 绘制阴影区域
        const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
        gradient.addColorStop(0, 'rgba(255, 105, 180, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 182, 193, 0.05)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top + chartHeight);

        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;
            ctx.lineTo(x, y);
        });

        ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
        ctx.closePath();
        ctx.fill();

        // 绘制折线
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

        // 绘制数据点
        dataPoints.forEach((point, index) => {
            const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
            const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;
            const hasData = dailyData[index] !== null;

            // 绘制光晕效果
            if (hasData) {
                ctx.fillStyle = 'rgba(255, 105, 180, 0.2)';
                ctx.beginPath();
                ctx.arc(x, y, 12, 0, Math.PI * 2);
                ctx.fill();
            }

            // 外圈
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(x, y, hasData ? 7 : 4, 0, Math.PI * 2);
            ctx.fill();

            // 内圈
            ctx.fillStyle = hasData ? '#FF69B4' : '#DDD';
            ctx.beginPath();
            ctx.arc(x, y, hasData ? 5 : 2, 0, Math.PI * 2);
            ctx.fill();

            // emoji
            if (point.emoji) {
                ctx.font = '16px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(point.emoji, x, y - 12);
            }

            // X轴日期
            ctx.font = '10px "Microsoft YaHei", sans-serif';
            ctx.fillStyle = '#999';
            ctx.textBaseline = 'top';
            ctx.textAlign = 'center';
            const date = new Date(days[index]);
            const label = `${date.getMonth() + 1}/${date.getDate()}`;
            ctx.fillText(label, x, padding.top + chartHeight + 8);
        });
    }

    renderEmotionBar(emotionCounts) {
        const total = Object.values(emotionCounts).reduce((a, b) => a + b, 0);
        if (total === 0) return '';

        const colors = {
            '开心': '#FF69B4', '兴奋': '#FFB6C1', '平静': '#87CEEB',
            '难过': '#9370DB', '生气': '#FF6B6B', '疲惫': '#B0C4DE',
            '焦虑': '#FFA07A', '害怕': '#DDA0DD'
        };

        const sorted = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]);

        const bars = sorted.map(([emotion, count]) => {
            const percent = (count / total * 100).toFixed(0);
            return `<div class="emotion-bar-segment" style="width:${percent}%;background:${colors[emotion] || '#ddd'}"></div>`;
        }).join('');

        const legend = sorted.slice(0, 3).map(([emotion, count]) => `
            <span class="legend-item">
                <span class="legend-dot" style="background:${colors[emotion] || '#ddd'}"></span>
                ${emotion}
            </span>
        `).join('');

        return `
            <div class="emotion-bar-container">${bars}</div>
            <div class="emotion-bar-legend">${legend}</div>
        `;
    }

    attachEventListeners() {
        document.getElementById('searchInput')?.addEventListener('input', e => this.renderPatientCards(e.target.value));

        document.getElementById('attentionHeader')?.addEventListener('click', () => {
            const list = document.getElementById('attentionList');
            const toggle = document.getElementById('attentionToggle');
            if (list.style.display === 'none') {
                list.style.display = 'block';
                toggle.textContent = '收起 ▲';
            } else {
                list.style.display = 'none';
                toggle.textContent = '展开 ▼';
            }
        });

        document.getElementById('attentionList')?.addEventListener('click', e => {
            const item = e.target.closest('.attention-item');
            if (item) {
                const patientId = item.dataset.patientId;
                router?.navigate(`/doctor/patient/${patientId}/emotions`);
            }
        });

        document.getElementById('patientGrid')?.addEventListener('click', e => {
            const card = e.target.closest('.patient-card');
            if (card) {
                const patientId = card.dataset.patientId;
                router?.navigate(`/doctor/patient/${patientId}/emotions`);
            }
        });

        // 导出PDF按钮
        document.getElementById('exportPdfBtn')?.addEventListener('click', () => this.exportToPDF());

        document.getElementById('exportBtn')?.addEventListener('click', () => this.exportAsCSV());
    }

    exportAsCSV() {
        let csv = '\uFEFF';
        csv += '患者姓名,用户ID,记录数,平均分,波动度,主要情绪,最新备注\n';

        this.patientStats.forEach(p => {
            const name = p.patient?.nickname || p.patient?.username || '未知';
            const row = [
                name,
                p.user_id,
                p.record_count,
                p.avg_score,
                p.volatility || '--',
                p.dominant_emotion || '--',
                `"${(p.latest_note || '').replace(/"/g, '""')}"`
            ];
            csv += row.join(',') + '\n';
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `情绪追踪数据_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();

        if (typeof Notification !== 'undefined' && Notification.show) {
            Notification.show('数据已导出', 'success');
        }
    }

    // ========================================
    // PDF导出功能
    // ========================================
    async exportToPDF() {
        const exportBtn = document.getElementById('exportPdfBtn');
        const exportText = exportBtn.querySelector('.export-text');
        const originalText = exportText.textContent;

        exportBtn.classList.add('loading');
        exportText.textContent = '正在生成...';

        let tempContainer = null;

        try {
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default || html2pdfModule;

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

            const today = new Date();
            const dateStr = today.toLocaleDateString('zh-CN');
            const todayStats = this.getTodayEmotionStats();
            const weekStats = this.getWeekEmotionStats();

            tempContainer.innerHTML = `
                <div class="pdf-content" style="padding: 30px; font-family: 'Microsoft YaHei', sans-serif;">
                    <h1 style="text-align: center; color: #2C3E50; font-size: 24px; margin-bottom: 10px;">
                        情绪追踪综合报告
                    </h1>
                    <p style="text-align: center; color: #666; font-size: 14px; margin-bottom: 30px;">
                        生成日期：${dateStr}
                    </p>

                    <div class="pdf-card" style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📊 概览统计
                        </h2>
                        <div style="display: flex; gap: 30px; flex-wrap: wrap;">
                            <div style="flex: 1; text-align: center; padding: 15px; background: white; border-radius: 8px;">
                                <div style="font-size: 28px; font-weight: 700; color: #FF69B4;">${this.stats.total_count || 0}</div>
                                <div style="font-size: 13px; color: #666; margin-top: 5px;">总记录数</div>
                            </div>
                            <div style="flex: 1; text-align: center; padding: 15px; background: white; border-radius: 8px;">
                                <div style="font-size: 28px; font-weight: 700; color: #FF69B4;">${this.stats.today_count || 0}</div>
                                <div style="font-size: 13px; color: #666; margin-top: 5px;">今日记录</div>
                            </div>
                            <div style="flex: 1; text-align: center; padding: 15px; background: white; border-radius: 8px;">
                                <div style="font-size: 28px; font-weight: 700; color: #FF6B6B;">${this.attentionPatients.length}</div>
                                <div style="font-size: 13px; color: #666; margin-top: 5px;">需关注患者</div>
                            </div>
                            <div style="flex: 1; text-align: center; padding: 15px; background: white; border-radius: 8px;">
                                <div style="font-size: 28px; font-weight: 700; color: #FF69B4;">${this.stats.avg_score || '--'}</div>
                                <div style="font-size: 13px; color: #666; margin-top: 5px;">平均情绪分</div>
                            </div>
                        </div>
                    </div>

                    <div class="pdf-card" style="background: #ffffff; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📋 当天情绪趋势
                        </h2>
                        ${this.generateTodayTableHTMLForList(todayStats)}
                    </div>

                    <div class="pdf-card" style="background: #ffffff; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #e9ecef;">
                        <h2 style="color: #2C3E50; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF69B4; padding-bottom: 10px;">
                            📈 本周情绪趋势
                        </h2>
                        ${this.generateWeekTableHTMLForList(weekStats)}
                    </div>

                    ${this.attentionPatients.length > 0 ? `
                        <div class="pdf-card" style="background: #FFF5F5; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #FFB6B6;">
                            <h2 style="color: #FF6B6B; font-size: 16px; margin: 0 0 15px 0; border-bottom: 2px solid #FF6B6B; padding-bottom: 10px;">
                                ⚠️ 需关注患者 (${this.attentionPatients.length}人)
                            </h2>
                            ${this.generateAttentionTableHTML()}
                        </div>
                    ` : ''}

                    <div style="text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                        <p>童心画语 - 华北理工大学</p>
                        <p style="color: #ccc;">本报告由系统自动生成，仅供参考</p>
                    </div>
                </div>
            `;

            document.body.appendChild(tempContainer);
            this.forceSolidStylesForList(tempContainer);

            const options = {
                margin: [15, 10, 15, 10],
                filename: `情绪追踪综合报告_${this.formatDate(today)}.pdf`,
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

            await html2pdf().set(options).from(tempContainer.querySelector('.pdf-content')).save();

            if (typeof Notification !== 'undefined' && Notification.show) {
                Notification.show('PDF导出成功', 'success');
            }

        } catch (error) {
            console.error('导出PDF失败:', error);
            alert('导出PDF失败，请稍后重试');
        } finally {
            if (tempContainer && tempContainer.parentNode) {
                document.body.removeChild(tempContainer);
            }
            exportBtn.classList.remove('loading');
            exportText.textContent = originalText;
        }
    }

    getTodayEmotionStats() {
        const today = new Date().toLocaleDateString('zh-CN');
        return this.allEmotions.filter(e => {
            const date = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
            return date === today;
        });
    }

    getWeekEmotionStats() {
        const now = new Date();
        const currentDay = now.getDay();
        const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() + mondayOffset);
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        return this.allEmotions.filter(e => {
            const date = new Date(e.created_at);
            return date >= weekStart && date <= weekEnd;
        });
    }

    generateTodayTableHTMLForList(todayRecords) {
        const emotionEmoji = { '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨', '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰' };
        const emotionScore = { '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1, '疲惫': 2.5, '焦虑': 2 };

        if (todayRecords.length === 0) {
            return '<p style="text-align: center; color: #999; padding: 30px;">今天暂无情绪记录</p>';
        }

        const patientRecords = {};
        todayRecords.forEach(e => {
            const patientName = e.patient?.nickname || e.patient?.username || '未知患者';
            if (!patientRecords[patientName]) patientRecords[patientName] = [];
            patientRecords[patientName].push(e);
        });

        const rows = Object.entries(patientRecords).map(([name, records]) => {
            const avgScore = (records.reduce((sum, r) => sum + (emotionScore[r.emotion] || 3), 0) / records.length).toFixed(1);
            const emotionCount = {};
            records.forEach(r => emotionCount[r.emotion] = (emotionCount[r.emotion] || 0) + 1);
            const mainEmotion = Object.entries(emotionCount).sort((a, b) => b[1] - a[1])[0][0];

            return `<tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${records.length}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${emotionEmoji[mainEmotion] || '😐'} ${mainEmotion}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${avgScore}</td>
            </tr>`;
        }).join('');

        return `<table style="width: 100%; border-collapse: collapse;">
            <thead><tr style="background: #f5f5f5;">
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: left;">患者姓名</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">记录数</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">主要情绪</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">平均分</th>
            </tr></thead>
            <tbody>${rows}</tbody>
        </table>
        <p style="color: #666; font-size: 12px; margin-top: 10px;">📊 今日共 ${todayRecords.length} 条记录，涉及 ${Object.keys(patientRecords).length} 位患者</p>`;
    }

    generateWeekTableHTMLForList(weekRecords) {
        const now = new Date();
        const currentDay = now.getDay();
        const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() + mondayOffset);

        const emotionEmoji = { '开心': '😊', '兴奋': '🤩', '平静': '😌', '害怕': '😨', '生气': '😠', '难过': '😢', '疲惫': '😴', '焦虑': '😰' };
        const emotionScore = { '开心': 5, '兴奋': 4.5, '平静': 3, '害怕': 2, '生气': 1.5, '难过': 1, '疲惫': 2.5, '焦虑': 2 };

        if (weekRecords.length === 0) {
            return '<p style="text-align: center; color: #999; padding: 30px;">本周暂无情绪记录</p>';
        }

        const dailyStats = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(weekStart.getDate() + i);
            const dateStr = date.toLocaleDateString('zh-CN');
            const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];

            const dayRecords = weekRecords.filter(e => {
                const recordDate = e.date || new Date(e.created_at).toLocaleDateString('zh-CN');
                return recordDate === dateStr;
            });

            let mainEmotion = null;
            if (dayRecords.length > 0) {
                const counts = {};
                dayRecords.forEach(r => counts[r.emotion] = (counts[r.emotion] || 0) + 1);
                mainEmotion = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
            }

            dailyStats.push({
                date: dateStr, weekday, count: dayRecords.length,
                avgScore: dayRecords.length > 0 ? (dayRecords.reduce((sum, r) => sum + (emotionScore[r.emotion] || 3), 0) / dayRecords.length).toFixed(1) : '--',
                mainEmotion
            });
        }

        const rows = dailyStats.map(day => `<tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${day.date}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${day.weekday}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${day.count}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${day.mainEmotion ? emotionEmoji[day.mainEmotion] + ' ' + day.mainEmotion : '--'}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${day.avgScore}</td>
        </tr>`).join('');

        const weekStartStr = weekStart.toLocaleDateString('zh-CN');
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const weekEndStr = weekEnd.toLocaleDateString('zh-CN');

        return `<p style="color: #666; font-size: 12px; margin-bottom: 10px;">📅 统计周期：${weekStartStr} - ${weekEndStr}</p>
        <table style="width: 100%; border-collapse: collapse;">
            <thead><tr style="background: #f5f5f5;">
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: left;">日期</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">星期</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">记录数</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">主要情绪</th>
                <th style="padding: 12px; border-bottom: 2px solid #ddd; text-align: center;">平均分</th>
            </tr></thead>
            <tbody>${rows}</tbody>
        </table>
        <p style="color: #666; font-size: 12px; margin-top: 10px;">📊 本周共 ${weekRecords.length} 条记录</p>`;
    }

    generateAttentionTableHTML() {
        const rows = this.attentionPatients.map(p => {
            const patient = p.patient || {};
            return `<tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffc0c0;">${patient.nickname || patient.username || '未知'}</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffc0c0;">${p.alert_detail || '--'}</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffc0c0; text-align: center;">
                    <span style="background: #FF6B6B; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px;">${p.avg_score || '--'}分</span>
                </td>
            </tr>`;
        }).join('');

        return `<table style="width: 100%; border-collapse: collapse;">
            <thead><tr style="background: #FFE0E0;">
                <th style="padding: 12px; border-bottom: 2px solid #FF9999; text-align: left;">患者姓名</th>
                <th style="padding: 12px; border-bottom: 2px solid #FF9999; text-align: left;">关注原因</th>
                <th style="padding: 12px; border-bottom: 2px solid #FF9999; text-align: center;">情绪分</th>
            </tr></thead>
            <tbody>${rows}</tbody>
        </table>`;
    }

    forceSolidStylesForList(rootElement) {
        const allElements = rootElement.querySelectorAll('*');
        allElements.forEach(el => {
            el.style.setProperty('opacity', '1', 'important');
            el.style.setProperty('overflow', 'visible', 'important');
            el.style.setProperty('max-height', 'none', 'important');

            const tagName = el.tagName.toLowerCase();
            if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
                el.style.setProperty('color', '#2C3E50', 'important');
                el.style.setProperty('font-weight', '700', 'important');
            }
            if (tagName === 'table') el.style.setProperty('border-collapse', 'collapse', 'important');
            if (tagName === 'th') {
                el.style.setProperty('background-color', '#f5f5f5', 'important');
                el.style.setProperty('color', '#333', 'important');
                el.style.setProperty('font-weight', '600', 'important');
            }
            if (tagName === 'td') el.style.setProperty('color', '#333', 'important');
        });
        rootElement.style.cssText = 'width: 800px; overflow: visible; background-color: #ffffff; opacity: 1;';
    }

    formatDate(date) {
        return date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0');
    }

    destroy() {}
}

window.EmotionTrackingPage = EmotionTrackingPage;
export { EmotionTrackingPage };
