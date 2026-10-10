// 临床支持页面 - 完整功能实现

// 情绪档案区只展示最近的记录，完整历史通过“查看全部记录”打开列表查看。
const VISIBLE_EMOTION_RECORDS_LIMIT = 3;

// 文字转语音工具类（点读功能）
class TextToSpeech {
  constructor() {
    this.synth = window.speechSynthesis;
    this.isSpeaking = false;
    this.currentUtterance = null;
    // 默认使用中文语音
    this.voice = null;
    this.initVoice();
  }

  // 初始化语音
  initVoice() {
    if (!this.synth) return;

    // 等待语音列表加载
    const setVoice = () => {
      const voices = this.synth.getVoices();
      // 优先选择中文语音
      this.voice = voices.find(v => v.lang.includes('zh')) || voices[0];
    };

    if (this.synth.getVoices().length > 0) {
      setVoice();
    } else {
      this.synth.addEventListener('voiceschanged', setVoice);
    }
  }

  // 朗读文字
  speak(text) {
    if (!this.synth) {
      console.warn('浏览器不支持语音合成');
      return;
    }

    // 如果正在朗读，先停止
    if (this.isSpeaking) {
      this.synth.cancel();
      this.isSpeaking = false;
    }

    // 创建语音对象
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.voice;
    utterance.lang = 'zh-CN';
    utterance.rate = 0.9; // 语速稍慢，适合儿童
    utterance.pitch = 1.1; // 音调稍高，更亲切
    utterance.volume = 1;

    // 开始朗读
    utterance.onstart = () => {
      this.isSpeaking = true;
    };

    // 朗读结束
    utterance.onend = () => {
      this.isSpeaking = false;
    };

    // 朗读错误
    utterance.onerror = (event) => {
      console.error('语音合成错误:', event);
      this.isSpeaking = false;
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  // 停止朗读
  stop() {
    if (this.synth && this.isSpeaking) {
      this.synth.cancel();
      this.isSpeaking = false;
    }
  }

  // 判断是否正在朗读
  isCurrentlySpeaking() {
    return this.isSpeaking;
  }
}

// 创建全局TTS实例
window.ttsService = new TextToSpeech();

class ClinicalPage {
  constructor(container, params = {}) {
    this.container = container;
    this.params = params;
    this.currentAssessment = null;
    this.chartViewMode = 'today'; // 'today' 或 'week'
    this.emotionRecords = []; // 缓存情绪记录数据
  }

  // 渲染页面
  async render() {
    // 初始化当前日期
    this.currentDate = new Date();

    // 先加载情绪数据
    await this.loadEmotionData();

    this.container.innerHTML = `
      <div class="clinical-page">
        <div class="page-header">
          <h1>🏥 临床支持</h1>
          <p class="page-subtitle">帮助小朋友更好地了解和应对医疗过程</p>
        </div>

        <!-- 快捷操作区 -->
        <section class="quick-actions-section">
          <button class="quick-action-btn" id="add-emotion-btn">
            <span class="action-icon">😊</span>
            <span class="action-text">记录情绪</span>
          </button>
          <button class="quick-action-btn" id="start-assessment-btn">
            <span class="action-icon">📋</span>
            <span class="action-text">开始评估</span>
          </button>
        </section>

        <!-- 情绪日历 -->
        <section class="emotion-calendar-section">
          <div class="calendar-header">
            <h2>📅 情绪日历</h2>
            <div class="calendar-controls">
              <button class="calendar-nav-btn" id="prev-week" title="上一周">◀</button>
              <div class="calendar-date-picker">
                <input type="number" id="year-input" class="year-input" min="2020" max="2099" placeholder="年" title="输入年份">
                <span class="date-separator">年</span>
                <input type="number" id="month-input" class="month-input" min="1" max="12" placeholder="月" title="输入月份">
                <span class="date-separator">月</span>
                <input type="number" id="day-input" class="day-input" min="1" max="31" placeholder="日" title="输入日期">
                <span class="date-separator">日</span>
              </div>
              <button class="calendar-nav-btn" id="next-week" title="下一周">▶</button>
              <button class="calendar-today-btn" id="today-btn" title="回到本周">📍</button>
            </div>
          </div>
          <div id="emotion-calendar" class="emotion-calendar-grid"></div>
        </section>

        <!-- 患儿情绪档案部分 -->
        <section class="emotion-profile-section">
          <div class="section-header-with-button">
            <div class="section-title-group">
              <h2>💝 情绪档案</h2>
              <p class="section-description">记录和追踪患儿的情绪变化</p>
            </div>
            <button class="test-records-btn" id="emotion-records-btn">
              <span class="btn-icon">📋</span>
              <span class="btn-text">查看全部记录</span>
            </button>
          </div>

          <div class="emotion-cards-grid" id="emotion-cards-grid">
            ${this.renderEmotionCardsWithData(this.emotionRecords)}
          </div>

          <!-- 情绪趋势图 -->
          <div class="emotion-chart-container">
            <div class="chart-header">
              <h3 class="chart-title">📈 情绪趋势</h3>
              <div class="chart-toggle-buttons">
                <button class="chart-toggle-btn active" data-mode="today">当天</button>
                <button class="chart-toggle-btn" data-mode="week">本周</button>
              </div>
            </div>
            <canvas id="emotion-chart" style="width: 100%; height: 450px;"></canvas>
          </div>
        </section>

        <!-- 儿童抑郁障碍自评量表 -->
        <section class="depression-scale-section">
          <div class="section-header-with-button">
            <div class="section-title-group">
              <h2>📝 儿童抑郁障碍自评量表（适用于8-13岁儿童）</h2>
              <p class="section-description">Depression Self-rating Scale for Children (DSRSC)</p>
            </div>
            <button class="test-records-btn" id="depression-records-btn">
              <span class="btn-icon">📋</span>
              <span class="btn-text">测试记录</span>
            </button>
          </div>
          <p class="scale-instruction">填表说明：由儿童自我评判，在合适的地方打"√"。注：*为反向计分。</p>

          <div class="depression-scale-form" id="depression-scale-form">
            ${this.renderDepressionScale()}
          </div>

          <div class="scale-result" id="scale-result" style="display: none;">
            <div class="result-card">
              <h3>评估结果</h3>
              <div class="result-score">
                <span class="score-label">总分：</span>
                <span class="score-value" id="total-score">0</span>
                <span class="score-unit">分</span>
              </div>
              <div class="result-interpretation" id="result-interpretation"></div>
            </div>
          </div>
        </section>

        <!-- 儿童焦虑性情绪障碍筛查表 -->
        <section class="anxiety-scale-section">
          <div class="section-header-with-button">
            <div class="section-title-group">
              <h2>📋 儿童焦虑性情绪障碍筛查表</h2>
              <p class="section-description">Screen for Child Anxiety Related Emotional Disorders (SCARED)</p>
            </div>
            <button class="test-records-btn" id="anxiety-records-btn">
              <span class="btn-icon">📋</span>
              <span class="btn-text">测试记录</span>
            </button>
          </div>
          <p class="scale-instruction">填表说明：请根据孩子最近3个月的情况，选择最符合的选项。</p>

          <div class="anxiety-scale-form" id="anxiety-scale-form">
            ${this.renderAnxietyScale()}
          </div>

          <div class="scale-result" id="anxiety-scale-result" style="display: none;">
            <div class="result-card">
              <h3>评估结果</h3>
              <div class="result-score">
                <span class="score-label">总分：</span>
                <span class="score-value" id="anxiety-total-score">0</span>
                <span class="score-unit">分</span>
              </div>
              <div class="result-interpretation" id="anxiety-result-interpretation"></div>
            </div>
          </div>
        </section>

        <!-- Wong-Baker 面部表情疼痛量表 -->
        <section class="pain-scale-section">
          <div class="section-header-with-button">
            <div class="section-title-group">
              <h2>😊 Wong-Baker 面部表情疼痛量表</h2>
              <p class="section-description">Wong-Baker FACES™ Pain Rating Scale</p>
            </div>
            <button class="test-records-btn" id="pain-records-btn">
              <span class="btn-icon">📋</span>
              <span class="btn-text">测试记录</span>
            </button>
          </div>
          <p class="scale-instruction">评分说明：0分为无疼痛与不适；15分为疼痛与不适最严重。用于评估0~5岁儿童发热舒适度，以及疼痛等不适的评估。</p>

          <div class="pain-scale-form" id="pain-scale-form">
            ${this.renderPainScale()}
          </div>

          <div class="scale-result" id="pain-scale-result" style="display: none;">
            <div class="result-card">
              <h3>评估结果</h3>
              <div class="result-score">
                <span class="score-label">疼痛评分：</span>
                <span class="score-value" id="pain-total-score">0</span>
                <span class="score-unit">分</span>
              </div>
              <div class="result-interpretation" id="pain-result-interpretation"></div>
            </div>
          </div>
        </section>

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

    // 绑定事件
    this.bindEvents();
    // 渲染情绪日历
    this.renderEmotionCalendar();
    // 渲染情绪趋势图
    this.renderEmotionChart();
  }

  // 加载情绪数据
  async loadEmotionData() {
    try {
      const response = await window.authService.getEmotions();
      const rawData = response.data || [];
      // 预处理数据，确保每条记录都有 date, time, emoji, intensity 字段
      this.emotionRecords = rawData.map(record => {
        const createdAt = record.created_at ? new Date(record.created_at) : new Date();
        return {
          ...record,
          date: record.date || createdAt.toLocaleDateString('zh-CN'),
          time: record.time || createdAt.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          timestamp: createdAt.getTime(),
          emoji: record.emoji || this.getEmotionEmoji(record.emotion),
          intensity: record.intensity || record.score
        };
      });
    } catch (error) {
      console.error('加载情绪数据失败:', error);
      this.emotionRecords = [];
    }
  }

  // 渲染Wong-Baker面部表情疼痛量表
  renderPainScale() {
    const painLevels = [
      { score: 0, emoji: '😊', label: 'No Hurt', description: '无痛' },
      { score: 2, emoji: '🙂', label: 'Hurts Little Bit', description: '有点痛' },
      { score: 4, emoji: '😐', label: 'Hurts Little More', description: '轻微疼痛' },
      { score: 6, emoji: '😟', label: 'Hurts Even More', description: '疼痛明显' },
      { score: 8, emoji: '😣', label: 'Hurts Whole Lot', description: '疼痛严重' },
      { score: 10, emoji: '😭', label: 'Hurts Worst', description: '疼痛剧烈' }
    ];

    return `
      <form class="pain-scale-selector" id="pain-scale-selector">
        <div class="tts-hint">
          <span class="tts-hint-icon">🔊</span>
          <span class="tts-hint-text">点击文字可以朗读哦！</span>
        </div>
        <div class="pain-faces-grid">
          ${painLevels.map(level => `
            <label class="pain-face-item">
              <input type="radio" name="pain-level" value="${level.score}" data-score="${level.score}" required>
              <div class="pain-face-card speakable" data-text="${level.description}，${level.score}分">
                <div class="pain-face-image-container">
                  <img src="assets/pain-faces/face-${level.score}.webp"
                       alt="${level.description}"
                       class="pain-face-image"
                       onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                  <div class="pain-face-emoji-fallback" style="display:none;">${level.emoji}</div>
                </div>
                <div class="pain-face-score">${level.score}</div>
                <div class="pain-face-label">${level.description}</div>
              </div>
            </label>
          `).join('')}
        </div>

        <div class="pain-scale-legend">
          <p class="speakable" data-text="评分标准"><strong>评分标准：</strong></p>
          <ul>
            <li class="speakable" data-text="0分，无痛">0分：无痛 (No Hurt)</li>
            <li class="speakable" data-text="2分，有点痛">2分：有点痛 (Hurts Little Bit)</li>
            <li class="speakable" data-text="4分，轻微疼痛">4分：轻微疼痛 (Hurts Little More)</li>
            <li class="speakable" data-text="6分，疼痛明显">6分：疼痛明显 (Hurts Even More)</li>
            <li class="speakable" data-text="8分，疼痛严重">8分：疼痛严重 (Hurts Whole Lot)</li>
            <li class="speakable" data-text="10分，疼痛剧烈">10分：疼痛剧烈 (Hurts Worst)</li>
          </ul>
        </div>

        <div class="pain-scale-actions">
          <button type="button" class="btn btn-primary speakable" data-text="提交评分" id="submit-pain-score-btn">
            提交评分 📊
          </button>
          <button type="button" class="btn btn-secondary speakable" data-text="重新选择" id="reset-pain-scale-btn">
            重新选择
          </button>
        </div>
      </form>
    `;
  }

  // 获取疼痛表情的SVG路径
  getPainFaceSVG(score) {
    switch(score) {
      case 0: // 开心笑脸
        return `
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <path d="M 30 60 Q 50 75 70 60" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;
      case 2: // 微笑
        return `
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <path d="M 30 65 Q 50 72 70 65" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;
      case 4: // 平静
        return `
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <line x1="30" y1="65" x2="70" y2="65" stroke="#4A5568" stroke-width="3" stroke-linecap="round"/>
        `;
      case 6: // 不开心
        return `
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <path d="M 30 70 Q 50 60 70 70" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;
      case 8: // 难过
        return `
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <path d="M 28 32 L 32 36 L 38 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 62 32 L 68 36 L 72 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 30 72 Q 50 58 70 72" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;
      case 10: // 哭泣
        return `
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <path d="M 28 32 L 32 36 L 38 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 62 32 L 68 36 L 72 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 30 75 Q 50 60 70 75" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="30" cy="50" r="2" fill="#4A90E2"/>
          <circle cx="70" cy="50" r="2" fill="#4A90E2"/>
          <path d="M 30 52 L 28 60" stroke="#4A90E2" stroke-width="2" stroke-linecap="round"/>
          <path d="M 70 52 L 72 60" stroke="#4A90E2" stroke-width="2" stroke-linecap="round"/>
        `;
      default:
        return '';
    }
  }

  // 渲染儿童焦虑性情绪障碍筛查表
  renderAnxietyScale() {
    const questions = [
      { id: 1, text: '当害怕时会感到呼吸困难' },
      { id: 2, text: '在学校里感到头痛' },
      { id: 3, text: '不喜欢与自己不太熟的人在一起' },
      { id: 4, text: '不敢在外面过夜' },
      { id: 5, text: '害怕喜欢自己的人' },
      { id: 6, text: '受惊吓时有一种窒息感' },
      { id: 7, text: '易紧张' },
      { id: 8, text: '爸爸妈妈走到哪会跟到哪' },
      { id: 9, text: '别人说我有点紧张' },
      { id: 10, text: '与自己不太熟的人在一起感到紧张' },
      { id: 11, text: '在学校里胃疼' },
      { id: 12, text: '受惊吓时觉得自己要发疯' },
      { id: 13, text: '害怕独自睡觉' },
      { id: 14, text: '为成为一个好孩子而担心' },
      { id: 15, text: '受惊吓时觉得周围事物不真实' },
      { id: 16, text: '做关于父母都到不幸的噩梦' },
      { id: 17, text: '担心去上学' },
      { id: 18, text: '受惊吓时心跳厉害' },
      { id: 19, text: '经常发抖' },
      { id: 20, text: '做关于自己碰到不幸的噩梦' },
      { id: 21, text: '担心某些事情会使自己崩溃/尽' },
      { id: 22, text: '受惊吓时大汗淋漓' },
      { id: 23, text: '是个"担心虫"' },
      { id: 24, text: '无缘无故地害怕' },
      { id: 25, text: '害怕自己单独呆在家里' },
      { id: 26, text: '很难与自己不太熟悉的人交谈' },
      { id: 27, text: '害怕时会有呕吐或恶心感' },
      { id: 28, text: '别人说我担心太多' },
      { id: 29, text: '不喜欢离开家' },
      { id: 30, text: '害怕出现焦虑或惊恐发作' },
      { id: 31, text: '担心不幸的事情会发生在父母身上' },
      { id: 32, text: '与不太熟悉的人在一起会感到紧张' },
      { id: 33, text: '对即将发生的事情担心' },
      { id: 34, text: '受惊吓时有一种上吐的感觉' },
      { id: 35, text: '对自己做事的能力担心' },
      { id: 36, text: '害怕上学' },
      { id: 37, text: '对已经发生的事情担心' },
      { id: 38, text: '受惊吓时头晕目眩' },
      { id: 39, text: '黑暗的儿童或成人在一起时感到紧张，当他们看我时，我总是想做点什么<br/>（如：大声朗读、讲话、游戏或体育活动）' },
      { id: 40, text: '对参加有许多不熟悉的人在场的聚会、舞会或其他场合感到紧张' },
      { id: 41, text: '害羞' }
    ];

    const options = ['没有或几乎没有', '部分存在', '有或经常有'];

    return `
      <form class="anxiety-scale-table" id="anxiety-scale-table">
        <div class="tts-hint">
          <span class="tts-hint-icon">🔊</span>
          <span class="tts-hint-text">点击文字可以朗读哦！</span>
        </div>
        <table class="scale-table">
          <thead>
            <tr>
              <th class="item-column">条目</th>
              <th class="option-column speakable" data-text="没有或几乎没有">没有或几乎没有</th>
              <th class="option-column speakable" data-text="部分存在">部分存在</th>
              <th class="option-column speakable" data-text="有或经常有">有或经常有</th>
            </tr>
          </thead>
          <tbody>
            ${questions.map(q => {
              // 移除HTML标签，只保留纯文本用于朗读
              const plainText = q.text.replace(/<br\/>/g, '，');
              return `
              <tr>
                <td class="item-text speakable" data-text="第${q.id}题，${plainText}">
                  ${q.id}.${q.text}
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="aq${q.id}" value="0" data-score="0" required>
                    <span class="radio-custom"></span>
                    <span class="score-text speakable" data-text="${options[0]}，0分">0分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="aq${q.id}" value="1" data-score="1">
                    <span class="radio-custom"></span>
                    <span class="score-text speakable" data-text="${options[1]}，1分">1分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="aq${q.id}" value="2" data-score="2">
                    <span class="radio-custom"></span>
                    <span class="score-text speakable" data-text="${options[2]}，2分">2分</span>
                  </label>
                </td>
              </tr>
            `}).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="total-row">
                <button type="button" class="btn btn-primary speakable" data-text="计算总分" id="calculate-anxiety-score-btn">
                  计算总分 📊
                </button>
                <button type="button" class="btn btn-secondary speakable" data-text="重新填写" id="reset-anxiety-scale-btn">
                  重新填写
                </button>
              </td>
            </tr>
          </tfoot>
        </table>

        <div class="scale-factors">
          <h4>因子分类</h4>
          <div class="factors-grid">
            <div class="factor-item speakable" data-text="躯体化惊恐因子分，题目：1,6,9,12,15,18,19,22,24,27,30,34,38">
              <span class="factor-label">躯体化/惊恐因子分：</span>
              <span class="factor-value" id="factor-panic">-</span>
              <span class="factor-items">（题目：1,6,9,12,15,18,19,22,24,27,30,34,38）</span>
            </div>
            <div class="factor-item speakable" data-text="广泛性焦虑因子分，题目：5,7,14,21,23,28,33,35,37">
              <span class="factor-label">广泛性焦虑因子分：</span>
              <span class="factor-value" id="factor-general">-</span>
              <span class="factor-items">（题目：5,7,14,21,23,28,33,35,37）</span>
            </div>
            <div class="factor-item speakable" data-text="分离性焦虑因子分，题目：4,8,13,16,20,25,29,31">
              <span class="factor-label">分离性焦虑因子分：</span>
              <span class="factor-value" id="factor-separation">-</span>
              <span class="factor-items">（题目：4,8,13,16,20,25,29,31）</span>
            </div>
            <div class="factor-item speakable" data-text="社交恐怖因子分，题目：3,10,26,32,39,40,41">
              <span class="factor-label">社交恐怖因子分：</span>
              <span class="factor-value" id="factor-social">-</span>
              <span class="factor-items">（题目：3,10,26,32,39,40,41）</span>
            </div>
            <div class="factor-item speakable" data-text="学校恐怖因子分，题目：2,11,17,36">
              <span class="factor-label">学校恐怖因子分：</span>
              <span class="factor-value" id="factor-school">-</span>
              <span class="factor-items">（题目：2,11,17,36）</span>
            </div>
          </div>
        </div>
      </form>
    `;
  }

  // 渲染儿童抑郁障碍自评量表
  renderDepressionScale() {
    const questions = [
      { id: 1, text: '盼望美好事物', reverse: true, scores: [2, 1, 0] },
      { id: 2, text: '睡得很香', reverse: true, scores: [2, 1, 0] },
      { id: 3, text: '总是想哭', reverse: false, scores: [0, 1, 2] },
      { id: 4, text: '喜欢出去玩', reverse: true, scores: [2, 1, 0] },
      { id: 5, text: '想离家出走', reverse: false, scores: [0, 1, 2] },
      { id: 6, text: '肚子痛', reverse: false, scores: [0, 1, 2] },
      { id: 7, text: '精力充沛', reverse: true, scores: [2, 1, 0] },
      { id: 8, text: '吃东西香', reverse: true, scores: [2, 1, 0] },
      { id: 9, text: '对自己有信心', reverse: true, scores: [2, 1, 0] },
      { id: 10, text: '生活没意思', reverse: false, scores: [0, 1, 2] },
      { id: 11, text: '做事令人满意', reverse: true, scores: [2, 1, 0] },
      { id: 12, text: '喜欢各种事物', reverse: true, scores: [2, 1, 0] },
      { id: 13, text: '爱与家人交谈', reverse: true, scores: [2, 1, 0] },
      { id: 14, text: '做噩梦', reverse: false, scores: [0, 1, 2] },
      { id: 15, text: '感到孤独', reverse: false, scores: [0, 1, 2] },
      { id: 16, text: '容易高兴起来', reverse: true, scores: [2, 1, 0] },
      { id: 17, text: '感到愉快', reverse: false, scores: [0, 1, 2] },
      { id: 18, text: '感到烦恼', reverse: false, scores: [0, 1, 2] }
    ];

    const options = ['没有', '有时有', '经常有'];

    return `
      <form class="depression-scale-table" id="depression-scale-table">
        <div class="tts-hint">
          <span class="tts-hint-icon">🔊</span>
          <span class="tts-hint-text">点击文字可以朗读哦！</span>
        </div>
        <table class="scale-table">
          <thead>
            <tr>
              <th class="item-column">条目</th>
              <th class="option-column speakable" data-text="没有">没有</th>
              <th class="option-column speakable" data-text="有时有">有时有</th>
              <th class="option-column speakable" data-text="经常有">经常有</th>
            </tr>
          </thead>
          <tbody>
            ${questions.map(q => `
              <tr>
                <td class="item-text speakable" data-text="第${q.id}题，${q.text}">
                  ${q.reverse ? '*' : ''}${q.id}.${q.text}
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="q${q.id}" value="0" data-score="${q.scores[0]}" required>
                    <span class="radio-custom"></span>
                    <span class="score-text speakable" data-text="${options[0]}，${q.scores[0]}分">${q.scores[0]}分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="q${q.id}" value="1" data-score="${q.scores[1]}">
                    <span class="radio-custom"></span>
                    <span class="score-text speakable" data-text="${options[1]}，${q.scores[1]}分">${q.scores[1]}分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="q${q.id}" value="2" data-score="${q.scores[2]}">
                    <span class="radio-custom"></span>
                    <span class="score-text speakable" data-text="${options[2]}，${q.scores[2]}分">${q.scores[2]}分</span>
                  </label>
                </td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="total-row">
                <button type="button" class="btn btn-primary speakable" data-text="计算总分" id="calculate-score-btn">
                  计算总分 📊
                </button>
                <button type="button" class="btn btn-secondary speakable" data-text="重新填写" id="reset-scale-btn">
                  重新填写
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </form>
    `;
  }

  // 渲染情绪记录卡片（同步方法，接受数据参数）
  renderEmotionCardsWithData(emotions) {
    // 确保 emotions 是数组
    if (!Array.isArray(emotions)) {
      emotions = [];
    }

    if (emotions.length === 0) {
      return `
        <div class="empty-state">
          <span class="empty-icon">📝</span>
          <p class="empty-text">还没有情绪记录哦</p>
          <button class="btn-primary" onclick="document.getElementById('add-emotion-btn').click()">
            添加第一条记录
          </button>
        </div>
      `;
    }

    // 接口按创建时间倒序返回，取副本后排序可以保证这里始终展示最新三条，
    // 同时不改变完整数据集（趋势图、日历和记录列表仍使用全部记录）。
    const visibleEmotions = emotions
      .slice()
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      .slice(0, VISIBLE_EMOTION_RECORDS_LIMIT);

    return visibleEmotions.map(emotion => `
      <div class="emotion-card" data-id="${emotion.id}">
        <div class="emotion-header">
          <span class="emotion-emoji">${emotion.emoji || this.getEmotionEmoji(emotion.emotion)}</span>
          <span class="emotion-name">${emotion.emotion}</span>
          <button class="delete-emotion-btn" data-id="${emotion.id}" title="删除">×</button>
        </div>
        <div class="emotion-datetime">
          <span class="emotion-date">${emotion.date || this.formatDate(emotion.created_at)}</span>
          <span class="emotion-time">${emotion.time || this.formatTime(emotion.created_at)}</span>
        </div>
        <div class="emotion-intensity">
          <span class="intensity-label">情绪强度:</span>
          <div class="intensity-bar">
            ${this.renderIntensityStars(emotion.intensity || emotion.score)}
          </div>
        </div>
        <p class="emotion-note">${emotion.note || '无备注'}</p>
      </div>
    `).join('');
  }

  // 渲染情绪记录卡片（保留原方法名，用于兼容）
  renderEmotionCards() {
    return this.renderEmotionCardsWithData([]);
  }

  // 渲染情绪强度星星
  renderIntensityStars(intensity) {
    let stars = '';
    for (let i = 0; i < 5; i++) {
      stars += i < intensity ? '⭐' : '☆';
    }
    return stars;
  }

  // 从 created_at 解析时间
  formatTime(createdAt) {
    if (!createdAt) return '';
    const date = new Date(createdAt);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  }

  // 从 created_at 解析日期
  formatDate(createdAt) {
    if (!createdAt) return '';
    const date = new Date(createdAt);
    return date.toLocaleDateString('zh-CN');
  }

  // 根据情绪名称获取对应的emoji
  getEmotionEmoji(emotionName) {
    const emojiMap = {
      '开心': '😊',
      '兴奋': '🤩',
      '平静': '😌',
      '难过': '😢',
      '生气': '😠',
      '害怕': '😰'
    };
    return emojiMap[emotionName] || '😐';
  }

  // 渲染评估表单
  renderAssessmentForm() {
    const questions = [
      {
        id: 1,
        question: '你今天感觉怎么样?',
        type: 'radio',
        options: ['很好 😊', '还不错 🙂', '一般般 😐', '不太好 😟', '很难过 😢']
      },
      {
        id: 2,
        question: '你对即将进行的治疗感到害怕吗?',
        type: 'radio',
        options: ['一点也不怕 💪', '有一点点怕 😌', '比较怕 😰', '非常害怕 😱']
      },
      {
        id: 3,
        question: '你最喜欢做什么来让自己开心?',
        type: 'checkbox',
        options: ['画画 🎨', '看故事 📚', '听音乐 🎵', '玩游戏 🎮', '和家人聊天 💬']
      },
      {
        id: 4,
        question: '你想对医生说些什么吗?',
        type: 'textarea',
        placeholder: '在这里写下你想说的话...'
      }
    ];

    return `
      <form class="assessment-questionnaire" id="assessment-questionnaire">
        ${questions.map(q => this.renderQuestion(q)).join('')}
        
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            提交评估 ✨
          </button>
          <button type="button" class="btn btn-secondary" id="clear-assessment-btn">
            清空表单
          </button>
        </div>
      </form>
    `;
  }

  // 渲染单个问题
  renderQuestion(question) {
    switch (question.type) {
      case 'radio':
        return `
          <div class="form-question">
            <label class="question-label">${question.id}. ${question.question}</label>
            <div class="question-options">
              ${question.options.map((option, index) => `
                <label class="radio-option">
                  <input type="radio" name="q${question.id}" value="${option}">
                  <span class="option-text">${option}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      
      case 'checkbox':
        return `
          <div class="form-question">
            <label class="question-label">${question.id}. ${question.question}</label>
            <div class="question-options">
              ${question.options.map((option, index) => `
                <label class="checkbox-option">
                  <input type="checkbox" name="q${question.id}" value="${option}">
                  <span class="option-text">${option}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      
      case 'textarea':
        return `
          <div class="form-question">
            <label class="question-label">${question.id}. ${question.question}</label>
            <textarea 
              class="question-textarea" 
              name="q${question.id}"
              placeholder="${question.placeholder}"
              rows="4"
            ></textarea>
          </div>
        `;
      
      default:
        return '';
    }
  }

  // 绑定点读功能事件
  bindTTSEvents() {
    // 为所有可朗读元素绑定点击事件
    const speakableElements = this.container.querySelectorAll('.speakable');

    speakableElements.forEach(element => {
      element.addEventListener('click', (e) => {
        // 如果点击的是单选按钮或其子元素，不触发朗读
        if (e.target.type === 'radio' || e.target.closest('input[type="radio"]')) {
          return;
        }

        const text = element.dataset.text;
        if (text && window.ttsService) {
          // 添加点击动画效果
          element.classList.add('speaking');
          setTimeout(() => {
            element.classList.remove('speaking');
          }, 300);

          // 朗读文字
          window.ttsService.speak(text);
        }
      });

      // 添加鼠标悬停样式提示
      element.style.cursor = 'pointer';
    });
  }

  // 绑定事件
  bindEvents() {
    // 绑定点读功能事件
    this.bindTTSEvents();

    // 添加情绪记录按钮
    const addEmotionBtn = this.container.querySelector('#add-emotion-btn');
    if (addEmotionBtn) {
      addEmotionBtn.addEventListener('click', () => this.showAddEmotionDialog());
    }

    // 开始评估按钮
    const startAssessmentBtn = this.container.querySelector('#start-assessment-btn');
    if (startAssessmentBtn) {
      startAssessmentBtn.addEventListener('click', () => {
        const scaleSection = this.container.querySelector('.depression-scale-section');
        if (scaleSection) {
          scaleSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // 日历导航按钮 - 按周切换
    const prevWeekBtn = this.container.querySelector('#prev-week');
    const nextWeekBtn = this.container.querySelector('#next-week');
    const todayBtn = this.container.querySelector('#today-btn');
    const yearInput = this.container.querySelector('#year-input');
    const monthInput = this.container.querySelector('#month-input');
    const dayInput = this.container.querySelector('#day-input');
    
    if (prevWeekBtn) {
      prevWeekBtn.addEventListener('click', () => {
        // 往前7天
        this.currentDate.setDate(this.currentDate.getDate() - 7);
        this.renderEmotionCalendar();
      });
    }
    
    if (nextWeekBtn) {
      nextWeekBtn.addEventListener('click', () => {
        // 往后7天
        this.currentDate.setDate(this.currentDate.getDate() + 7);
        this.renderEmotionCalendar();
      });
    }
    
    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        this.currentDate = new Date();
        this.renderEmotionCalendar();
      });
    }
    
    // 年份输入框
    if (yearInput) {
      yearInput.addEventListener('change', () => {
        const year = parseInt(yearInput.value);
        if (year >= 2020 && year <= 2099) {
          this.currentDate.setFullYear(year);
          this.renderEmotionCalendar();
        } else {
          yearInput.value = this.currentDate.getFullYear();
        }
      });
      
      yearInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          yearInput.blur();
        }
      });
    }
    
    // 月份输入框
    if (monthInput) {
      monthInput.addEventListener('change', () => {
        const month = parseInt(monthInput.value);
        if (month >= 1 && month <= 12) {
          this.currentDate.setMonth(month - 1);
          this.renderEmotionCalendar();
        } else {
          monthInput.value = this.currentDate.getMonth() + 1;
        }
      });
      
      monthInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          monthInput.blur();
        }
      });
    }
    
    // 日期输入框
    if (dayInput) {
      dayInput.addEventListener('change', () => {
        const day = parseInt(dayInput.value);
        const maxDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0).getDate();
        if (day >= 1 && day <= maxDay) {
          this.currentDate.setDate(day);
          this.renderEmotionCalendar();
        } else {
          dayInput.value = this.currentDate.getDate();
        }
      });
      
      dayInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          dayInput.blur();
        }
      });
    }

    // 评估表单提交
    const assessmentForm = this.container.querySelector('#assessment-questionnaire');
    if (assessmentForm) {
      assessmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitAssessment(assessmentForm);
      });
    }

    // 清空表单
    const clearBtn = this.container.querySelector('#clear-assessment-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const form = this.container.querySelector('#assessment-questionnaire');
        if (form) form.reset();
      });
    }
    
    // 图表切换按钮
    const chartToggleBtns = this.container.querySelectorAll('.chart-toggle-btn');
    chartToggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        this.chartViewMode = mode;
        
        // 更新按钮状态
        chartToggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // 重新渲染图表
        this.renderEmotionChart();
      });
    });
    
    // 删除情绪记录
    this.container.addEventListener('click', (e) => {
      if (e.target.classList.contains('delete-emotion-btn')) {
        const id = e.target.dataset.id;
        this.deleteEmotionRecord(id);
      }
    });
    
    // 抑郁量表计算按钮
    const calculateScoreBtn = this.container.querySelector('#calculate-score-btn');
    if (calculateScoreBtn) {
      calculateScoreBtn.addEventListener('click', () => {
        this.calculateDepressionScore();
      });
    }
    
    // 抑郁量表重置按钮
    const resetScaleBtn = this.container.querySelector('#reset-scale-btn');
    if (resetScaleBtn) {
      resetScaleBtn.addEventListener('click', () => {
        const form = this.container.querySelector('#depression-scale-table');
        if (form) {
          form.reset();
          const resultDiv = this.container.querySelector('#scale-result');
          if (resultDiv) {
            resultDiv.style.display = 'none';
          }
        }
      });
    }
    
    // 抑郁量表测试记录按钮
    const depressionRecordsBtn = this.container.querySelector('#depression-records-btn');
    if (depressionRecordsBtn) {
      depressionRecordsBtn.addEventListener('click', () => {
        this.showDepressionRecords();
      });
    }
    
    // 焦虑量表计算按钮
    const calculateAnxietyScoreBtn = this.container.querySelector('#calculate-anxiety-score-btn');
    if (calculateAnxietyScoreBtn) {
      calculateAnxietyScoreBtn.addEventListener('click', () => {
        this.calculateAnxietyScore();
      });
    }
    
    // 焦虑量表重置按钮
    const resetAnxietyScaleBtn = this.container.querySelector('#reset-anxiety-scale-btn');
    if (resetAnxietyScaleBtn) {
      resetAnxietyScaleBtn.addEventListener('click', () => {
        const form = this.container.querySelector('#anxiety-scale-table');
        if (form) {
          form.reset();
          const resultDiv = this.container.querySelector('#anxiety-scale-result');
          if (resultDiv) {
            resultDiv.style.display = 'none';
          }
        }
      });
    }
    
    // 焦虑量表测试记录按钮
    const anxietyRecordsBtn = this.container.querySelector('#anxiety-records-btn');
    if (anxietyRecordsBtn) {
      anxietyRecordsBtn.addEventListener('click', () => {
        this.showAnxietyRecords();
      });
    }
    
    // 疼痛量表提交按钮
    const submitPainScoreBtn = this.container.querySelector('#submit-pain-score-btn');
    if (submitPainScoreBtn) {
      submitPainScoreBtn.addEventListener('click', () => {
        this.submitPainScore();
      });
    }
    
    // 疼痛量表测试记录按钮
    const painRecordsBtn = this.container.querySelector('#pain-records-btn');
    if (painRecordsBtn) {
      painRecordsBtn.addEventListener('click', () => {
        this.showPainRecords();
      });
    }
    
    // 情绪记录按钮
    const emotionRecordsBtn = this.container.querySelector('#emotion-records-btn');
    if (emotionRecordsBtn) {
      emotionRecordsBtn.addEventListener('click', () => {
        this.showEmotionRecordsList();
      });
    }
    
    // 疼痛量表重置按钮
    const resetPainScaleBtn = this.container.querySelector('#reset-pain-scale-btn');
    if (resetPainScaleBtn) {
      resetPainScaleBtn.addEventListener('click', () => {
        const form = this.container.querySelector('#pain-scale-selector');
        if (form) {
          form.reset();
          const resultDiv = this.container.querySelector('#pain-scale-result');
          if (resultDiv) {
            resultDiv.style.display = 'none';
          }
        }
      });
    }
  }

  // 提交疼痛评分
  submitPainScore() {
    const form = this.container.querySelector('#pain-scale-selector');
    if (!form) return;
    
    const selectedInput = form.querySelector('input[name="pain-level"]:checked');
    
    if (!selectedInput) {
      if (typeof Notification !== 'undefined' && Notification.show) {
        Notification.show('请选择一个疼痛等级 😊', 'warning');
      } else {
        alert('请选择一个疼痛等级');
      }
      return;
    }
    
    const score = parseInt(selectedInput.dataset.score);
    
    // 显示结果
    const resultDiv = this.container.querySelector('#pain-scale-result');
    const scoreValue = this.container.querySelector('#pain-total-score');
    const interpretation = this.container.querySelector('#pain-result-interpretation');
    
    if (resultDiv && scoreValue && interpretation) {
      scoreValue.textContent = score;
      
      // 根据得分给出解释
      let interpretationText = '';
      let interpretationClass = '';
      
      if (score === 0) {
        interpretationText = '✅ 无痛：孩子目前没有疼痛感，状态良好。';
        interpretationClass = 'normal';
      } else if (score <= 2) {
        interpretationText = '😊 有点痛：孩子感到轻微不适，可以通过安抚缓解。';
        interpretationClass = 'normal';
      } else if (score <= 4) {
        interpretationText = '⚠️ 轻微疼痛：孩子有明显的不适感，建议给予关注和安慰。';
        interpretationClass = 'mild';
      } else if (score <= 6) {
        interpretationText = '⚠️ 疼痛明显：孩子疼痛较为明显，建议采取适当的缓解措施。';
        interpretationClass = 'moderate';
      } else if (score <= 8) {
        interpretationText = '🚨 疼痛严重：孩子疼痛严重，建议立即采取止痛措施或就医。';
        interpretationClass = 'severe';
      } else {
        interpretationText = '🚨 疼痛剧烈：孩子疼痛剧烈，请立即就医处理！';
        interpretationClass = 'severe';
      }
      
      interpretation.innerHTML = `<p class="interpretation-text ${interpretationClass}">${interpretationText}</p>`;
      resultDiv.style.display = 'block';
      
      // 滚动到结果区域
      resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      // 保存评估结果
      this.savePainScaleResult(score, interpretationText);
    }
  }

  // 保存疼痛量表结果
  async savePainScaleResult(score, interpretation) {
    const result = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('zh-CN'),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      score: score,
      interpretation: interpretation
    };

    // 保存到后端
    try {
      const response = await window.authService.createAssessment({
        assessment_type: 'pain',
        score: score,
        level: interpretation,
        details: JSON.stringify(result)
      });

      // 检查是否异常，显示警告弹窗
      if (response && response.is_abnormal) {
        this.showAbnormalAlert('pain', score, interpretation, response.alert_level);
      }
    } catch (error) {
      console.error('保存疼痛量表结果失败:', error);
    }
  }

  // 计算焦虑量表得分
  calculateAnxietyScore() {
    const form = this.container.querySelector('#anxiety-scale-table');
    if (!form) return;
    
    // 检查是否所有题目都已回答
    const checkedInputs = form.querySelectorAll('input[type="radio"]:checked');
    
    if (checkedInputs.length < 41) {
      if (typeof Notification !== 'undefined' && Notification.show) {
        Notification.show('请完成所有题目后再计算得分 📝', 'warning');
      } else {
        alert('请完成所有题目后再计算得分');
      }
      return;
    }
    
    // 计算总分和各因子分
    let totalScore = 0;
    const scores = {};
    
    checkedInputs.forEach(input => {
      const questionId = parseInt(input.name.replace('aq', ''));
      const score = parseInt(input.dataset.score);
      scores[questionId] = score;
      totalScore += score;
    });
    
    // 计算各因子分
    const panicScore = [1,6,9,12,15,18,19,22,24,27,30,34,38].reduce((sum, id) => sum + (scores[id] || 0), 0);
    const generalScore = [5,7,14,21,23,28,33,35,37].reduce((sum, id) => sum + (scores[id] || 0), 0);
    const separationScore = [4,8,13,16,20,25,29,31].reduce((sum, id) => sum + (scores[id] || 0), 0);
    const socialScore = [3,10,26,32,39,40,41].reduce((sum, id) => sum + (scores[id] || 0), 0);
    const schoolScore = [2,11,17,36].reduce((sum, id) => sum + (scores[id] || 0), 0);
    
    // 更新因子分显示
    const factorPanic = this.container.querySelector('#factor-panic');
    const factorGeneral = this.container.querySelector('#factor-general');
    const factorSeparation = this.container.querySelector('#factor-separation');
    const factorSocial = this.container.querySelector('#factor-social');
    const factorSchool = this.container.querySelector('#factor-school');
    
    if (factorPanic) factorPanic.textContent = panicScore;
    if (factorGeneral) factorGeneral.textContent = generalScore;
    if (factorSeparation) factorSeparation.textContent = separationScore;
    if (factorSocial) factorSocial.textContent = socialScore;
    if (factorSchool) factorSchool.textContent = schoolScore;
    
    // 显示结果
    const resultDiv = this.container.querySelector('#anxiety-scale-result');
    const scoreValue = this.container.querySelector('#anxiety-total-score');
    const interpretation = this.container.querySelector('#anxiety-result-interpretation');
    
    if (resultDiv && scoreValue && interpretation) {
      scoreValue.textContent = totalScore;
      
      // 根据得分给出解释（以常模总分第80百分位≥23分作为划分外）
      let interpretationText = '';
      let interpretationClass = '';
      
      if (totalScore < 23) {
        interpretationText = '✅ 正常范围：孩子的焦虑水平在正常范围内，没有明显的焦虑问题。';
        interpretationClass = 'normal';
      } else if (totalScore < 30) {
        interpretationText = '⚠️ 轻度焦虑：孩子可能存在轻度焦虑倾向，建议关注并给予更多情感支持。';
        interpretationClass = 'mild';
      } else if (totalScore < 40) {
        interpretationText = '⚠️ 中度焦虑：孩子的焦虑水平较高，建议寻求专业心理咨询师的帮助。';
        interpretationClass = 'moderate';
      } else {
        interpretationText = '🚨 重度焦虑：孩子的焦虑问题严重，强烈建议立即寻求专业医生或心理治疗师的帮助。';
        interpretationClass = 'severe';
      }
      
      // 添加因子分析
      let factorAnalysis = '<div class="factor-analysis"><h4>因子分析：</h4><ul>';
      if (panicScore >= 7) factorAnalysis += '<li>⚠️ 躯体化/惊恐因子分较高，可能存在惊恐障碍倾向</li>';
      if (generalScore >= 9) factorAnalysis += '<li>⚠️ 广泛性焦虑因子分较高，可能存在广泛性焦虑倾向</li>';
      if (separationScore >= 5) factorAnalysis += '<li>⚠️ 分离性焦虑因子分较高，可能存在分离焦虑倾向</li>';
      if (socialScore >= 8) factorAnalysis += '<li>⚠️ 社交恐怖因子分较高，可能存在社交焦虑倾向</li>';
      if (schoolScore >= 3) factorAnalysis += '<li>⚠️ 学校恐怖因子分较高，可能存在学校焦虑倾向</li>';
      if (panicScore < 7 && generalScore < 9 && separationScore < 5 && socialScore < 8 && schoolScore < 3) {
        factorAnalysis += '<li>✅ 各因子分均在正常范围内</li>';
      }
      factorAnalysis += '</ul></div>';
      
      interpretation.innerHTML = `
        <p class="interpretation-text ${interpretationClass}">${interpretationText}</p>
        ${factorAnalysis}
      `;
      resultDiv.style.display = 'block';
      
      // 滚动到结果区域
      resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      // 保存评估结果
      this.saveAnxietyScaleResult(totalScore, interpretationText, {
        panic: panicScore,
        general: generalScore,
        separation: separationScore,
        social: socialScore,
        school: schoolScore
      });
    }
  }

  // 保存焦虑量表结果
  async saveAnxietyScaleResult(score, interpretation, factors) {
    const result = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('zh-CN'),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      score: score,
      interpretation: interpretation,
      factors: factors
    };

    // 保存到后端
    try {
      const response = await window.authService.createAssessment({
        assessment_type: 'anxiety',
        score: score,
        level: interpretation,
        details: JSON.stringify(result)
      });

      // 检查是否异常，显示警告弹窗
      if (response && response.is_abnormal) {
        this.showAbnormalAlert('anxiety', score, interpretation, response.alert_level);
      }
    } catch (error) {
      console.error('保存焦虑量表结果失败:', error);
    }
  }

  // 计算抑郁量表得分
  calculateDepressionScore() {
    const form = this.container.querySelector('#depression-scale-table');
    if (!form) return;
    
    // 检查是否所有题目都已回答
    const allInputs = form.querySelectorAll('input[type="radio"]');
    const checkedInputs = form.querySelectorAll('input[type="radio"]:checked');
    
    if (checkedInputs.length < 18) {
      if (typeof Notification !== 'undefined' && Notification.show) {
        Notification.show('请完成所有题目后再计算得分 📝', 'warning');
      } else {
        alert('请完成所有题目后再计算得分');
      }
      return;
    }
    
    // 计算总分
    let totalScore = 0;
    checkedInputs.forEach(input => {
      totalScore += parseInt(input.dataset.score);
    });
    
    // 显示结果
    const resultDiv = this.container.querySelector('#scale-result');
    const scoreValue = this.container.querySelector('#total-score');
    const interpretation = this.container.querySelector('#result-interpretation');
    
    if (resultDiv && scoreValue && interpretation) {
      scoreValue.textContent = totalScore;
      
      // 根据得分给出解释
      let interpretationText = '';
      let interpretationClass = '';
      
      if (totalScore <= 15) {
        interpretationText = '✅ 正常范围：孩子的情绪状态良好，没有明显的抑郁倾向。';
        interpretationClass = 'normal';
      } else if (totalScore <= 20) {
        interpretationText = '⚠️ 轻度抑郁：孩子可能存在轻度的情绪问题，建议关注并给予更多陪伴和支持。';
        interpretationClass = 'mild';
      } else if (totalScore <= 25) {
        interpretationText = '⚠️ 中度抑郁：孩子的情绪问题较为明显，建议寻求专业心理咨询师的帮助。';
        interpretationClass = 'moderate';
      } else {
        interpretationText = '🚨 重度抑郁：孩子的情绪问题严重，强烈建议立即寻求专业医生或心理治疗师的帮助。';
        interpretationClass = 'severe';
      }
      
      interpretation.innerHTML = `<p class="interpretation-text ${interpretationClass}">${interpretationText}</p>`;
      resultDiv.style.display = 'block';
      
      // 滚动到结果区域
      resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      // 保存评估结果
      this.saveDepressionScaleResult(totalScore, interpretationText);
    }
  }

  // 保存抑郁量表结果
  async saveDepressionScaleResult(score, interpretation) {
    const result = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('zh-CN'),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      score: score,
      interpretation: interpretation
    };

    // 保存到后端
    try {
      const response = await window.authService.createAssessment({
        assessment_type: 'depression',
        score: score,
        level: interpretation,
        details: JSON.stringify(result)
      });

      // 检查是否异常，显示警告弹窗
      if (response && response.is_abnormal) {
        this.showAbnormalAlert('depression', score, interpretation, response.alert_level);
      }
    } catch (error) {
      console.error('保存抑郁量表结果失败:', error);
    }
  }

  // 显示异常警告弹窗
  showAbnormalAlert(type, score, interpretation, alertLevel) {
    // 根据量表类型获取名称和建议
    const scaleInfo = {
      depression: {
        name: '抑郁量表',
        threshold: 15,
        getAdvice: (score) => {
          if (score > 25) {
            return '孩子的情绪问题严重，强烈建议立即寻求专业医生或心理治疗师的帮助。';
          } else if (score > 20) {
            return '孩子的情绪问题较为明显，建议寻求专业心理咨询师的帮助。';
          } else {
            return '孩子可能存在轻度的情绪问题，建议关注并给予更多陪伴和支持。';
          }
        }
      },
      anxiety: {
        name: '焦虑量表',
        threshold: 23,
        getAdvice: (score) => {
          if (score >= 40) {
            return '孩子的焦虑问题严重，强烈建议立即寻求专业医生或心理治疗师的帮助。';
          } else if (score >= 30) {
            return '孩子的焦虑水平较高，建议寻求专业心理咨询师的帮助。';
          } else {
            return '孩子可能存在轻度焦虑倾向，建议关注并给予更多情感支持。';
          }
        }
      },
      pain: {
        name: '疼痛量表',
        threshold: 4,
        getAdvice: (score) => {
          if (score >= 10) {
            return '孩子疼痛剧烈，请立即就医处理！';
          } else if (score >= 8) {
            return '孩子疼痛严重，建议立即采取止痛措施或就医。';
          } else if (score >= 6) {
            return '孩子疼痛较为明显，建议采取适当的缓解措施。';
          } else {
            return '孩子有明显的不适感，建议给予关注和安慰。';
          }
        }
      }
    };

    const info = scaleInfo[type];
    if (!info) return;

    const advice = info.getAdvice(score);
    const isDanger = alertLevel === 'danger';

    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal abnormal-alert-modal ${isDanger ? 'danger' : 'warning'}">
        <div class="alert-header">
          <span class="alert-icon">${isDanger ? '🚨' : '⚠️'}</span>
          <h3>测评结果提醒</h3>
        </div>
        <div class="alert-body">
          <p class="alert-message">
            您孩子的${info.name}得分为 <strong class="score-highlight">${score}</strong> 分，
            分数偏高，属于"${interpretation.replace(/[⚠️🚨✅]/g, '').trim()}"。
          </p>
          <div class="alert-advice">
            <h4>💡 建议：</h4>
            <p>${advice}</p>
          </div>
          <p class="alert-notice">
            我们已将此结果通知您的医生，医生会及时关注孩子的情况。
          </p>
        </div>
        <div class="alert-footer">
          <button class="btn btn-primary" id="close-abnormal-alert">我已了解</button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    // 关闭按钮
    dialog.querySelector('#close-abnormal-alert').addEventListener('click', () => {
      dialog.remove();
    });

    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        dialog.remove();
      }
    });
  }

  // 显示抑郁量表测试记录
  async showDepressionRecords() {
    let results = [];
    try {
      const response = await window.authService.getAssessments('depression');
      results = (response.data || []).map(r => {
        const details = r.details ? JSON.parse(r.details) : {};
        return {
          id: r.id,
          timestamp: new Date(r.created_at).getTime(),
          date: new Date(r.created_at).toLocaleDateString('zh-CN'),
          time: new Date(r.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          score: r.score,
          interpretation: r.level
        };
      });
    } catch (error) {
      console.error('获取抑郁量表记录失败:', error);
    }

    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal records-dialog">
        <div class="modal-header">
          <h3>📋 抑郁量表测试记录</h3>
          <button class="close-btn" id="close-records">✕</button>
        </div>
        <div class="modal-body">
          ${results.length > 0 ? this.renderDepressionRecordsList(results) : '<p class="empty-message">暂无测试记录</p>'}
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    // 绑定关闭事件
    dialog.querySelector('#close-records').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });

    // 绑定删除事件
    dialog.querySelectorAll('.delete-record-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        this.deleteDepressionRecord(id);
        document.body.removeChild(dialog);
        this.showDepressionRecords(); // 重新打开对话框
      });
    });
  }

  // 渲染抑郁量表记录列表
  renderDepressionRecordsList(results) {
    return `
      <div class="records-list">
        ${results.map(result => `
          <div class="record-item">
            <div class="record-header">
              <div class="record-date">
                <span class="date-text">${result.date}</span>
                <span class="time-text">${result.time}</span>
              </div>
              <button class="delete-record-btn" data-id="${result.id}" title="删除记录">🗑️</button>
            </div>
            <div class="record-score">
              <span class="score-label">总分：</span>
              <span class="score-value ${this.getScoreClass(result.score)}">${result.score}</span>
              <span class="score-unit">分</span>
            </div>
            <div class="record-interpretation">
              ${result.interpretation}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 根据分数获取样式类名
  getScoreClass(score) {
    if (score <= 15) return 'score-normal';
    if (score <= 20) return 'score-mild';
    if (score <= 25) return 'score-moderate';
    return 'score-severe';
  }

  // 删除抑郁量表记录
  async deleteDepressionRecord(id) {
    try {
      await window.authService.deleteAssessment(id);
      if (typeof Notification !== 'undefined' && Notification.show) {
        Notification.show('记录已删除', 'success');
      }
    } catch (error) {
      console.error('删除记录失败:', error);
    }
  }

  // 显示焦虑量表测试记录
  async showAnxietyRecords() {
    let results = [];
    try {
      const response = await window.authService.getAssessments('anxiety');
      results = (response.data || []).map(r => {
        const details = r.details ? JSON.parse(r.details) : {};
        return {
          id: r.id,
          timestamp: new Date(r.created_at).getTime(),
          date: new Date(r.created_at).toLocaleDateString('zh-CN'),
          time: new Date(r.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          score: r.score,
          interpretation: r.level,
          factors: details.factors
        };
      });
    } catch (error) {
      console.error('获取焦虑量表记录失败:', error);
    }

    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal records-dialog">
        <div class="modal-header">
          <h3>📋 焦虑量表测试记录</h3>
          <button class="close-btn" id="close-anxiety-records">✕</button>
        </div>
        <div class="modal-body">
          ${results.length > 0 ? this.renderAnxietyRecordsList(results) : '<p class="empty-message">暂无测试记录</p>'}
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    dialog.querySelector('#close-anxiety-records').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });

    dialog.querySelectorAll('.delete-record-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        await this.deleteAnxietyRecord(id);
        document.body.removeChild(dialog);
        this.showAnxietyRecords();
      });
    });
  }

  // 渲染焦虑量表记录列表
  renderAnxietyRecordsList(results) {
    return `
      <div class="records-list">
        ${results.map(result => `
          <div class="record-item">
            <div class="record-header">
              <div class="record-date">
                <span class="date-text">${result.date}</span>
                <span class="time-text">${result.time}</span>
              </div>
              <button class="delete-record-btn" data-id="${result.id}" title="删除记录">🗑️</button>
            </div>
            <div class="record-score">
              <span class="score-label">总分：</span>
              <span class="score-value ${this.getAnxietyScoreClass(result.score)}">${result.score}</span>
              <span class="score-unit">分</span>
            </div>
            <div class="record-interpretation">
              ${result.interpretation}
            </div>
            ${result.factors ? `
              <div class="record-factors">
                <div class="factor-item">惊恐: ${result.factors.panic}分</div>
                <div class="factor-item">广泛性: ${result.factors.general}分</div>
                <div class="factor-item">分离性: ${result.factors.separation}分</div>
                <div class="factor-item">社交: ${result.factors.social}分</div>
                <div class="factor-item">学校: ${result.factors.school}分</div>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  // 根据焦虑分数获取样式类名
  getAnxietyScoreClass(score) {
    if (score < 23) return 'score-normal';
    if (score < 30) return 'score-mild';
    if (score < 40) return 'score-moderate';
    return 'score-severe';
  }

  // 删除焦虑量表记录
  async deleteAnxietyRecord(id) {
    try {
      await window.authService.deleteAssessment(id);
      if (typeof Notification !== 'undefined' && Notification.show) {
        Notification.show('记录已删除', 'success');
      }
    } catch (error) {
      console.error('删除记录失败:', error);
    }
  }

  // 显示疼痛评估记录
  async showPainRecords() {
    let results = [];
    try {
      const response = await window.authService.getAssessments('pain');
      results = (response.data || []).map(r => {
        const details = r.details ? JSON.parse(r.details) : {};
        return {
          id: r.id,
          timestamp: new Date(r.created_at).getTime(),
          date: new Date(r.created_at).toLocaleDateString('zh-CN'),
          time: new Date(r.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          score: r.score,
          interpretation: r.level
        };
      });
    } catch (error) {
      console.error('获取疼痛评估记录失败:', error);
    }

    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal records-dialog">
        <div class="modal-header">
          <h3>📋 疼痛评估记录</h3>
          <button class="close-btn" id="close-pain-records">✕</button>
        </div>
        <div class="modal-body">
          ${results.length > 0 ? this.renderPainRecordsList(results) : '<p class="empty-message">暂无评估记录</p>'}
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    dialog.querySelector('#close-pain-records').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });
    
    dialog.querySelectorAll('.delete-record-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        await this.deletePainRecord(id);
        document.body.removeChild(dialog);
        this.showPainRecords();
      });
    });
  }

  // 渲染疼痛评估记录列表
  renderPainRecordsList(results) {
    return `
      <div class="records-list">
        ${results.map(result => `
          <div class="record-item">
            <div class="record-header">
              <div class="record-date">
                <span class="date-text">${result.date}</span>
                <span class="time-text">${result.time}</span>
              </div>
              <button class="delete-record-btn" data-id="${result.id}" title="删除记录">🗑️</button>
            </div>
            <div class="record-score">
              <span class="score-label">疼痛评分：</span>
              <span class="score-value ${this.getPainScoreClass(result.score)}">${result.score}</span>
              <span class="score-unit">分</span>
            </div>
            <div class="record-interpretation">
              ${result.interpretation}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 根据疼痛分数获取样式类名
  getPainScoreClass(score) {
    if (score <= 2) return 'score-normal';
    if (score <= 6) return 'score-mild';
    if (score <= 10) return 'score-moderate';
    return 'score-severe';
  }

  // 删除疼痛评估记录
  async deletePainRecord(id) {
    try {
      await window.authService.deleteAssessment(id);
      if (typeof Notification !== 'undefined' && Notification.show) {
        Notification.show('记录已删除', 'success');
      }
    } catch (error) {
      console.error('删除记录失败:', error);
    }
  }

  // 显示情绪记录列表
  async showEmotionRecordsList() {
    let records = [];
    try {
      const response = await window.authService.getEmotions();
      records = response.data || [];
    } catch (error) {
      console.error('获取情绪记录失败:', error);
    }
    
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal records-dialog">
        <div class="modal-header">
          <h3>📋 情绪记录列表</h3>
          <button class="close-btn" id="close-emotion-records">✕</button>
        </div>
        <div class="modal-body">
          ${records.length > 0 ? this.renderEmotionRecordsListContent(records) : '<p class="empty-message">暂无情绪记录</p>'}
        </div>
      </div>
    `;
    
    document.body.appendChild(dialog);
    
    dialog.querySelector('#close-emotion-records').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });
    
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });
    
    dialog.querySelectorAll('.delete-record-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        this.deleteEmotionRecord(id);
        document.body.removeChild(dialog);
        this.showEmotionRecordsList();
      });
    });
  }

  // 渲染情绪记录列表内容
  renderEmotionRecordsListContent(records) {
    return `
      <div class="records-list">
        ${records.map(record => `
          <div class="record-item">
            <div class="record-header">
              <div class="record-date">
                <span class="date-text">${record.date}</span>
                <span class="time-text">${record.time}</span>
              </div>
              <button class="delete-record-btn" data-id="${record.id}" title="删除记录">🗑️</button>
            </div>
            <div class="emotion-info">
              <span class="emotion-emoji">${record.emoji || this.getEmotionEmoji(record.emotion)}</span>
              <span class="emotion-name">${record.emotion}</span>
              <span class="emotion-intensity">强度: ${'⭐'.repeat(record.intensity || record.score)}</span>
            </div>
            ${record.note ? `<div class="emotion-note">${record.note}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  // 显示添加情绪对话框
  showAddEmotionDialog() {
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal emotion-dialog">
        <h3>记录今天的情绪</h3>
        <form id="emotion-form">
          <div class="form-group">
            <label>选择情绪:</label>
            <div class="emotion-options">
              <label class="emotion-option">
                <input type="radio" name="emotion" value="开心|😊" required>
                <span>😊 开心</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="兴奋|🤩">
                <span>🤩 兴奋</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="平静|😌">
                <span>😌 平静</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="难过|😢">
                <span>😢 难过</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="生气|😠">
                <span>😠 生气</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="害怕|😰">
                <span>😰 害怕</span>
              </label>
            </div>
          </div>
          <div class="form-group">
            <label>情绪强度:</label>
            <div class="star-rating">
              <span class="star" data-value="1">⭐</span>
              <span class="star" data-value="2">⭐</span>
              <span class="star" data-value="3">⭐</span>
              <span class="star" data-value="4">⭐</span>
              <span class="star" data-value="5">⭐</span>
            </div>
            <input type="hidden" name="intensity" value="3">
          </div>
          <div class="form-group">
            <label>备注 (可选):</label>
            <textarea name="note" rows="3" placeholder="今天发生了什么呢?"></textarea>
          </div>
          <div class="dialog-actions">
            <button type="submit" class="btn btn-primary">💾 保存</button>
            <button type="button" class="btn btn-secondary" id="cancel-emotion">❌ 取消</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(dialog);

    // 星星评分点击事件
    const stars = dialog.querySelectorAll('.star');
    const intensityInput = dialog.querySelector('input[name="intensity"]');
    
    // 初始化默认选中3颗星
    updateStars(3);
    
    stars.forEach(star => {
      // 点击事件
      star.addEventListener('click', () => {
        const value = parseInt(star.dataset.value);
        intensityInput.value = value;
        updateStars(value);
        
        // 添加点击反馈音效(如果需要)
        star.style.animation = 'none';
        setTimeout(() => {
          star.style.animation = '';
        }, 10);
      });
      
      // 鼠标悬停效果
      star.addEventListener('mouseenter', () => {
        const value = parseInt(star.dataset.value);
        highlightStars(value);
      });
    });
    
    // 鼠标离开星星区域时恢复到当前选中状态
    const starRating = dialog.querySelector('.star-rating');
    starRating.addEventListener('mouseleave', () => {
      updateStars(parseInt(intensityInput.value));
    });
    
    // 更新星星显示(选中状态)
    function updateStars(value) {
      stars.forEach((star, index) => {
        star.classList.remove('active', 'inactive', 'hover');
        if (index < value) {
          star.classList.add('active');
        } else {
          star.classList.add('inactive');
        }
      });
    }
    
    // 高亮星星(悬停效果)
    function highlightStars(value) {
      stars.forEach((star, index) => {
        star.classList.remove('hover');
        if (index < value) {
          star.classList.add('hover');
        }
      });
    }

    // 表单提交
    const form = dialog.querySelector('#emotion-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const [emotion, emoji] = formData.get('emotion').split('|');
      const intensity = parseInt(formData.get('intensity'));
      const note = formData.get('note');

      this.saveEmotionRecord({ emotion, emoji, intensity, note });
      
      // 添加关闭动画
      const modalContent = dialog.querySelector('.modal');
      modalContent.style.animation = 'bounceOut 0.3s ease';
      setTimeout(() => {
        document.body.removeChild(dialog);
      }, 300);
    });

    // 取消按钮
    dialog.querySelector('#cancel-emotion').addEventListener('click', () => {
      const modalContent = dialog.querySelector('.modal');
      modalContent.style.animation = 'bounceOut 0.3s ease';
      setTimeout(() => {
        document.body.removeChild(dialog);
      }, 300);
    });

    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        const modalContent = dialog.querySelector('.modal');
        modalContent.style.animation = 'bounceOut 0.3s ease';
        setTimeout(() => {
          document.body.removeChild(dialog);
        }, 300);
      }
    });
  }

  // 获取情绪记录
  async getEmotionRecords() {
    try {
      const response = await window.authService.getEmotions();
      return response.data || [];
    } catch (error) {
      console.error('获取情绪记录失败:', error);
      return [];
    }
  }

  // 保存情绪记录
  async saveEmotionRecord(record) {
    const now = new Date();
    const newRecord = {
      emotion: record.emotion,
      score: record.intensity || 5,
      note: record.note || '',
      date: now.toLocaleDateString('zh-CN')
    };

    try {
      await window.authService.createEmotion(newRecord);
    } catch (error) {
      console.error('保存情绪记录失败:', error);
    }

    // 重新加载数据
    await this.loadEmotionData();

    // 刷新显示
    const grid = this.container.querySelector('#emotion-cards-grid');
    if (grid) {
      grid.innerHTML = this.renderEmotionCardsWithData(this.emotionRecords);
    }

    // 刷新日历
    this.renderEmotionCalendar();

    // 刷新趋势图
    this.renderEmotionChart();

    // 显示提示
    if (typeof Notification !== 'undefined' && Notification.show) {
      Notification.show('情绪记录已保存! 💝', 'success');
    }
  }

  // 删除情绪记录
  async deleteEmotionRecord(id) {
    if (!confirm('确定要删除这条情绪记录吗?')) return;

    try {
      await window.authService.deleteEmotion(id);
    } catch (error) {
      console.error('删除情绪记录失败:', error);
    }

    // 重新加载数据
    await this.loadEmotionData();

    // 刷新显示
    const grid = this.container.querySelector('#emotion-cards-grid');
    if (grid) {
      grid.innerHTML = this.renderEmotionCardsWithData(this.emotionRecords);
    }

    // 刷新日历
    this.renderEmotionCalendar();

    // 刷新趋势图
    this.renderEmotionChart();
  }

  // 渲染情绪趋势图
  renderEmotionChart() {
    const canvas = this.container.querySelector('#emotion-chart');
    if (!canvas) return;
    
    // 设置高分辨率画布以提高清晰度
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.scale(dpr, dpr);
    
    // 使用CSS尺寸
    const width = rect.width;
    const height = rect.height;

    // 使用缓存的情绪记录数据
    const allRecords = this.emotionRecords;
    
    // 根据模式过滤数据
    let records = [];
    if (this.chartViewMode === 'today') {
      // 当天：显示所有今天的情绪记录
      const today = new Date().toLocaleDateString('zh-CN');
      records = allRecords.filter(r => r.date === today);
    } else {
      // 本周：显示本周所有的情绪记录（包括首页和临床页面记录的）
      const now = new Date();
      const weekStart = new Date(now);
      const currentDay = now.getDay();
      const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
      weekStart.setDate(now.getDate() + mondayOffset);
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      records = allRecords.filter(r => {
        const recordDate = new Date(r.timestamp);
        return recordDate >= weekStart && recordDate <= weekEnd;
      });
    }
    
    // 如果没有记录，显示空状态
    if (records.length === 0) {
      ctx.fillStyle = '#999';
      ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      const emptyText = this.chartViewMode === 'today' ? '今天还没有情绪记录哦' : '本周还没有情绪记录哦';
      ctx.fillText(emptyText, width / 2, height / 2);
      return;
    }
    
    // 情绪到数值的映射（开心最高，难过最低）
    const emotionValues = {
      '开心': 5,
      '兴奋': 4.5,
      '平静': 3,
      '害怕': 2,
      '生气': 1.5,
      '难过': 1
    };
    
    // 准备数据（按时间排序）
    const sortedRecords = [...records].sort((a, b) => a.timestamp - b.timestamp);
    
    // 提取数据点
    const dataPoints = sortedRecords.map(record => ({
      time: record.time || this.formatTime(record.created_at),
      date: record.date || this.formatDate(record.created_at),
      value: emotionValues[record.emotion] || 3,
      emotion: record.emotion,
      emoji: record.emoji || this.getEmotionEmoji(record.emotion)
    }));
    
    // 画布设置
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
      
      // 绘制网格线
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
      
      // 绘制Y轴标签
      ctx.fillText(yLabels[index], padding.left - 15, y);
    });
    
    // 绘制X轴
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.stroke();
    
    // 绘制Y轴
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + chartHeight);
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
    
    // 绘制折线和阴影区域
    if (dataPoints.length > 0) {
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
      
      // 绘制折线
      ctx.strokeStyle = '#FF69B4';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      
      dataPoints.forEach((point, index) => {
        const x = padding.left + (index / (dataPoints.length - 1 || 1)) * chartWidth;
        const y = padding.top + chartHeight - ((point.value - 1) / 4) * chartHeight;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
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
        
        // 绘制X轴标签（日期和时间）
        ctx.font = '11px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#666';
        ctx.textBaseline = 'top';
        ctx.save();
        ctx.translate(x, padding.top + chartHeight + 10);
        ctx.rotate(-Math.PI / 4);
        ctx.textAlign = 'right';
        let dateLabel;
        if (this.chartViewMode === 'today') {
          // 当天模式：只显示时间
          dateLabel = point.time;
        } else {
          // 本周模式：显示日期
          dateLabel = point.date.split('/').slice(1).join('/');
        }
        ctx.fillText(dateLabel, 0, 0);
        ctx.restore();
      });
    }
  }

  // 渲染情绪日历
  renderEmotionCalendar() {
    const calendar = this.container.querySelector('#emotion-calendar');
    const yearInput = this.container.querySelector('#year-input');
    const monthInput = this.container.querySelector('#month-input');
    const dayInput = this.container.querySelector('#day-input');
    if (!calendar) return;

    // 使用缓存的情绪记录数据
    const records = this.emotionRecords;
    
    // 更新输入框显示
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const day = this.currentDate.getDate();
    if (yearInput) yearInput.value = year;
    if (monthInput) monthInput.value = month + 1;
    if (dayInput) dayInput.value = day;

    // 获取当前日期所在周的7天
    const currentDay = this.currentDate.getDay(); // 0=周日, 1=周一, ...
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay; // 计算到周一的偏移
    
    const weekDays = [];
    const today = new Date();
    const todayStr = today.toLocaleDateString('zh-CN');
    
    // 生成本周7天(周一到周日)
    for (let i = 0; i < 7; i++) {
      const date = new Date(this.currentDate);
      date.setDate(this.currentDate.getDate() + mondayOffset + i);
      const dateStr = date.toLocaleDateString('zh-CN');

      // 获取该日期的所有情绪记录
      const allDayRecords = records.filter(r => r.date === dateStr);

      // 显示该日期的最新一条情绪记录（无论来源）
      const displayRecords = allDayRecords.length > 0 ? [allDayRecords[0]] : [];

      weekDays.push({
        day: date.getDate(),
        date: dateStr,
        weekday: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()],
        isToday: dateStr === todayStr,
        displayRecords: displayRecords, // 日历上显示的记录
        allRecords: allDayRecords // 所有记录(用于弹窗)
      });
    }

    // 渲染一周日历
    calendar.innerHTML = `
      <div class="week-calendar">
        ${weekDays.map(dayData => `
          <div class="week-day ${dayData.isToday ? 'today' : ''} ${dayData.allRecords.length > 0 ? 'has-records' : ''}" 
               data-date="${dayData.date}"
               title="${dayData.date}${dayData.allRecords.length > 0 ? '\n点击查看 ' + dayData.allRecords.length + ' 条情绪记录' : ''}">
            <div class="week-day-header">
              <div class="weekday-label">周${dayData.weekday}</div>
              <div class="day-number">${dayData.day}</div>
            </div>
            <div class="day-emotions">
              ${dayData.displayRecords.length > 0 ? 
                `<span class="day-emoji">${dayData.displayRecords[0].emoji || this.getEmotionEmoji(dayData.displayRecords[0].emotion)}</span>`
                : '<span class="no-emotion">-</span>'}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    
    // 添加日期点击事件(有记录的日期都可以点击查看详情)
    calendar.querySelectorAll('.week-day.has-records').forEach(dayEl => {
      dayEl.addEventListener('click', () => {
        const date = dayEl.dataset.date;
        this.showDayEmotions(date);
      });
    });
  }
  
  // 显示某一天的情绪详情
  showDayEmotions(date) {
    // 使用缓存的情绪记录数据
    const records = this.emotionRecords.filter(r => r.date === date);
    if (records.length === 0) return;

    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal day-emotions-modal">
        <h3>${date} 的情绪记录</h3>
        <div class="day-emotions-list">
          ${records.map(record => `
            <div class="emotion-detail-card">
              <div class="emotion-header">
                <span class="emotion-emoji-large">${record.emoji || this.getEmotionEmoji(record.emotion)}</span>
                <div class="emotion-info">
                  <span class="emotion-name">${record.emotion}</span>
                  <span class="emotion-time">${record.time}</span>
                </div>
              </div>
              <div class="emotion-intensity">
                ${this.renderIntensityStars(record.intensity || record.score)}
              </div>
              ${record.note ? `<p class="emotion-note">${record.note}</p>` : ''}
            </div>
          `).join('')}
        </div>
        <div class="dialog-actions" style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
          <button class="btn btn-secondary" id="close-day-emotions">关闭</button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    // 关闭按钮
    dialog.querySelector('#close-day-emotions').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });
  }

  // 提交评估
  async submitAssessment(form) {
    const formData = new FormData(form);
    const assessment = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('zh-CN'),
      answers: {}
    };

    // 收集答案
    for (let [key, value] of formData.entries()) {
      if (!assessment.answers[key]) {
        assessment.answers[key] = [];
      }
      assessment.answers[key].push(value);
    }

    // 保存评估结果到后端
    try {
      await window.authService.createAssessment({
        assessment_type: 'general',
        score: 0,
        level: '已提交',
        details: JSON.stringify(assessment)
      });
    } catch (error) {
      console.error('保存评估结果失败:', error);
    }

    // 显示成功提示
    if (typeof Notification !== 'undefined' && Notification.show) {
      Notification.show('评估已提交! 感谢你的配合 🎉', 'success');
    }

    // 清空表单
    form.reset();
  }

  // 销毁页面
  destroy() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

// 导出供其他模块使用
window.ClinicalPage = ClinicalPage;
export { ClinicalPage };
