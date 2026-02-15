// 临床支持页面 - 完整功能实现
class ClinicalPage {
  constructor(container, params = {}) {
    this.container = container;
    this.params = params;
    this.currentAssessment = null;
  }

  // 渲染页面
  render() {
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
          <button class="quick-action-btn" id="view-videos-btn">
            <span class="action-icon">🎬</span>
            <span class="action-text">医疗视频</span>
          </button>
        </section>

        <!-- 情绪日历 -->
        <section class="emotion-calendar-section">
          <h2>📅 情绪日历</h2>
          <p class="section-description">查看最近的情绪变化趋势</p>
          <div id="emotion-calendar" class="emotion-calendar"></div>
        </section>

        <!-- 患儿情绪档案部分 -->
        <section class="emotion-profile-section">
          <h2>💝 情绪档案</h2>
          <p class="section-description">记录和追踪患儿的情绪变化</p>
          
          <div class="emotion-cards-grid" id="emotion-cards-grid">
            ${this.renderEmotionCards()}
          </div>
        </section>

        <!-- 医疗场景视频库 -->
        <section class="medical-videos-section">
          <h2>🎬 医疗场景视频</h2>
          <p class="section-description">通过视频了解各种医疗过程,减少恐惧</p>
          <div class="medical-videos-grid" id="medical-videos-grid">
            ${this.renderMedicalVideos()}
          </div>
        </section>

        <!-- 标准化评估工具部分 -->
        <section class="assessment-section">
          <h2>📋 心理评估</h2>
          <p class="section-description">了解患儿的心理状态和需求</p>
          
          <div class="assessment-form" id="assessment-form">
            ${this.renderAssessmentForm()}
          </div>
        </section>
      </div>
    `;

    // 绑定事件
    this.bindEvents();
    // 渲染情绪日历
    this.renderEmotionCalendar();
  }

  // 渲染情绪记录卡片
  renderEmotionCards() {
    const emotions = this.getEmotionRecords();
    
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

    return emotions.map(emotion => `
      <div class="emotion-card" data-id="${emotion.id}">
        <div class="emotion-header">
          <span class="emotion-emoji">${emotion.emoji}</span>
          <span class="emotion-name">${emotion.emotion}</span>
          <button class="delete-emotion-btn" data-id="${emotion.id}" title="删除">×</button>
        </div>
        <div class="emotion-datetime">
          <span class="emotion-date">${emotion.date}</span>
          <span class="emotion-time">${emotion.time}</span>
        </div>
        <div class="emotion-intensity">
          <span class="intensity-label">情绪强度:</span>
          <div class="intensity-bar">
            ${this.renderIntensityStars(emotion.intensity)}
          </div>
        </div>
        <p class="emotion-note">${emotion.note || '无备注'}</p>
      </div>
    `).join('');
  }

  // 渲染情绪强度星星
  renderIntensityStars(intensity) {
    let stars = '';
    for (let i = 0; i < 5; i++) {
      stars += i < intensity ? '⭐' : '☆';
    }
    return stars;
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

  // 渲染医疗场景视频
  renderMedicalVideos() {
    const videos = [
      { name: '抽血', file: '抽血.mp4', icon: '💉' },
      { name: '打疫苗', file: '打疫苗.mp4', icon: '💉' },
      { name: '儿童B超', file: '儿童B超.mp4', icon: '🔍' },
      { name: '肺部听诊', file: '肺部听诊.MP4', icon: '🩺' },
      { name: '腹部触诊', file: '腹部触诊.mp4', icon: '👨‍⚕️' },
      { name: '静脉输液', file: '静脉输液.mp4', icon: '💧' },
      { name: '口服药物', file: '口服药物.mp4', icon: '💊' },
      { name: '伤口消毒包扎', file: '伤口的消毒与包扎.mp4', icon: '🩹' },
      { name: '雾化吸入', file: '雾化吸入.MP4', icon: '😷' },
      { name: '心电图检查', file: '心电图检查.mp4', icon: '❤️' },
      { name: '咽喉检查', file: '咽喉检查.mp4', icon: '👄' },
      { name: '振动排痰', file: '振动排痰.mp4', icon: '🫁' }
    ];

    return videos.map(video => `
      <div class="medical-video-card" data-video="${video.file}">
        <div class="video-icon">${video.icon}</div>
        <div class="video-name">${video.name}</div>
        <div class="video-play-btn">▶️ 播放</div>
      </div>
    `).join('');
  }

  // 绑定事件
  bindEvents() {
    // 添加情绪记录按钮
    const addEmotionBtn = this.container.querySelector('#add-emotion-btn');
    if (addEmotionBtn) {
      addEmotionBtn.addEventListener('click', () => this.showAddEmotionDialog());
    }

    // 开始评估按钮
    const startAssessmentBtn = this.container.querySelector('#start-assessment-btn');
    if (startAssessmentBtn) {
      startAssessmentBtn.addEventListener('click', () => {
        const assessmentSection = this.container.querySelector('.assessment-section');
        if (assessmentSection) {
          assessmentSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // 查看视频按钮
    const viewVideosBtn = this.container.querySelector('#view-videos-btn');
    if (viewVideosBtn) {
      viewVideosBtn.addEventListener('click', () => {
        const videosSection = this.container.querySelector('.medical-videos-section');
        if (videosSection) {
          videosSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // 删除情绪记录
    this.container.addEventListener('click', (e) => {
      if (e.target.classList.contains('delete-emotion-btn')) {
        const id = e.target.dataset.id;
        this.deleteEmotionRecord(id);
      }
    });

    // 医疗视频点击
    this.container.addEventListener('click', (e) => {
      const videoCard = e.target.closest('.medical-video-card');
      if (videoCard) {
        const videoFile = videoCard.dataset.video;
        this.playMedicalVideo(videoFile);
      }
    });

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
            <label>情绪强度 (1-5):</label>
            <input type="range" name="intensity" min="1" max="5" value="3" class="intensity-slider">
            <div class="intensity-display">⭐⭐⭐</div>
          </div>
          <div class="form-group">
            <label>备注 (可选):</label>
            <textarea name="note" rows="3" placeholder="今天发生了什么呢?"></textarea>
          </div>
          <div class="dialog-actions">
            <button type="submit" class="btn btn-primary">保存</button>
            <button type="button" class="btn btn-secondary" id="cancel-emotion">取消</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(dialog);

    // 强度滑块事件
    const slider = dialog.querySelector('.intensity-slider');
    const display = dialog.querySelector('.intensity-display');
    slider.addEventListener('input', (e) => {
      const value = parseInt(e.target.value);
      display.textContent = '⭐'.repeat(value);
    });

    // 表单提交
    const form = dialog.querySelector('#emotion-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const [emotion, emoji] = formData.get('emotion').split('|');
      const intensity = parseInt(formData.get('intensity'));
      const note = formData.get('note');

      this.saveEmotionRecord({ emotion, emoji, intensity, note });
      document.body.removeChild(dialog);
    });

    // 取消按钮
    dialog.querySelector('#cancel-emotion').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });
  }

  // 获取情绪记录
  getEmotionRecords() {
    const data = localStorage.getItem('emotion_records');
    return data ? JSON.parse(data) : [];
  }

  // 保存情绪记录
  saveEmotionRecord(record) {
    const records = this.getEmotionRecords();
    const now = new Date();
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      date: now.toLocaleDateString('zh-CN'),
      time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      timestamp: now.getTime()
    };

    records.unshift(newRecord);
    localStorage.setItem('emotion_records', JSON.stringify(records));

    // 刷新显示
    const grid = this.container.querySelector('#emotion-cards-grid');
    if (grid) {
      grid.innerHTML = this.renderEmotionCards();
    }

    // 刷新日历
    this.renderEmotionCalendar();

    // 显示提示
    if (typeof Notification !== 'undefined' && Notification.show) {
      Notification.show('情绪记录已保存! 💝', 'success');
    }
  }

  // 删除情绪记录
  deleteEmotionRecord(id) {
    if (!confirm('确定要删除这条情绪记录吗?')) return;

    const records = this.getEmotionRecords();
    const filtered = records.filter(r => r.id !== id);
    localStorage.setItem('emotion_records', JSON.stringify(filtered));

    // 刷新显示
    const grid = this.container.querySelector('#emotion-cards-grid');
    if (grid) {
      grid.innerHTML = this.renderEmotionCards();
    }

    // 刷新日历
    this.renderEmotionCalendar();
  }

  // 渲染情绪日历
  renderEmotionCalendar() {
    const calendar = this.container.querySelector('#emotion-calendar');
    if (!calendar) return;

    const records = this.getEmotionRecords();
    const last7Days = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('zh-CN');
      const dayRecords = records.filter(r => r.date === dateStr);
      
      last7Days.push({
        date: dateStr,
        day: date.toLocaleDateString('zh-CN', { weekday: 'short' }),
        records: dayRecords
      });
    }

    calendar.innerHTML = last7Days.map(day => `
      <div class="calendar-day ${day.records.length > 0 ? 'has-records' : ''}">
        <div class="day-label">${day.day}</div>
        <div class="day-emotions">
          ${day.records.length > 0 ? day.records.map(r => `<span class="day-emoji">${r.emoji}</span>`).join('') : '<span class="no-record">-</span>'}
        </div>
        <div class="day-date">${day.date.split('/')[1]}/${day.date.split('/')[2]}</div>
      </div>
    `).join('');
  }

  // 播放医疗视频
  playMedicalVideo(filename) {
    const videoPath = `童心画语视频/${filename}`;
    
    // 创建视频播放器模态框
    const modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.innerHTML = `
      <div class="video-modal-overlay"></div>
      <div class="video-modal-content">
        <button class="video-modal-close">×</button>
        <h3 class="video-modal-title">${filename.replace('.mp4', '').replace('.MP4', '')}</h3>
        <div class="video-player-container" id="medical-video-player"></div>
      </div>
    `;

    document.body.appendChild(modal);

    // 初始化视频播放器
    if (typeof VideoPlayer !== 'undefined') {
      const playerContainer = modal.querySelector('#medical-video-player');
      new VideoPlayer(playerContainer, videoPath);
    }

    // 关闭按钮
    const closeBtn = modal.querySelector('.video-modal-close');
    closeBtn.addEventListener('click', () => {
      document.body.removeChild(modal);
    });

    // 点击遮罩关闭
    const overlay = modal.querySelector('.video-modal-overlay');
    overlay.addEventListener('click', () => {
      document.body.removeChild(modal);
    });
  }

  // 提交评估
  submitAssessment(form) {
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

    // 保存评估结果
    const assessments = JSON.parse(localStorage.getItem('assessments') || '[]');
    assessments.unshift(assessment);
    localStorage.setItem('assessments', JSON.stringify(assessments));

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
