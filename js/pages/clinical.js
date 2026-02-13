// 临床支持页面 - 仅UI展示
class ClinicalPage {
  constructor(container, params = {}) {
    this.container = container;
    this.params = params;
  }

  // 渲染页面
  render() {
    this.container.innerHTML = `
      <div class="clinical-page">
        <div class="page-header">
          <h1>临床支持</h1>
          <span class="coming-soon-badge">即将推出 🚀</span>
        </div>

        <!-- 患儿情绪档案部分 -->
        <section class="emotion-profile-section">
          <h2>患儿情绪档案</h2>
          <p class="section-description">记录和追踪患儿的情绪变化,帮助医护人员更好地了解患儿状态</p>
          
          <div class="emotion-cards-grid">
            ${this.renderEmotionCards()}
          </div>
        </section>

        <!-- 标准化评估工具部分 -->
        <section class="assessment-section">
          <h2>标准化评估工具</h2>
          <p class="section-description">使用专业的评估问卷了解患儿的心理状态</p>
          
          <div class="assessment-form">
            ${this.renderAssessmentForm()}
          </div>
        </section>
      </div>
    `;
  }

  // 渲染情绪记录卡片
  renderEmotionCards() {
    const mockEmotions = [
      {
        date: '2024-02-10',
        time: '09:30',
        emotion: '开心',
        emoji: '😊',
        note: '今天画了一幅漂亮的画,很开心!',
        intensity: 4
      },
      {
        date: '2024-02-09',
        time: '14:15',
        emotion: '紧张',
        emoji: '😰',
        note: '要打针了,有点害怕',
        intensity: 3
      },
      {
        date: '2024-02-08',
        time: '10:00',
        emotion: '平静',
        emoji: '😌',
        note: '看了童话故事,感觉好多了',
        intensity: 3
      },
      {
        date: '2024-02-07',
        time: '16:45',
        emotion: '难过',
        emoji: '😢',
        note: '想妈妈了',
        intensity: 2
      }
    ];

    return mockEmotions.map(emotion => `
      <div class="emotion-card">
        <div class="emotion-header">
          <span class="emotion-emoji">${emotion.emoji}</span>
          <span class="emotion-name">${emotion.emotion}</span>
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
        <p class="emotion-note">${emotion.note}</p>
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
    const mockQuestions = [
      {
        id: 1,
        question: '你今天感觉怎么样?',
        type: 'radio',
        options: ['很好', '还不错', '一般般', '不太好', '很难过']
      },
      {
        id: 2,
        question: '你对即将进行的治疗感到害怕吗?',
        type: 'radio',
        options: ['一点也不怕', '有一点点怕', '比较怕', '非常害怕']
      },
      {
        id: 3,
        question: '你最喜欢做什么来让自己开心?',
        type: 'checkbox',
        options: ['画画', '看故事', '听音乐', '玩游戏', '和家人聊天']
      },
      {
        id: 4,
        question: '你想对医生说些什么吗?',
        type: 'textarea',
        placeholder: '在这里写下你想说的话...'
      }
    ];

    return `
      <form class="assessment-questionnaire">
        ${mockQuestions.map(q => this.renderQuestion(q)).join('')}
        
        <div class="form-actions">
          <button type="button" class="btn btn-primary" disabled>
            提交评估
          </button>
          <button type="button" class="btn btn-secondary" disabled>
            保存草稿
          </button>
        </div>
        
        <p class="form-notice">
          <span class="notice-icon">ℹ️</span>
          此功能即将推出,敬请期待!
        </p>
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
                  <input type="radio" name="q${question.id}" value="${option}" disabled>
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
                  <input type="checkbox" name="q${question.id}" value="${option}" disabled>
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
              placeholder="${question.placeholder}"
              rows="4"
              disabled
            ></textarea>
          </div>
        `;
      
      default:
        return '';
    }
  }

  // 销毁页面
  destroy() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

// 导出页面类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ClinicalPage;
}
