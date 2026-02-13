// 家庭延伸页面 - 仅UI展示
class FamilyPage {
  constructor(container, params = {}) {
    this.container = container;
    this.params = params;
  }

  // 渲染页面
  render() {
    this.container.innerHTML = `
      <div class="family-page">
        <div class="page-header">
          <h1>家庭延伸</h1>
          <span class="coming-soon-badge">即将推出 🚀</span>
        </div>

        <!-- 家庭疗愈任务部分 -->
        <section class="healing-tasks-section">
          <h2>家庭疗愈任务</h2>
          <p class="section-description">每天完成一个小任务,帮助孩子在家中继续情绪疗愈</p>
          
          <div class="tasks-list">
            ${this.renderHealingTasks()}
          </div>
        </section>

        <!-- 育儿指南部分 -->
        <section class="parenting-guide-section">
          <h2>育儿指南</h2>
          <p class="section-description">专业的育儿知识和心理支持建议</p>
          
          <div class="guide-content">
            <div class="guide-articles">
              <h3>精选文章</h3>
              ${this.renderArticles()}
            </div>
            
            <div class="guide-videos">
              <h3>视频教程</h3>
              ${this.renderGuideVideos()}
            </div>
          </div>
        </section>

        <!-- 安全沟通区部分 -->
        <section class="communication-section">
          <h2>安全沟通区</h2>
          <p class="section-description">与医护人员安全私密地交流,获得专业指导</p>
          
          <div class="communication-area">
            ${this.renderMessageForm()}
            ${this.renderMessages()}
          </div>
        </section>
      </div>
    `;
  }

  // 渲染疗愈任务
  renderHealingTasks() {
    const mockTasks = [
      {
        id: 1,
        title: '画一幅"我的家"',
        description: '用画笔画出你心中温暖的家,可以加上家人、宠物和你喜欢的东西',
        difficulty: '简单',
        duration: '20分钟',
        icon: '🎨',
        status: 'available'
      },
      {
        id: 2,
        title: '讲一个勇敢的故事',
        description: '给爸爸妈妈讲一个关于勇敢的故事,可以是你自己的经历',
        difficulty: '简单',
        duration: '15分钟',
        icon: '📖',
        status: 'available'
      },
      {
        id: 3,
        title: '制作感恩卡片',
        description: '为医生护士或家人制作一张感恩卡片,表达你的感谢',
        difficulty: '中等',
        duration: '30分钟',
        icon: '💌',
        status: 'locked'
      },
      {
        id: 4,
        title: '情绪日记',
        description: '记录今天的心情,可以用画画或文字的方式',
        difficulty: '简单',
        duration: '10分钟',
        icon: '📝',
        status: 'available'
      },
      {
        id: 5,
        title: '放松小练习',
        description: '跟着视频学习深呼吸和放松技巧',
        difficulty: '简单',
        duration: '10分钟',
        icon: '🧘',
        status: 'available'
      }
    ];

    return mockTasks.map(task => `
      <div class="task-card ${task.status}">
        <div class="task-icon">${task.icon}</div>
        <div class="task-content">
          <h3 class="task-title">${task.title}</h3>
          <p class="task-description">${task.description}</p>
          <div class="task-meta">
            <span class="task-difficulty">
              <span class="meta-icon">📊</span>
              ${task.difficulty}
            </span>
            <span class="task-duration">
              <span class="meta-icon">⏱️</span>
              ${task.duration}
            </span>
          </div>
        </div>
        <button class="task-action-btn" disabled>
          ${task.status === 'locked' ? '🔒 未解锁' : '开始任务'}
        </button>
      </div>
    `).join('');
  }

