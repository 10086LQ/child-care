// 家庭延伸页面 - 完整功能实现
// 导入故事引导对话框组件
import StoryGuideDialog from '../components/story-guide-dialog.js';

class FamilyPage {
  constructor(container, params = {}) {
    this.container = container;
    this.params = params;
    this.completedTasks = [];
    this.messages = [];
    this.tasks = [];
    this.doctorTasks = []; // 医生发布的任务
    this.defaultTasks = [
      {
        id: 1,
        title: '画一幅"我的家"',
        description: '用画笔画出你心中温暖的家,可以加上家人、宠物和你喜欢的东西',
        difficulty: '简单',
        duration: '20分钟',
        icon: '🎨',
        is_default: true
      },
      {
        id: 2,
        title: '讲一个勇敢的故事',
        description: '给爸爸妈妈讲一个关于勇敢的故事,可以是你自己的经历',
        difficulty: '简单',
        duration: '15分钟',
        icon: '📖',
        is_default: true
      },
      {
        id: 3,
        title: '制作感恩卡片',
        description: '为医生护士或家人制作一张感恩卡片,表达你的感谢',
        difficulty: '中等',
        duration: '30分钟',
        icon: '💌',
        is_default: true
      },
      {
        id: 5,
        title: '放松小练习',
        description: '跟着视频学习深呼吸和放松技巧',
        difficulty: '简单',
        duration: '10分钟',
        icon: '🧘',
        is_default: true
      }
    ];
  }

  // 初始化页面数据（从后端加载）
  async init() {
    try {
      // 并行加载所有数据（包括医生任务）
      const [tasksResult, completionsResult, messagesResult, doctorTasksResult] = await Promise.all([
        window.authService.getTasks().catch(() => ({ data: [] })),
        window.authService.getTaskCompletions().catch(() => ({ data: [] })),
        window.authService.getMessages().catch(() => ({ data: [] })),
        window.authService.getPatientDoctorTasks().catch(() => ({ data: [] }))
      ]);

      // 合并默认任务和自定义任务
      const customTasks = tasksResult.data || [];
      this.tasks = [...this.defaultTasks, ...customTasks.filter(t => !t.is_default)];

      this.completedTasks = completionsResult.data || [];
      this.messages = messagesResult.data || [];
      this.doctorTasks = doctorTasksResult.data || [];

      // 如果没有消息，添加默认消息
      if (this.messages.length === 0) {
        this.messages = this.getDefaultMessages();
      }
    } catch (error) {
      console.error('加载页面数据失败:', error);
      // 使用默认数据
      this.tasks = [...this.defaultTasks];
      this.completedTasks = [];
      this.messages = this.getDefaultMessages();
      this.doctorTasks = [];
    }
  }

  // 获取默认消息
  getDefaultMessages() {
    return [
      {
        id: 1,
        from: '李医生',
        subject: '关于孩子的情绪变化',
        preview: '您好,根据您的描述,孩子最近的情绪波动是正常的...',
        content: '您好,根据您的描述,孩子最近的情绪波动是正常的。在医疗环境中,儿童出现焦虑、恐惧等情绪是很常见的反应。建议您:\n\n1. 保持耐心和理解,给予孩子足够的安全感\n2. 通过绘画、游戏等方式帮助孩子表达情绪\n3. 建立规律的作息,保持日常活动的稳定性\n4. 如有需要,可以预约心理咨询\n\n祝孩子早日康复!',
        date: '2024-02-10 14:30',
        is_read: false,
        avatar: '👨‍⚕️'
      },
      {
        id: 2,
        from: '王护士',
        subject: '明天的检查安排',
        preview: '明天上午9点需要做常规检查,请提前做好准备...',
        content: '明天上午9点需要做常规检查,请提前做好准备:\n\n1. 早上空腹,不要进食\n2. 穿着宽松舒适的衣服\n3. 提前15分钟到达\n4. 带上孩子喜欢的玩具或绘本\n\n如有任何问题,请随时联系我们。',
        date: '2024-02-09 16:45',
        is_read: false,
        avatar: '👩‍⚕️'
      },
      {
        id: 3,
        from: '心理咨询师',
        subject: '绘画作品分析反馈',
        preview: '孩子的画作显示出积极的情绪变化,这是很好的信号...',
        content: '孩子的画作显示出积极的情绪变化,这是很好的信号!\n\n从最近的作品中可以看到:\n- 色彩运用更加丰富明亮\n- 画面构图更加完整\n- 出现了更多积极的元素(太阳、花朵、笑脸等)\n\n这说明艺术疗法对孩子产生了积极影响。建议继续保持每天的创作习惯,让孩子通过艺术自由表达内心感受。',
        date: '2024-02-08 10:20',
        is_read: false,
        avatar: '👨‍🏫'
      }
    ];
  }