  // 渲染文章列表
  renderArticles() {
    const mockArticles = [
      {
        id: 1,
        title: '如何帮助孩子克服就医恐惧',
        author: '儿童心理专家 李医生',
        date: '2024-02-10',
        cover: '📚',
        excerpt: '了解孩子恐惧的根源,用正确的方法引导和安抚...'
      },
      {
        id: 2,
        title: '艺术疗法在儿童情绪管理中的应用',
        author: '艺术治疗师 王老师',
        date: '2024-02-08',
        cover: '🎨',
        excerpt: '通过绘画、手工等艺术活动,帮助孩子表达情绪...'
      },
      {
        id: 3,
        title: '住院期间如何陪伴孩子',
        author: '护理专家 张护士',
        date: '2024-02-05',
        cover: '❤️',
        excerpt: '给家长的实用建议,让孩子在医院也能感到安心...'
      }
    ];

    return `
      <div class="articles-list">
        ${mockArticles.map(article => `
          <div class="article-card">
            <div class="article-cover">${article.cover}</div>
            <div class="article-info">
              <h4 class="article-title">${article.title}</h4>
              <p class="article-excerpt">${article.excerpt}</p>
              <div class="article-meta">
                <span class="article-author">${article.author}</span>
                <span class="article-date">${article.date}</span>
              </div>
              <button class="article-read-btn" disabled>阅读全文</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 渲染视频教程
  renderGuideVideos() {
    const mockVideos = [
      {
        id: 1,
        title: '亲子沟通技巧',
        duration: '12:30',
        thumbnail: '🎬',
        views: '1.2k'
      },
      {
        id: 2,
        title: '儿童情绪识别指南',
        duration: '15:45',
        thumbnail: '🎬',
        views: '856'
      },
      {
        id: 3,
        title: '如何建立安全感',
        duration: '10:20',
        thumbnail: '🎬',
        views: '2.1k'
      }
    ];

    return `
      <div class="videos-list">
        ${mockVideos.map(video => `
          <div class="video-card">
            <div class="video-thumbnail">${video.thumbnail}</div>
            <div class="video-info">
              <h4 class="video-title">${video.title}</h4>
              <div class="video-meta">
                <span class="video-duration">⏱️ ${video.duration}</span>
                <span class="video-views">👁️ ${video.views}</span>
              </div>
              <button class="video-play-btn" disabled>播放视频</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 渲染留言表单
  renderMessageForm() {
    return `
      <div class="message-form-container">
        <h3>发送消息</h3>
        <form class="message-form">
          <div class="form-group">
            <label for="message-subject">主题</label>
            <input 
              type="text" 
              id="message-subject" 
              class="form-input"
              placeholder="请输入消息主题"
              disabled
            >
          </div>
          <div class="form-group">
            <label for="message-content">内容</label>
            <textarea 
              id="message-content" 
              class="form-textarea"
              rows="5"
              placeholder="在这里写下你想咨询的问题或想说的话..."
              disabled
            ></textarea>
          </div>
          <button type="button" class="btn btn-primary" disabled>
            发送消息
          </button>
        </form>
        <p class="form-notice">
          <span class="notice-icon">ℹ️</span>
          此功能即将推出,敬请期待!
        </p>
      </div>
    `;
  }

  // 渲染消息列表
  renderMessages() {
    const mockMessages = [
      {
        id: 1,
        from: '李医生',
        subject: '关于孩子的情绪变化',
        preview: '您好,根据您的描述,孩子最近的情绪波动是正常的...',
        date: '2024-02-10 14:30',
        unread: true,
        avatar: '👨‍⚕️'
      },
      {
        id: 2,
        from: '王护士',
        subject: '明天的检查安排',
        preview: '明天上午9点需要做常规检查,请提前做好准备...',
        date: '2024-02-09 16:45',
        unread: false,
        avatar: '👩‍⚕️'
      },
      {
        id: 3,
        from: '心理咨询师',
        subject: '绘画作品分析反馈',
        preview: '孩子的画作显示出积极的情绪变化,这是很好的信号...',
        date: '2024-02-08 10:20',
        unread: false,
        avatar: '👨‍🏫'
      }
    ];

    return `
      <div class="messages-container">
        <h3>消息记录</h3>
        <div class="messages-list">
          ${mockMessages.map(msg => `
            <div class="message-item ${msg.unread ? 'unread' : ''}">
              <div class="message-avatar">${msg.avatar}</div>
              <div class="message-content">
                <div class="message-header">
                  <span class="message-from">${msg.from}</span>
                  <span class="message-date">${msg.date}</span>
                </div>
                <h4 class="message-subject">${msg.subject}</h4>
                <p class="message-preview">${msg.preview}</p>
              </div>
              ${msg.unread ? '<span class="unread-badge">新</span>' : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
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
  module.exports = FamilyPage;
}