  // 渲染页面
  async render() {
    // 先加载数据
    await this.init();

    this.container.innerHTML = `
      <div class="family-page">
        <div class="page-header">
          <h1>👨‍👩‍👧 家庭延伸</h1>
          <p class="page-subtitle">在家中继续情绪疗愈之旅</p>
        </div>

        <!-- 家庭疗愈任务部分 -->
        <section class="healing-tasks-section">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <h2 style="margin: 0;">家庭疗愈任务</h2>
            <button class="btn-add-task" id="add-task-btn" style="margin: 0; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 20px; background: linear-gradient(135deg, #FF69B4 0%, #FF1493 100%); color: white; border: none; border-radius: 25px; cursor: pointer; font-size: 14px; font-weight: 500; box-shadow: 0 2px 8px rgba(255, 105, 180, 0.3); transition: all 0.3s ease;">
              <span class="btn-icon" style="font-size: 16px;">➕</span>
              <span class="btn-text">添加任务</span>
            </button>
          </div>
          <p class="section-description">每天完成一个小任务,帮助孩子在家中继续情绪疗愈</p>
          <div class="tasks-progress-wrapper">
            <div class="tasks-progress">
              <span class="progress-text">已完成: ${this.getCompletedTasksCount()} 个任务</span>
            </div>
          </div>

          <div class="tasks-list" id="tasks-list">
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
  }

  // 绑定事件
  bindEvents() {
    // 添加任务按钮
    const addTaskBtn = this.container.querySelector('#add-task-btn');
    if (addTaskBtn) {
      addTaskBtn.addEventListener('click', () => {
        this.showAddTaskDialog();
      });
    }

    // 任务按钮点击事件
    const taskButtons = this.container.querySelectorAll('.task-action-btn');
    taskButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const taskId = e.target.dataset.taskId;
        const assignmentId = e.target.dataset.assignmentId;
        const isDoctorTask = e.target.dataset.isDoctorTask === 'true';
        const isViewReview = btn.classList.contains('view-review-btn');

        if (isViewReview && assignmentId) {
          // 查看批阅结果
          this.showReviewResultDialog(assignmentId);
        } else if (isDoctorTask && assignmentId) {
          this.handleDoctorTaskAction(assignmentId);
        } else if (taskId) {
          this.handleTaskAction(parseInt(taskId));
        }
      });
    });

    // 删除自定义任务按钮
    const deleteTaskButtons = this.container.querySelectorAll('.delete-task-btn');
    deleteTaskButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const taskId = parseInt(e.target.dataset.taskId);
        this.deleteCustomTask(taskId);
      });
    });

    // 文章阅读按钮
    const articleButtons = this.container.querySelectorAll('.article-read-btn');
    articleButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const articleId = parseInt(e.target.dataset.articleId);
        this.showArticleModal(articleId);
      });
    });

    // 视频播放按钮
    const videoButtons = this.container.querySelectorAll('.video-play-btn');
    videoButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const videoId = parseInt(e.target.dataset.videoId);
        this.showVideoModal(videoId);
      });
    });

    // 消息发送表单
    const messageForm = this.container.querySelector('.message-form');
    if (messageForm) {
      messageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSendMessage();
      });
    }

    // 消息项点击
    const messageItems = this.container.querySelectorAll('.message-item');
    messageItems.forEach(item => {
      item.addEventListener('click', (e) => {
        const messageId = parseInt(e.currentTarget.dataset.messageId);
        this.showMessageModal(messageId);
      });
    });
  }

  // 渲染疗愈任务
  renderHealingTasks() {
    // 渲染医生任务
    const doctorTasksHTML = this.doctorTasks.map(task => {
      let statusText = '';
      let statusClass = '';
      let actionButton = '';

      switch (task.status) {
        case 'pending':
          statusText = '⏳ 待完成';
          statusClass = 'pending';
          actionButton = `
            <button class="task-action-btn doctor-task-btn" data-assignment-id="${task.assignment_id}" data-is-doctor-task="true">
              开始任务
            </button>
          `;
          break;
        case 'submitted':
          statusText = '📋 等待医生批阅';
          statusClass = 'submitted';
          actionButton = `
            <button class="task-action-btn doctor-task-btn disabled" disabled>
              等待批阅中...
            </button>
          `;
          break;
        case 'reviewed':
          statusText = '✅ 已批阅';
          statusClass = 'reviewed';
          actionButton = `
            <button class="task-action-btn doctor-task-btn view-review-btn" data-assignment-id="${task.assignment_id}">
              查看批阅结果
              ${task.reward_flowers > 0 ? `<span class="flower-badge"><span class="medal-icon medal-icon-sm"></span> ${task.reward_flowers}</span>` : ''}
            </button>
          `;
          break;
        default:
          statusText = '⏳ 待完成';
          statusClass = 'pending';
          actionButton = `
            <button class="task-action-btn doctor-task-btn" data-assignment-id="${task.assignment_id}" data-is-doctor-task="true">
              开始任务
            </button>
          `;
      }

      const doctorName = task.doctor?.nickname || task.doctor?.username || '医生';

      return `
        <div class="task-card doctor-task ${statusClass}">
          <div class="task-icon">${task.icon || '📋'}</div>
          <div class="task-content">
            <h3 class="task-title">
              ${task.title}
              <span class="doctor-badge">👨‍⚕️ ${doctorName}的任务</span>
            </h3>
            <p class="task-description">${task.description}</p>
            <div class="task-meta">
              <span class="task-difficulty">
                <span class="meta-icon">📊</span>
                ${task.difficulty || '简单'}
              </span>
              <span class="task-duration">
                <span class="meta-icon">⏱️</span>
                ${task.duration || '20分钟'}
              </span>
              ${task.due_date ? `
                <span class="task-due">
                  <span class="meta-icon">📅</span>
                  ${new Date(task.due_date).toLocaleDateString('zh-CN')}
                </span>
              ` : ''}
            </div>
            <div class="task-status-display ${statusClass}">
              ${statusText}
              ${task.status === 'reviewed' && task.score ? `<span class="score-display">⭐ ${task.score}分</span>` : ''}
            </div>
          </div>
          <div class="task-actions">
            ${actionButton}
          </div>
        </div>
      `;
    }).join('');

    // 渲染默认和自定义任务
    const regularTasksHTML = this.tasks.map(task => {
      const taskCompletion = this.getTaskCompletion(task.id);
      const isCompleted = !!taskCompletion;
      const isCustom = !task.is_default;

      return `
        <div class="task-card ${isCompleted ? 'completed' : ''} ${isCustom ? 'custom-task' : ''}">
          <div class="task-icon">${task.icon}</div>
          <div class="task-content">
            <h3 class="task-title">
              ${task.title}
              ${isCustom ? '<span class="custom-badge">自定义</span>' : ''}
            </h3>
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
          <div class="task-actions">
            <button
              class="task-action-btn ${isCompleted ? 'completed-btn' : ''}"
              data-task-id="${task.id}"
            >
              ${isCompleted ? '✅ 已完成' : '开始任务'}
            </button>
            ${isCustom ? `<button class="delete-task-btn" data-task-id="${task.id}" title="删除任务">🗑️</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    // 医生任务优先显示
    return doctorTasksHTML + regularTasksHTML;
  }

  // 显示添加任务对话框
  async showAddTaskDialog() {
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal add-task-modal">
        <h3>添加自定义任务</h3>
        <form id="add-task-form">
          <div class="form-group">
            <label for="task-title">任务标题 <span class="required">*</span></label>
            <input
              type="text"
              id="task-title"
              class="form-input"
              placeholder="例如: 画一幅风景画"
              required
              maxlength="50"
            >
          </div>

          <div class="form-group">
            <label for="task-description">任务描述 <span class="required">*</span></label>
            <textarea
              id="task-description"
              class="form-textarea"
              rows="3"
              placeholder="描述一下这个任务的具体内容..."
              required
              maxlength="200"
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="task-icon">图标</label>
              <select id="task-icon" class="form-select">
                <option value="🎨">🎨 画笔</option>
                <option value="📖">📖 书本</option>
                <option value="🎵">🎵 音乐</option>
                <option value="🎮">🎮 游戏</option>
                <option value="🏃">🏃 运动</option>
                <option value="🧩">🧩 拼图</option>
                <option value="📝">📝 写作</option>
                <option value="🎭">🎭 表演</option>
                <option value="🌈">🌈 彩虹</option>
                <option value="⭐">⭐ 星星</option>
                <option value="💝">💝 礼物</option>
                <option value="🌸">🌸 花朵</option>
              </select>
            </div>

            <div class="form-group">
              <label for="task-difficulty">难度</label>
              <select id="task-difficulty" class="form-select">
                <option value="简单">简单</option>
                <option value="中等">中等</option>
                <option value="困难">困难</option>
              </select>
            </div>

            <div class="form-group">
              <label for="task-duration">预计时长</label>
              <input
                type="text"
                id="task-duration"
                class="form-input"
                placeholder="例如: 30分钟"
                value="20分钟"
              >
            </div>
          </div>

          <div class="dialog-actions">
            <button type="submit" class="btn btn-primary">✅ 添加任务</button>
            <button type="button" class="btn btn-secondary" id="cancel-add-task">❌ 取消</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(dialog);

    // 表单提交
    const form = dialog.querySelector('#add-task-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const title = dialog.querySelector('#task-title').value.trim();
      const description = dialog.querySelector('#task-description').value.trim();
      const icon = dialog.querySelector('#task-icon').value;
      const difficulty = dialog.querySelector('#task-difficulty').value;
      const duration = dialog.querySelector('#task-duration').value.trim();

      if (!title || !description) {
        this.showNotification('请填写完整的任务信息', 'warning');
        return;
      }

      try {
        // 调用后端 API 创建任务
        const response = await window.authService.createTask({
          title,
          description,
          icon,
          difficulty,
          duration
        });

        document.body.removeChild(dialog);
        this.showNotification('任务添加成功! 🎉', 'success');

        // 重新渲染页面
        await this.render();
      } catch (error) {
        console.error('创建任务失败:', error);
        this.showNotification('添加任务失败: ' + error.message, 'error');
      }
    });

    // 取消按钮
    dialog.querySelector('#cancel-add-task').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });
  }

  // 删除自定义任务
  async deleteCustomTask(taskId) {
    if (!confirm('确定要删除这个自定义任务吗?')) return;

    try {
      await window.authService.deleteTask(taskId);
      this.showNotification('任务已删除', 'info');
      await this.render();
    } catch (error) {
      console.error('删除任务失败:', error);
      this.showNotification('删除失败: ' + error.message, 'error');
    }
  }

  // 处理任务操作
  handleTaskAction(taskId) {
    const taskCompletion = this.getTaskCompletion(taskId);

    if (taskCompletion) {
      // 已完成的任务,不做任何操作
      console.log('任务已完成');
      return;
    } else {
      // 任务ID为2是"讲一个勇敢的故事",使用特殊处理
      if (taskId === 2) {
        this.startStoryTask();
      } else {
        // 其他任务跳转到绘画板
        this.startTask(taskId);
      }
    }
  }

  // 处理医生任务操作
  handleDoctorTaskAction(assignmentId) {
    const doctorTask = this.doctorTasks.find(t => t.assignment_id === parseInt(assignmentId));

    if (!doctorTask) {
      console.error('找不到医生任务');
      return;
    }

    if (doctorTask.status === 'submitted' || doctorTask.status === 'reviewed') {
      console.log('医生任务已提交或已批阅');
      return;
    }

    // 存储医生任务信息，跳转到绘画板
    sessionStorage.setItem('doctor_task_assignment_id', assignmentId);
    sessionStorage.setItem('doctor_task_title', doctorTask.title);

    if (typeof router !== 'undefined') {
      router.navigate('/drawing-board');
    } else {
      window.location.href = '/drawing-board';
    }
  }

  // 显示批阅结果对话框
  async showReviewResultDialog(assignmentId) {
    const doctorTask = this.doctorTasks.find(t => t.assignment_id === parseInt(assignmentId));

    if (!doctorTask) {
      this.showNotification('找不到任务信息', 'error');
      return;
    }

    const review = doctorTask;

    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal review-result-modal">
        <div class="modal-header">
          <h3>🎉 任务批阅结果</h3>
          <button class="modal-close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <!-- 任务信息 -->
          <div class="task-info-section">
            <div class="task-icon-large">${review.icon || '📋'}</div>
            <div class="task-title-large">${review.title}</div>
          </div>

          <!-- 评分展示 -->
          <div class="score-display-section">
            <div class="score-label">医生评分</div>
            <div class="score-stars">
              ${[1,2,3,4,5].map(i => `
                <span class="star ${i <= review.score ? 'filled' : ''}">${i <= review.score ? '★' : '☆'}</span>
              `).join('')}
            </div>
            <div class="score-text">${review.score} 分</div>
          </div>

          <!-- 医生评语 -->
          ${review.doctor_comment ? `
            <div class="comment-section">
              <h4>💬 医生评语</h4>
              <p class="doctor-comment">${review.doctor_comment}</p>
            </div>
          ` : ''}

          <!-- 勋章奖励 -->
          ${review.reward_flowers > 0 ? `
            <div class="reward-section">
              <h4><span class="medal-icon"></span> 勋章奖励</h4>
              <div class="flower-animation">
                <div class="flower-count">
                  <span class="medal-icon medal-icon-lg"></span>
                  <span class="count">+${review.reward_flowers}</span>
                </div>
                <p class="reward-message">恭喜你获得了 ${review.reward_flowers} 个勋章！</p>
              </div>
            </div>
          ` : ''}

          <!-- 医生信息 -->
          <div class="doctor-info">
            <span>批阅医生：${review.doctor?.nickname || '医生'}</span>
            ${review.reviewed_at ? `<span>批阅时间：${new Date(review.reviewed_at).toLocaleString('zh-CN')}</span>` : ''}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-confirm">确定</button>
        </div>
      </div>
      <style>
        .review-result-modal {
          background: white;
          border-radius: 16px;
          width: 90%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .review-result-modal .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #EBEEF5;
        }

        .review-result-modal .modal-header h3 {
          margin: 0;
          font-size: 18px;
          color: #2C3E50;
        }

        .review-result-modal .modal-close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #909399;
        }

        .review-result-modal .modal-body {
          padding: 20px;
        }

        .task-info-section {
          text-align: center;
          padding: 16px;
          background: linear-gradient(135deg, #FFF5F7 0%, #F0F8FF 100%);
          border-radius: 12px;
          margin-bottom: 20px;
        }

        .task-icon-large {
          font-size: 48px;
          margin-bottom: 8px;
        }

        .task-title-large {
          font-size: 18px;
          font-weight: 600;
          color: #2C3E50;
        }

        .score-display-section {
          text-align: center;
          padding: 20px;
          background: #FFF9E6;
          border-radius: 12px;
          margin-bottom: 20px;
        }

        .score-label {
          font-size: 14px;
          color: #909399;
          margin-bottom: 8px;
        }

        .score-stars {
          display: flex;
          justify-content: center;
          gap: 4px;
          margin-bottom: 8px;
        }

        .score-stars .star {
          font-size: 32px;
          color: #DCDFE6;
        }

        .score-stars .star.filled {
          color: #F7BA2A;
        }

        .score-text {
          font-size: 20px;
          font-weight: 600;
          color: #E6A23C;
        }

        .comment-section, .reward-section {
          margin-bottom: 20px;
        }

        .comment-section h4, .reward-section h4 {
          font-size: 14px;
          font-weight: 600;
          color: #2C3E50;
          margin: 0 0 10px 0;
        }

        .doctor-comment {
          background: #F5F7FA;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
          color: #606266;
          margin: 0;
          line-height: 1.6;
        }

        .flower-animation {
          text-align: center;
          padding: 20px;
          background: linear-gradient(135deg, #FFE4EC 0%, #FFF0F5 100%);
          border-radius: 12px;
        }

        .flower-count {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .flower-icon {
          font-size: 48px;
          animation: flowerBounce 0.6s ease-in-out;
        }

        .count {
          font-size: 36px;
          font-weight: 700;
          color: #E91E63;
        }

        .reward-message {
          font-size: 14px;
          color: #C2185B;
          margin: 0;
        }

        @keyframes flowerBounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        .doctor-info {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #909399;
          padding-top: 12px;
          border-top: 1px solid #EBEEF5;
        }

        .review-result-modal .modal-footer {
          display: flex;
          justify-content: center;
          padding: 16px 20px;
          border-top: 1px solid #EBEEF5;
        }

        .btn-confirm {
          padding: 10px 40px;
          background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
          color: white;
          border: none;
          border-radius: 25px;
          font-size: 14px;
          cursor: pointer;
        }

        .btn-confirm:hover {
          opacity: 0.9;
        }
      </style>
    `;

    document.body.appendChild(dialog);

    // 关闭事件
    const closeDialog = () => dialog.remove();
    dialog.querySelector('.modal-close-btn').addEventListener('click', closeDialog);
    dialog.querySelector('.btn-confirm').addEventListener('click', closeDialog);
    dialog.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay')) closeDialog();
    });
  }

  // 开始故事任务
  async startStoryTask() {
    // 创建简单的录音对话框
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay story-recording-modal';
    dialog.innerHTML = `
      <div class="modal story-recording-dialog">
        <div class="modal-header">
          <h3>🎤 讲一个勇敢的故事</h3>
          <button class="modal-close-btn">✕</button>
        </div>
        <div class="modal-body">
          <div class="recording-instruction">
            <p>点击下方按钮开始录制你的勇敢故事</p>
            <p class="instruction-tip">💡 可以讲讲你自己的经历,或者编一个故事</p>
          </div>

          <div class="recording-controls">
            <button class="record-btn" id="story-record-btn">
              <span class="record-icon">🎤</span>
              <span class="record-text">开始录音</span>
            </button>
            <div class="recording-timer" id="recording-timer" style="display: none;">
              <span class="timer-icon">⏱️</span>
              <span class="timer-text">00:00</span>
            </div>
          </div>

          <div class="recording-preview" id="recording-preview" style="display: none;">
            <div class="preview-header">
              <span class="preview-icon">✅</span>
              <span class="preview-title">录音完成</span>
            </div>
            <div class="preview-controls">
              <button class="preview-play-btn" id="preview-play-btn">
                <span>▶️ 试听</span>
              </button>
              <button class="preview-rerecord-btn" id="preview-rerecord-btn">
                <span>🔄 重录</span>
              </button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="story-cancel-btn">取消</button>
          <button class="btn-save" id="story-save-btn" disabled>保存故事</button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    let mediaRecorder = null;
    let audioChunks = [];
    let audioBlob = null;
    let audioUrl = null;
    let startTime = null;
    let timerInterval = null;
    let isRecording = false;

    const recordBtn = dialog.querySelector('#story-record-btn');
    const timer = dialog.querySelector('#recording-timer');
    const preview = dialog.querySelector('#recording-preview');
    const saveBtn = dialog.querySelector('#story-save-btn');
    const cancelBtn = dialog.querySelector('#story-cancel-btn');
    const closeBtn = dialog.querySelector('.modal-close-btn');
    const playBtn = dialog.querySelector('#preview-play-btn');
    const rerecordBtn = dialog.querySelector('#preview-rerecord-btn');

    // 开始/停止录音
    recordBtn.addEventListener('click', async () => {
      if (!isRecording) {
        // 开始录音
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorder = new MediaRecorder(stream);
          audioChunks = [];

          mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
          };

          mediaRecorder.onstop = () => {
            audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            audioUrl = URL.createObjectURL(audioBlob);

            preview.style.display = 'block';
            saveBtn.disabled = false;

            stream.getTracks().forEach(track => track.stop());
          };

          mediaRecorder.start();
          isRecording = true;
          startTime = Date.now();

          recordBtn.innerHTML = `
            <span class="record-icon recording">⏹️</span>
            <span class="record-text">停止录音</span>
          `;
          recordBtn.classList.add('recording');
          timer.style.display = 'flex';

          timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            timer.querySelector('.timer-text').textContent =
              `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
          }, 1000);

        } catch (error) {
          console.error('录音失败:', error);
          alert('无法访问麦克风,请检查权限设置');
        }
      } else {
        // 停止录音
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
          isRecording = false;
          clearInterval(timerInterval);

          recordBtn.innerHTML = `
            <span class="record-icon">🎤</span>
            <span class="record-text">开始录音</span>
          `;
          recordBtn.classList.remove('recording');
        }
      }
    });

    // 试听录音
    playBtn.addEventListener('click', () => {
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.play();
      }
    });

    // 重新录音
    rerecordBtn.addEventListener('click', () => {
      preview.style.display = 'none';
      timer.style.display = 'none';
      timer.querySelector('.timer-text').textContent = '00:00';
      saveBtn.disabled = true;
      audioBlob = null;
      audioUrl = null;
    });

    // 保存故事
    saveBtn.addEventListener('click', async () => {
      if (audioBlob) {
        await this.saveStoryRecording(audioBlob);
        document.body.removeChild(dialog);
      }
    });

    // 关闭对话框
    const closeDialog = () => {
      if (isRecording && mediaRecorder) {
        mediaRecorder.stop();
        clearInterval(timerInterval);
      }
      document.body.removeChild(dialog);
    };

    cancelBtn.addEventListener('click', closeDialog);
    closeBtn.addEventListener('click', closeDialog);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDialog();
    });
  }

  // 保存故事录音
  async saveStoryRecording(audioBlob) {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);

      reader.onloadend = async () => {
        const audioData = reader.result;

        // 创建故事作品数据
        const artwork = {
          title: '我的勇敢故事',
          image_data: this.createStoryPlaceholderImage(),
          description: '故事录音'
        };

        try {
          // 保存到后端
          const response = await window.authService.createDrawing(artwork);
          const artworkId = response.data?.id;

          // 标记任务完成
          await window.authService.completeTask(2, artworkId);

          this.showSuccessDialog(artworkId);
        } catch (error) {
          console.error('保存故事失败:', error);
          this.showNotification('保存失败,请重试', 'error');
        }
      };
    } catch (error) {
      console.error('保存故事失败:', error);
      alert('保存失败,请重试');
    }
  }

  // 显示成功对话框
  showSuccessDialog(artworkId) {
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
      <div class="modal success-dialog">
        <div class="success-icon">🎉</div>
        <h3>故事保存成功!</h3>
        <p>你的勇敢故事已经保存到作品集了</p>
        <div class="dialog-actions">
          <button class="btn btn-primary" id="confirm-success-btn">确定</button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    const confirmBtn = dialog.querySelector('#confirm-success-btn');
    confirmBtn.addEventListener('click', async () => {
      document.body.removeChild(dialog);
      await this.render();
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
        this.render();
      }
    });
  }

  // 创建故事占位图
  createStoryPlaceholderImage() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 600, 600);
    gradient.addColorStop(0, '#FFB6D9');
    gradient.addColorStop(0.5, '#FFA8D5');
    gradient.addColorStop(1, '#FF9ACF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 600);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * 600;
      const y = Math.random() * 600;
      const radius = Math.random() * 15 + 5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(300, 220, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 100px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📖', 300, 220);

    ctx.font = 'bold 48px "Microsoft YaHei", Arial, sans-serif';
    ctx.fillStyle = 'white';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText('我的勇敢故事', 300, 420);

    return canvas.toDataURL('image/png');
  }

  // 开始任务
  startTask(taskId) {
    sessionStorage.setItem('current_task_id', taskId);

    if (typeof router !== 'undefined') {
      router.navigate('/drawing-board');
    } else {
      window.location.href = '/drawing-board';
    }
  }

  // 获取任务完成信息
  getTaskCompletion(taskId) {
    return this.completedTasks.find(c => c.task_id === taskId);
  }

  // 获取已完成的任务数量
  getCompletedTasksCount() {
    return this.completedTasks.length;
  }

  // 渲染文章列表
  renderArticles() {
    const articles = [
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
        ${articles.map(article => `
          <div class="article-card">
            <div class="article-cover">${article.cover}</div>
            <div class="article-info">
              <h4 class="article-title">${article.title}</h4>
              <p class="article-excerpt">${article.excerpt}</p>
              <div class="article-meta">
                <span class="article-author">${article.author}</span>
                <span class="article-date">${article.date}</span>
              </div>
              <button class="article-read-btn" data-article-id="${article.id}">阅读全文</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 显示文章模态框
  showArticleModal(articleId) {
    const articles = [
      {
        id: 1,
        title: '如何帮助孩子克服就医恐惧',
        content: `
          <h3>如何帮助孩子克服就医恐惧</h3>
          <p class="article-meta">作者: 儿童心理专家 李医生 | 发布时间: 2024-02-10</p>

          <h4>一、理解孩子的恐惧</h4>
          <p>儿童对医疗环境的恐惧是正常的心理反应。主要原因包括:</p>
          <ul>
            <li>陌生的环境和设备</li>
            <li>对疼痛的担忧</li>
            <li>与父母分离的焦虑</li>
            <li>失去控制感</li>
          </ul>

          <h4>二、有效的应对策略</h4>
          <p><strong>1. 提前准备</strong></p>
          <ul>
            <li>用简单的语言解释即将发生的事情</li>
            <li>通过绘本、视频等方式让孩子熟悉医疗场景</li>
            <li>进行角色扮演游戏,让孩子当"小医生"</li>
          </ul>

          <p><strong>2. 情绪支持</strong></p>
          <ul>
            <li>认可孩子的感受,不要否定或忽视</li>
            <li>保持冷静,给予安全感</li>
            <li>允许孩子带上喜欢的玩具或物品</li>
          </ul>
        `
      },
      {
        id: 2,
        title: '艺术疗法在儿童情绪管理中的应用',
        content: `
          <h3>艺术疗法在儿童情绪管理中的应用</h3>
          <p class="article-meta">作者: 艺术治疗师 王老师 | 发布时间: 2024-02-08</p>

          <h4>什么是艺术疗法?</h4>
          <p>艺术疗法是一种通过创作艺术作品来表达情感、探索内心世界的心理治疗方法。</p>

          <h4>艺术疗法的优势</h4>
          <ul>
            <li><strong>非语言表达:</strong> 适合语言表达能力有限的儿童</li>
            <li><strong>安全的宣泄:</strong> 提供安全的情绪释放渠道</li>
            <li><strong>增强自信:</strong> 完成作品带来成就感</li>
          </ul>
        `
      },
      {
        id: 3,
        title: '住院期间如何陪伴孩子',
        content: `
          <h3>住院期间如何陪伴孩子</h3>
          <p class="article-meta">作者: 护理专家 张护士 | 发布时间: 2024-02-05</p>

          <h4>建立安全感</h4>
          <p><strong>1. 保持陪伴</strong></p>
          <ul>
            <li>尽可能多地陪在孩子身边</li>
            <li>如需离开,提前告知并说明返回时间</li>
          </ul>

          <h4>情绪支持技巧</h4>
          <p>认真倾听孩子的感受，用简单的语言确认情绪。</p>
        `
      }
    ];

    const article = articles.find(a => a.id === articleId);
    if (!article) return;

    this.showModal(`<div class="article-modal-content">${article.content}</div>`, '关闭');
  }

  // 渲染视频教程
  renderGuideVideos() {
    const videos = [
      {
        id: 1,
        title: '亲子沟通技巧',
        duration: '12:30',
        thumbnail: '🎬',
        views: '1.2k',
        description: '学习如何与孩子进行有效沟通,建立良好的亲子关系。'
      },
      {
        id: 2,
        title: '儿童情绪识别指南',
        duration: '15:45',
        thumbnail: '🎬',
        views: '856',
        description: '帮助家长识别和理解孩子的各种情绪表现。'
      },
      {
        id: 3,
        title: '如何建立安全感',
        duration: '10:20',
        thumbnail: '🎬',
        views: '2.1k',
        description: '通过日常互动帮助孩子建立稳定的安全感。'
      }
    ];

    return `
      <div class="videos-list">
        ${videos.map(video => `
          <div class="video-card">
            <div class="video-thumbnail">${video.thumbnail}</div>
            <div class="video-info">
              <h4 class="video-title">${video.title}</h4>
              <p class="video-description">${video.description}</p>
              <div class="video-meta">
                <span class="video-duration">⏱️ ${video.duration}</span>
                <span class="video-views">👁️ ${video.views}</span>
              </div>
              <button class="video-play-btn" data-video-id="${video.id}">播放视频</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 显示视频模态框
  showVideoModal(videoId) {
    this.showModal(`
      <div class="video-modal-content">
        <h3>视频播放</h3>
        <p>视频播放功能即将推出</p>
        <div class="video-placeholder">
          <div class="video-icon">🎬</div>
          <p>敬请期待</p>
        </div>
      </div>
    `, '关闭');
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
              required
            >
          </div>
          <div class="form-group">
            <label for="message-content">内容</label>
            <textarea
              id="message-content"
              class="form-textarea"
              rows="5"
              placeholder="在这里写下你想咨询的问题或想说的话..."
              required
            ></textarea>
          </div>
          <button type="submit" class="btn btn-primary">
            发送消息
          </button>
        </form>
      </div>
    `;
  }

  // 处理发送消息
  async handleSendMessage() {
    const subjectInput = this.container.querySelector('#message-subject');
    const contentInput = this.container.querySelector('#message-content');

    const subject = subjectInput.value.trim();
    const content = contentInput.value.trim();

    if (!subject || !content) {
      this.showNotification('请填写完整的消息内容', 'warning');
      return;
    }

    try {
      await window.authService.sendMessage(subject, content);

      subjectInput.value = '';
      contentInput.value = '';

      this.showNotification('消息发送成功! 医护人员会尽快回复 📨', 'success');
      await this.render();
    } catch (error) {
      console.error('发送消息失败:', error);
      this.showNotification('发送失败: ' + error.message, 'error');
    }
  }

  // 渲染消息列表
  renderMessages() {
    // 按时间排序（最新在前）
    const sortedMessages = [...this.messages].sort((a, b) =>
      new Date(b.created_at) - new Date(a.created_at)
    );

    return `
      <div class="messages-container">
        <h3>💬 与医生的对话</h3>
        <div class="messages-list">
          ${sortedMessages.length === 0 ? `
            <div class="empty-messages">
              <p>暂无消息记录</p>
              <p class="hint">发送消息给医生开始沟通</p>
            </div>
          ` : sortedMessages.map(msg => {
            // 判断消息方向：新版用 sender_role，旧版用 is_sent
            const isSent = msg.sender_role === 'patient' || msg.is_sent;
            const isReceived = !isSent;

            // 获取发送者名称
            const fromName = isSent
              ? '我'
              : (msg.sender?.nickname || msg.sender?.username || msg.from || '医生');

            // 获取消息内容
            const content = msg.content || '';

            return `
              <div class="message-item ${isSent ? 'sent' : 'received'} ${!msg.is_read && isReceived ? 'unread' : ''}"
                   data-message-id="${msg.id}">
                <div class="message-avatar">${isSent ? '👤' : '👨‍⚕️'}</div>
                <div class="message-content">
                  <div class="message-header">
                    <span class="message-from">${fromName}</span>
                    <span class="message-date">${new Date(msg.created_at).toLocaleString('zh-CN')}</span>
                  </div>
                  ${msg.subject && !msg.sender_role ? `<h4 class="message-subject">${msg.subject}</h4>` : ''}
                  <p class="message-preview">${content.substring(0, 80)}${content.length > 80 ? '...' : ''}</p>
                </div>
                ${!msg.is_read && isReceived ? '<span class="unread-badge">新</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // 显示消息详情模态框
  async showMessageModal(messageId) {
    const message = this.messages.find(m => m.id === messageId);
    if (!message) return;

    // 判断消息方向
    const isSent = message.sender_role === 'patient' || message.is_sent;
    const isReceived = !isSent;

    // 标记为已读（只标记接收的消息）
    if (!message.is_read && isReceived) {
      try {
        await window.authService.markMessageRead(messageId);
        message.is_read = true;
      } catch (error) {
        console.error('标记已读失败:', error);
      }
    }

    // 获取发送者名称
    const fromName = isSent
      ? '我'
      : (message.sender?.nickname || message.sender?.username || message.from || '医生');

    // 获取消息内容
    const content = message.content || '';

    this.showModal(`
      <div class="message-detail">
        <div class="message-detail-header">
          <div class="message-detail-avatar">${isSent ? '👤' : '👨‍⚕️'}</div>
          <div class="message-detail-info">
            <h3>${message.subject || (isSent ? '发给医生的消息' : '来自医生的消息')}</h3>
            <p class="message-detail-meta">
              <span>${isSent ? '发送给: 医生' : '来自: ' + fromName}</span>
              <span>${new Date(message.created_at).toLocaleString('zh-CN')}</span>
            </p>
          </div>
        </div>
        <div class="message-detail-content">
          ${content.split('\n').map(line => `<p>${line}</p>`).join('')}
        </div>
      </div>
    `, '关闭');
  }

  // 显示通用模态框
  showModal(content, closeButtonText = '关闭') {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal">
        <button class="modal-close" aria-label="关闭">&times;</button>
        <div class="modal-body">
          ${content}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary modal-close-btn">${closeButtonText}</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeButtons = modal.querySelectorAll('.modal-close, .modal-close-btn');
    closeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        modal.remove();
      });
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  // 显示通知
  showNotification(message, type = 'info') {
    if (window.NotificationManager) {
      window.NotificationManager.show(message, type);
    } else {
      alert(message);
    }
  }

  // 销毁页面
  destroy() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

// 导出供其他模块使用
window.FamilyPage = FamilyPage;
export { FamilyPage };
