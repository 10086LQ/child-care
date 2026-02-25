// 家庭延伸页面 - 完整功能实现
// 导入故事引导对话框组件
import StoryGuideDialog from '../components/story-guide-dialog.js';

class FamilyPage {
  constructor(container, params = {}) {
    this.container = container;
    this.params = params;
    this.completedTasks = this.loadCompletedTasks();
    this.messages = this.loadMessages();
  }

  // 加载已完成的任务
  loadCompletedTasks() {
    try {
      const saved = localStorage.getItem('family_completed_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('加载任务数据失败:', error);
      return [];
    }
  }

  // 保存已完成的任务
  saveCompletedTasks() {
    try {
      localStorage.setItem('family_completed_tasks', JSON.stringify(this.completedTasks));
    } catch (error) {
      console.error('保存任务数据失败:', error);
    }
  }

  // 加载消息
  loadMessages() {
    try {
      const saved = localStorage.getItem('family_messages');
      return saved ? JSON.parse(saved) : this.getDefaultMessages();
    } catch (error) {
      console.error('加载消息失败:', error);
      return this.getDefaultMessages();
    }
  }

  // 保存消息
  saveMessages() {
    try {
      localStorage.setItem('family_messages', JSON.stringify(this.messages));
    } catch (error) {
      console.error('保存消息失败:', error);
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
        unread: true,
        avatar: '👨‍⚕️'
      },
      {
        id: 2,
        from: '王护士',
        subject: '明天的检查安排',
        preview: '明天上午9点需要做常规检查,请提前做好准备...',
        content: '明天上午9点需要做常规检查,请提前做好准备:\n\n1. 早上空腹,不要进食\n2. 穿着宽松舒适的衣服\n3. 提前15分钟到达\n4. 带上孩子喜欢的玩具或绘本\n\n如有任何问题,请随时联系我们。',
        date: '2024-02-09 16:45',
        unread: false,
        avatar: '👩‍⚕️'
      },
      {
        id: 3,
        from: '心理咨询师',
        subject: '绘画作品分析反馈',
        preview: '孩子的画作显示出积极的情绪变化,这是很好的信号...',
        content: '孩子的画作显示出积极的情绪变化,这是很好的信号!\n\n从最近的作品中可以看到:\n- 色彩运用更加丰富明亮\n- 画面构图更加完整\n- 出现了更多积极的元素(太阳、花朵、笑脸等)\n\n这说明艺术疗法对孩子产生了积极影响。建议继续保持每天的创作习惯,让孩子通过艺术自由表达内心感受。',
        date: '2024-02-08 10:20',
        unread: false,
        avatar: '👨‍🏫'
      }
    ];
  }

  // 渲染页面
  render() {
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
        const taskId = parseInt(e.target.dataset.taskId);
        this.handleTaskAction(taskId);
      });
    });

    // 删除自定义任务按钮
    const deleteTaskButtons = this.container.querySelectorAll('.delete-task-btn');
    deleteTaskButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // 阻止事件冒泡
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
    // 默认任务
    const defaultTasks = [
      {
        id: 1,
        title: '画一幅"我的家"',
        description: '用画笔画出你心中温暖的家,可以加上家人、宠物和你喜欢的东西',
        difficulty: '简单',
        duration: '20分钟',
        icon: '🎨',
        status: 'available',
        isCustom: false
      },
      {
        id: 2,
        title: '讲一个勇敢的故事',
        description: '给爸爸妈妈讲一个关于勇敢的故事,可以是你自己的经历',
        difficulty: '简单',
        duration: '15分钟',
        icon: '📖',
        status: 'available',
        isCustom: false
      },
      {
        id: 3,
        title: '制作感恩卡片',
        description: '为医生护士或家人制作一张感恩卡片,表达你的感谢',
        difficulty: '中等',
        duration: '30分钟',
        icon: '💌',
        status: 'available', // 改为直接可用
        isCustom: false
      },
      {
        id: 4,
        title: '情绪日记',
        description: '记录今天的心情,可以用画画或文字的方式',
        difficulty: '简单',
        duration: '10分钟',
        icon: '📝',
        status: 'available',
        isCustom: false
      },
      {
        id: 5,
        title: '放松小练习',
        description: '跟着视频学习深呼吸和放松技巧',
        difficulty: '简单',
        duration: '10分钟',
        icon: '🧘',
        status: 'available',
        isCustom: false
      }
    ];
    
    // 加载自定义任务
    const customTasks = this.loadCustomTasks();
    
    // 合并任务列表
    const allTasks = [...defaultTasks, ...customTasks];

    return allTasks.map(task => {
      const taskCompletion = this.getTaskCompletion(task.id);
      const isCompleted = !!taskCompletion;
      const isLocked = task.status === 'locked';
      
      return `
        <div class="task-card ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''} ${task.isCustom ? 'custom-task' : ''}">
          <div class="task-icon">${task.icon}</div>
          <div class="task-content">
            <h3 class="task-title">
              ${task.title}
              ${task.isCustom ? '<span class="custom-badge">自定义</span>' : ''}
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
              ${isLocked ? 'disabled' : ''}
            >
              ${isLocked ? '🔒 未解锁' : isCompleted ? '✅ 已完成' : '开始任务'}
            </button>
            ${task.isCustom ? `<button class="delete-task-btn" data-task-id="${task.id}" title="删除任务">🗑️</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }
  
  // 加载自定义任务
  loadCustomTasks() {
    try {
      const saved = localStorage.getItem('custom_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('加载自定义任务失败:', error);
      return [];
    }
  }
  
  // 保存自定义任务
  saveCustomTasks(tasks) {
    try {
      localStorage.setItem('custom_tasks', JSON.stringify(tasks));
    } catch (error) {
      console.error('保存自定义任务失败:', error);
    }
  }
  
  // 显示添加任务对话框
  showAddTaskDialog() {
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
    form.addEventListener('submit', (e) => {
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
      
      // 创建新任务
      const customTasks = this.loadCustomTasks();
      const newTask = {
        id: Date.now(), // 使用时间戳作为ID
        title: title,
        description: description,
        difficulty: difficulty,
        duration: duration,
        icon: icon,
        status: 'available',
        isCustom: true,
        createdAt: Date.now()
      };
      
      customTasks.push(newTask);
      this.saveCustomTasks(customTasks);
      
      // 关闭对话框
      document.body.removeChild(dialog);
      
      // 重新渲染页面
      this.render();
      
      // 显示成功提示
      this.showNotification('任务添加成功! 🎉', 'success');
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
  deleteCustomTask(taskId) {
    if (!confirm('确定要删除这个自定义任务吗?')) return;
    
    // 删除任务
    const customTasks = this.loadCustomTasks();
    const filtered = customTasks.filter(t => t.id !== taskId);
    this.saveCustomTasks(filtered);
    
    // 删除任务完成记录
    this.clearTaskCompletion(taskId);
    
    // 重新渲染页面
    this.render();
    
    // 显示提示
    this.showNotification('任务已删除', 'info');
  }

  // 处理任务操作
  handleTaskAction(taskId) {
    // 检查任务是否已完成
    const taskCompletion = this.getTaskCompletion(taskId);
    
    if (taskCompletion) {
      // 已完成的任务,不做任何操作
      console.log('任务已完成,作品ID:', taskCompletion.artworkId);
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
            
            // 显示预览区域
            preview.style.display = 'block';
            saveBtn.disabled = false;
            
            // 停止所有音轨
            stream.getTracks().forEach(track => track.stop());
          };
          
          mediaRecorder.start();
          isRecording = true;
          startTime = Date.now();
          
          // 更新UI
          recordBtn.innerHTML = `
            <span class="record-icon recording">⏹️</span>
            <span class="record-text">停止录音</span>
          `;
          recordBtn.classList.add('recording');
          timer.style.display = 'flex';
          
          // 开始计时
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
          
          // 更新UI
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
      // 转换为base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        const audioData = reader.result;
        
        // 创建故事作品数据
        const artwork = {
          id: Date.now().toString(),
          type: 'story',
          title: '我的勇敢故事',
          timestamp: Date.now(),
          audioData: audioData,
          imageData: this.createStoryPlaceholderImage()
        };
        
        // 保存到本地存储
        if (typeof storageService !== 'undefined') {
          storageService.saveArtwork(artwork);
          
          // 显示成功对话框
          this.showSuccessDialog(artwork.id);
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
    
    // 确定按钮点击事件
    const confirmBtn = dialog.querySelector('#confirm-success-btn');
    confirmBtn.addEventListener('click', () => {
      // 标记任务完成
      try {
        const completions = JSON.parse(localStorage.getItem('task_completions') || '[]');
        
        // 检查是否已存在该任务的完成记录
        const existingIndex = completions.findIndex(c => c.taskId === 2);
        
        const completion = {
          taskId: 2,
          artworkId: artworkId,
          completedAt: Date.now()
        };
        
        if (existingIndex >= 0) {
          // 更新现有记录
          completions[existingIndex] = completion;
        } else {
          // 添加新记录
          completions.push(completion);
        }
        
        localStorage.setItem('task_completions', JSON.stringify(completions));
        console.log('任务完成记录已保存:', completion);
      } catch (error) {
        console.error('保存任务完成记录失败:', error);
      }
      
      // 关闭对话框
      document.body.removeChild(dialog);
      
      // 重新渲染页面,更新按钮状态
      this.render();
    });
    
    // 点击遮罩关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
        // 即使关闭对话框也标记任务完成
        this.markTaskAsCompleted(artworkId);
        this.render();
      }
    });
  }
  
  // 标记任务为已完成的辅助方法
  markTaskAsCompleted(artworkId) {
    try {
      const completions = JSON.parse(localStorage.getItem('task_completions') || '[]');
      
      const existingIndex = completions.findIndex(c => c.taskId === 2);
      
      const completion = {
        taskId: 2,
        artworkId: artworkId,
        completedAt: Date.now()
      };
      
      if (existingIndex >= 0) {
        completions[existingIndex] = completion;
      } else {
        completions.push(completion);
      }
      
      localStorage.setItem('task_completions', JSON.stringify(completions));
      console.log('任务完成记录已保存:', completion);
    } catch (error) {
      console.error('保存任务完成记录失败:', error);
    }
  }
  
  // 创建故事占位图
  createStoryPlaceholderImage() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    // 渐变背景 - 更柔和的粉色到紫色渐变
    const gradient = ctx.createLinearGradient(0, 0, 600, 600);
    gradient.addColorStop(0, '#FFB6D9');
    gradient.addColorStop(0.5, '#FFA8D5');
    gradient.addColorStop(1, '#FF9ACF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 600);
    
    // 添加装饰性圆点
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * 600;
      const y = Math.random() * 600;
      const radius = Math.random() * 15 + 5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // 绘制白色圆形背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(300, 220, 100, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制书本图标
    ctx.font = 'bold 100px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📖', 300, 220);
    
    // 绘制标题文字 - 添加阴影效果
    ctx.font = 'bold 48px "Microsoft YaHei", Arial, sans-serif';
    ctx.fillStyle = 'white';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText('我的勇敢故事', 300, 420);
    
    // 绘制装饰线条
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(150, 480);
    ctx.lineTo(450, 480);
    ctx.stroke();
    
    // 添加小星星装饰
    const stars = ['⭐', '✨', '💫'];
    ctx.font = 'bold 30px Arial';
    ctx.shadowBlur = 5;
    for (let i = 0; i < 3; i++) {
      const x = 150 + i * 150;
      const y = 520;
      ctx.fillText(stars[i], x, y);
    }
    
    return canvas.toDataURL('image/png');
  }
  
  // 查看故事作品
  viewStoryArtwork(artworkId) {
    const artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const artwork = artworks.find(a => a.id === artworkId);
    
    if (!artwork) {
      this.showNotification('找不到这个故事作品', 'error');
      return;
    }
    
    // 创建故事播放对话框
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal story-player-modal">
        <button class="modal-close" aria-label="关闭">&times;</button>
        <div class="modal-body">
          <div class="story-player">
            <div class="story-header">
              <h2>📖 ${artwork.title}</h2>
              <p class="story-meta">${artwork.description}</p>
              <p class="story-date">创作于 ${new Date(artwork.createdAt).toLocaleString('zh-CN')}</p>
            </div>
            
            <div class="story-audio-player">
              <div class="audio-controls">
                <button class="btn-play-story" id="play-story-btn">
                  <span class="icon">▶️</span>
                  <span class="text">播放完整故事</span>
                </button>
                <button class="btn-pause-story" id="pause-story-btn" style="display: none;">
                  <span class="icon">⏸️</span>
                  <span class="text">暂停</span>
                </button>
              </div>
              
              <div class="audio-progress">
                <div class="progress-bar">
                  <div class="progress-fill" id="audio-progress-fill"></div>
                </div>
                <div class="progress-time">
                  <span id="current-time">00:00</span>
                  <span id="total-time">${Math.floor(artwork.totalDuration / 60)}:${String(artwork.totalDuration % 60).padStart(2, '0')}</span>
                </div>
              </div>
            </div>
            
            <div class="story-segments">
              <h3>故事片段</h3>
              <div class="segments-list">
                ${artwork.segments.map((segment, index) => `
                  <div class="segment-item">
                    <span class="segment-number">${index + 1}</span>
                    <span class="segment-question">${segment.question}</span>
                    <span class="segment-duration">${segment.duration}秒</span>
                    <button class="btn-play-segment" data-index="${index}">
                      <span>▶️</span>
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary modal-close-btn">关闭</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // 创建音频元素
    const audio = new Audio(artwork.audio);
    let isPlaying = false;
    
    // 播放按钮
    const playBtn = modal.querySelector('#play-story-btn');
    const pauseBtn = modal.querySelector('#pause-story-btn');
    
    playBtn.addEventListener('click', () => {
      audio.play();
      playBtn.style.display = 'none';
      pauseBtn.style.display = 'flex';
      isPlaying = true;
    });
    
    pauseBtn.addEventListener('click', () => {
      audio.pause();
      pauseBtn.style.display = 'none';
      playBtn.style.display = 'flex';
      isPlaying = false;
    });
    
    // 更新进度条
    audio.addEventListener('timeupdate', () => {
      const progress = (audio.currentTime / audio.duration) * 100;
      modal.querySelector('#audio-progress-fill').style.width = `${progress}%`;
      
      const currentMinutes = Math.floor(audio.currentTime / 60);
      const currentSeconds = Math.floor(audio.currentTime % 60);
      modal.querySelector('#current-time').textContent = 
        `${String(currentMinutes).padStart(2, '0')}:${String(currentSeconds).padStart(2, '0')}`;
    });
    
    // 播放结束
    audio.addEventListener('ended', () => {
      pauseBtn.style.display = 'none';
      playBtn.style.display = 'flex';
      isPlaying = false;
      modal.querySelector('#audio-progress-fill').style.width = '0%';
      modal.querySelector('#current-time').textContent = '00:00';
    });
    
    // 播放片段按钮
    modal.querySelectorAll('.btn-play-segment').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.currentTarget.dataset.index);
        const segment = artwork.segments[index];
        
        // 停止主音频
        audio.pause();
        pauseBtn.style.display = 'none';
        playBtn.style.display = 'flex';
        
        // 播放片段
        const segmentAudio = new Audio(segment.audio);
        segmentAudio.play();
      });
    });
    
    // 关闭按钮
    const closeButtons = modal.querySelectorAll('.modal-close, .modal-close-btn');
    closeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        audio.pause();
        modal.remove();
      });
    });
    
    // 点击背景关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        audio.pause();
        modal.remove();
      }
    });
  }
  
  // 开始任务
  startTask(taskId) {
    // 保存任务ID到sessionStorage,绘画板页面会读取
    sessionStorage.setItem('current_task_id', taskId);
    
    // 跳转到绘画板
    if (typeof router !== 'undefined') {
      router.navigate('/drawing-board');
    } else {
      window.location.href = '/drawing-board';
    }
  }
  
  // 查看任务作品
  viewTaskArtwork(artworkId) {
    const artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const artwork = artworks.find(a => a.id === artworkId);
    
    if (!artwork) {
      this.showNotification('找不到这个作品', 'error');
      return;
    }
    
    // 如果是故事类型,使用故事播放器
    if (artwork.type === 'story') {
      this.viewStoryArtwork(artworkId);
      return;
    }
    
    // 否则跳转到作品集页面
    if (typeof router !== 'undefined') {
      router.navigate('/portfolio', { viewArtworkId: artworkId });
    } else {
      window.location.href = `/portfolio?viewArtworkId=${artworkId}`;
    }
  }
  
  // 获取任务完成信息
  getTaskCompletion(taskId) {
    const completions = JSON.parse(localStorage.getItem('task_completions') || '[]');
    const completion = completions.find(c => c.taskId === taskId);
    
    // 如果找到完成记录,验证作品是否还存在
    if (completion) {
      // 检查作品是否存在
      const artwork = storageService.getArtwork(completion.artworkId);
      if (!artwork) {
        // 作品不存在,清除完成记录
        this.clearTaskCompletion(taskId);
        return null;
      }
    }
    
    return completion;
  }
  
  // 清除任务完成记录
  clearTaskCompletion(taskId) {
    try {
      const completions = JSON.parse(localStorage.getItem('task_completions') || '[]');
      const filtered = completions.filter(c => c.taskId !== taskId);
      localStorage.setItem('task_completions', JSON.stringify(filtered));
      console.log('任务完成记录已清除:', taskId);
    } catch (error) {
      console.error('清除任务完成记录失败:', error);
    }
  }
  
  // 获取已完成的任务数量
  getCompletedTasksCount() {
    const completions = JSON.parse(localStorage.getItem('task_completions') || '[]');
    
    // 验证每个完成记录对应的作品是否还存在
    let validCount = 0;
    for (const completion of completions) {
      const artwork = storageService.getArtwork(completion.artworkId);
      if (artwork) {
        validCount++;
      }
    }
    
    return validCount;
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
        excerpt: '了解孩子恐惧的根源,用正确的方法引导和安抚...',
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

          <p><strong>3. 积极强化</strong></p>
          <ul>
            <li>表扬孩子的勇敢行为</li>
            <li>就医后给予适当的奖励</li>
            <li>分享积极的就医经历</li>
          </ul>

          <h4>三、艺术疗法的应用</h4>
          <p>绘画和手工活动可以帮助孩子:</p>
          <ul>
            <li>表达内心的恐惧和焦虑</li>
            <li>建立对医疗过程的掌控感</li>
            <li>转移注意力,减轻紧张情绪</li>
          </ul>

          <p class="article-conclusion">记住,每个孩子都是独特的,需要根据孩子的年龄和性格特点选择合适的方法。如果孩子的恐惧持续严重,建议寻求专业心理咨询师的帮助。</p>
        `
      },
      {
        id: 2,
        title: '艺术疗法在儿童情绪管理中的应用',
        author: '艺术治疗师 王老师',
        date: '2024-02-08',
        cover: '🎨',
        excerpt: '通过绘画、手工等艺术活动,帮助孩子表达情绪...',
        content: `
          <h3>艺术疗法在儿童情绪管理中的应用</h3>
          <p class="article-meta">作者: 艺术治疗师 王老师 | 发布时间: 2024-02-08</p>
          
          <h4>什么是艺术疗法?</h4>
          <p>艺术疗法是一种通过创作艺术作品来表达情感、探索内心世界的心理治疗方法。对于儿童来说,艺术创作是一种自然而有效的情绪表达方式。</p>

          <h4>艺术疗法的优势</h4>
          <ul>
            <li><strong>非语言表达:</strong> 适合语言表达能力有限的儿童</li>
            <li><strong>安全的宣泄:</strong> 提供安全的情绪释放渠道</li>
            <li><strong>增强自信:</strong> 完成作品带来成就感</li>
            <li><strong>促进沟通:</strong> 作品成为与他人交流的桥梁</li>
          </ul>

          <h4>常用的艺术疗法技巧</h4>
          <p><strong>1. 自由绘画</strong></p>
          <p>让孩子随意画出心中所想,不加任何限制和评判。</p>

          <p><strong>2. 情绪色彩</strong></p>
          <p>用不同颜色代表不同情绪,帮助孩子识别和表达感受。</p>

          <p><strong>3. 故事创作</strong></p>
          <p>通过画面讲述故事,表达内心的想法和经历。</p>

          <p><strong>4. 拼贴艺术</strong></p>
          <p>使用各种材料进行拼贴,培养创造力和专注力。</p>

          <h4>家长如何支持</h4>
          <ul>
            <li>提供丰富的艺术材料</li>
            <li>创造安静舒适的创作环境</li>
            <li>不要过度解读或评判作品</li>
            <li>鼓励孩子分享创作过程和感受</li>
            <li>保存孩子的作品,建立成长档案</li>
          </ul>

          <p class="article-conclusion">艺术疗法不需要专业的绘画技巧,重要的是创作过程本身。让我们用艺术的力量,帮助孩子建立健康的情绪管理能力!</p>
        `
      },
      {
        id: 3,
        title: '住院期间如何陪伴孩子',
        author: '护理专家 张护士',
        date: '2024-02-05',
        cover: '❤️',
        excerpt: '给家长的实用建议,让孩子在医院也能感到安心...',
        content: `
          <h3>住院期间如何陪伴孩子</h3>
          <p class="article-meta">作者: 护理专家 张护士 | 发布时间: 2024-02-05</p>
          
          <h4>建立安全感</h4>
          <p><strong>1. 保持陪伴</strong></p>
          <ul>
            <li>尽可能多地陪在孩子身边</li>
            <li>如需离开,提前告知并说明返回时间</li>
            <li>保持承诺,建立信任</li>
          </ul>

          <p><strong>2. 维持日常习惯</strong></p>
          <ul>
            <li>保持规律的作息时间</li>
            <li>继续睡前故事等日常仪式</li>
            <li>带上孩子熟悉的物品</li>
          </ul>

          <h4>情绪支持技巧</h4>
          <p><strong>1. 倾听和理解</strong></p>
          <ul>
            <li>认真倾听孩子的感受</li>
            <li>用简单的语言确认情绪</li>
            <li>避免说"不要哭"等否定性话语</li>
          </ul>

          <p><strong>2. 提供选择</strong></p>
          <ul>
            <li>在可能的范围内给予选择权</li>
            <li>例如:选择打针的手臂、选择餐食等</li>
            <li>增强孩子的控制感</li>
          </ul>

          <h4>丰富住院生活</h4>
          <p><strong>1. 娱乐活动</strong></p>
          <ul>
            <li>准备绘本、玩具、平板电脑等</li>
            <li>进行简单的手工活动</li>
            <li>观看适合的动画片或视频</li>
          </ul>

          <p><strong>2. 社交互动</strong></p>
          <ul>
            <li>与病房其他小朋友交流</li>
            <li>通过视频与家人朋友联系</li>
            <li>参与医院组织的活动</li>
          </ul>

          <h4>照顾好自己</h4>
          <p>家长也需要关注自己的身心健康:</p>
          <ul>
            <li>保证充足的休息</li>
            <li>寻求家人朋友的支持</li>
            <li>必要时寻求专业心理咨询</li>
            <li>保持积极乐观的态度</li>
          </ul>

          <p class="article-conclusion">记住,您的情绪状态会直接影响孩子。保持冷静和乐观,是给孩子最好的支持!</p>
        `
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
        author: '儿童心理专家 李医生',
        date: '2024-02-10',
        cover: '📚',
        excerpt: '了解孩子恐惧的根源,用正确的方法引导和安抚...',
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

          <p><strong>3. 积极强化</strong></p>
          <ul>
            <li>表扬孩子的勇敢行为</li>
            <li>就医后给予适当的奖励</li>
            <li>分享积极的就医经历</li>
          </ul>

          <h4>三、艺术疗法的应用</h4>
          <p>绘画和手工活动可以帮助孩子:</p>
          <ul>
            <li>表达内心的恐惧和焦虑</li>
            <li>建立对医疗过程的掌控感</li>
            <li>转移注意力,减轻紧张情绪</li>
          </ul>

          <p class="article-conclusion">记住,每个孩子都是独特的,需要根据孩子的年龄和性格特点选择合适的方法。如果孩子的恐惧持续严重,建议寻求专业心理咨询师的帮助。</p>
        `
      },
      {
        id: 2,
        title: '艺术疗法在儿童情绪管理中的应用',
        author: '艺术治疗师 王老师',
        date: '2024-02-08',
        cover: '🎨',
        excerpt: '通过绘画、手工等艺术活动,帮助孩子表达情绪...',
        content: `
          <h3>艺术疗法在儿童情绪管理中的应用</h3>
          <p class="article-meta">作者: 艺术治疗师 王老师 | 发布时间: 2024-02-08</p>
          
          <h4>什么是艺术疗法?</h4>
          <p>艺术疗法是一种通过创作艺术作品来表达情感、探索内心世界的心理治疗方法。对于儿童来说,艺术创作是一种自然而有效的情绪表达方式。</p>

          <h4>艺术疗法的优势</h4>
          <ul>
            <li><strong>非语言表达:</strong> 适合语言表达能力有限的儿童</li>
            <li><strong>安全的宣泄:</strong> 提供安全的情绪释放渠道</li>
            <li><strong>增强自信:</strong> 完成作品带来成就感</li>
            <li><strong>促进沟通:</strong> 作品成为与他人交流的桥梁</li>
          </ul>

          <h4>常用的艺术疗法技巧</h4>
          <p><strong>1. 自由绘画</strong></p>
          <p>让孩子随意画出心中所想,不加任何限制和评判。</p>

          <p><strong>2. 情绪色彩</strong></p>
          <p>用不同颜色代表不同情绪,帮助孩子识别和表达感受。</p>

          <p><strong>3. 故事创作</strong></p>
          <p>通过画面讲述故事,表达内心的想法和经历。</p>

          <p><strong>4. 拼贴艺术</strong></p>
          <p>使用各种材料进行拼贴,培养创造力和专注力。</p>

          <h4>家长如何支持</h4>
          <ul>
            <li>提供丰富的艺术材料</li>
            <li>创造安静舒适的创作环境</li>
            <li>不要过度解读或评判作品</li>
            <li>鼓励孩子分享创作过程和感受</li>
            <li>保存孩子的作品,建立成长档案</li>
          </ul>

          <p class="article-conclusion">艺术疗法不需要专业的绘画技巧,重要的是创作过程本身。让我们用艺术的力量,帮助孩子建立健康的情绪管理能力!</p>
        `
      },
      {
        id: 3,
        title: '住院期间如何陪伴孩子',
        author: '护理专家 张护士',
        date: '2024-02-05',
        cover: '❤️',
        excerpt: '给家长的实用建议,让孩子在医院也能感到安心...',
        content: `
          <h3>住院期间如何陪伴孩子</h3>
          <p class="article-meta">作者: 护理专家 张护士 | 发布时间: 2024-02-05</p>
          
          <h4>建立安全感</h4>
          <p><strong>1. 保持陪伴</strong></p>
          <ul>
            <li>尽可能多地陪在孩子身边</li>
            <li>如需离开,提前告知并说明返回时间</li>
            <li>保持承诺,建立信任</li>
          </ul>

          <p><strong>2. 维持日常习惯</strong></p>
          <ul>
            <li>保持规律的作息时间</li>
            <li>继续睡前故事等日常仪式</li>
            <li>带上孩子熟悉的物品</li>
          </ul>

          <h4>情绪支持技巧</h4>
          <p><strong>1. 倾听和理解</strong></p>
          <ul>
            <li>认真倾听孩子的感受</li>
            <li>用简单的语言确认情绪</li>
            <li>避免说"不要哭"等否定性话语</li>
          </ul>

          <p><strong>2. 提供选择</strong></p>
          <ul>
            <li>在可能的范围内给予选择权</li>
            <li>例如:选择打针的手臂、选择餐食等</li>
            <li>增强孩子的控制感</li>
          </ul>

          <h4>丰富住院生活</h4>
          <p><strong>1. 娱乐活动</strong></p>
          <ul>
            <li>准备绘本、玩具、平板电脑等</li>
            <li>进行简单的手工活动</li>
            <li>观看适合的动画片或视频</li>
          </ul>

          <p><strong>2. 社交互动</strong></p>
          <ul>
            <li>与病房其他小朋友交流</li>
            <li>通过视频与家人朋友联系</li>
            <li>参与医院组织的活动</li>
          </ul>

          <h4>照顾好自己</h4>
          <p>家长也需要关注自己的身心健康:</p>
          <ul>
            <li>保证充足的休息</li>
            <li>寻求家人朋友的支持</li>
            <li>必要时寻求专业心理咨询</li>
            <li>保持积极乐观的态度</li>
          </ul>

          <p class="article-conclusion">记住,您的情绪状态会直接影响孩子。保持冷静和乐观,是给孩子最好的支持!</p>
        `
      }
    ];

    const article = articles.find(a => a.id === articleId);
    if (!article) return;

    this.showModal(`
      <div class="article-modal-content">
        ${article.content}
      </div>
    `, '关闭');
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
    const videos = [
      {
        id: 1,
        title: '亲子沟通技巧',
        description: '学习如何与孩子进行有效沟通,建立良好的亲子关系。'
      },
      {
        id: 2,
        title: '儿童情绪识别指南',
        description: '帮助家长识别和理解孩子的各种情绪表现。'
      },
      {
        id: 3,
        title: '如何建立安全感',
        description: '通过日常互动帮助孩子建立稳定的安全感。'
      }
    ];

    const video = videos.find(v => v.id === videoId);
    if (!video) return;

    this.showModal(`
      <div class="video-modal-content">
        <h3>${video.title}</h3>
        <p>${video.description}</p>
        <div class="video-placeholder">
          <div class="video-icon">🎬</div>
          <p>视频播放功能即将推出</p>
          <p class="video-tip">未来将集成真实的教学视频内容</p>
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
  handleSendMessage() {
    const subjectInput = this.container.querySelector('#message-subject');
    const contentInput = this.container.querySelector('#message-content');
    
    const subject = subjectInput.value.trim();
    const content = contentInput.value.trim();

    if (!subject || !content) {
      this.showNotification('请填写完整的消息内容', 'warning');
      return;
    }

    // 创建新消息
    const newMessage = {
      id: Date.now(),
      from: '我',
      subject: subject,
      preview: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      content: content,
      date: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      unread: false,
      avatar: '👤',
      isSent: true
    };

    // 添加到消息列表
    this.messages.unshift(newMessage);
    this.saveMessages();

    // 清空表单
    subjectInput.value = '';
    contentInput.value = '';

    // 显示成功提示
    this.showNotification('消息发送成功! 医护人员会尽快回复 📨', 'success');

    // 重新渲染页面
    this.render();
  }

  // 渲染消息列表
  renderMessages() {
    return `
      <div class="messages-container">
        <h3>消息记录</h3>
        <div class="messages-list">
          ${this.messages.map(msg => `
            <div class="message-item ${msg.unread ? 'unread' : ''} ${msg.isSent ? 'sent' : ''}" data-message-id="${msg.id}">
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

  // 显示消息详情模态框
  showMessageModal(messageId) {
    const message = this.messages.find(m => m.id === messageId);
    if (!message) return;

    // 标记为已读
    if (message.unread) {
      message.unread = false;
      this.saveMessages();
    }

    this.showModal(`
      <div class="message-detail">
        <div class="message-detail-header">
          <div class="message-detail-avatar">${message.avatar}</div>
          <div class="message-detail-info">
            <h3>${message.subject}</h3>
            <p class="message-detail-meta">
              <span>来自: ${message.from}</span>
              <span>${message.date}</span>
            </p>
          </div>
        </div>
        <div class="message-detail-content">
          ${message.content.split('\n').map(line => `<p>${line}</p>`).join('')}
        </div>
      </div>
    `, '关闭');

    // 重新渲染消息列表以更新未读状态
    const messagesList = this.container.querySelector('.messages-list');
    if (messagesList) {
      messagesList.innerHTML = this.messages.map(msg => `
        <div class="message-item ${msg.unread ? 'unread' : ''} ${msg.isSent ? 'sent' : ''}" data-message-id="${msg.id}">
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
      `).join('');

      // 重新绑定消息项点击事件
      const messageItems = messagesList.querySelectorAll('.message-item');
      messageItems.forEach(item => {
        item.addEventListener('click', (e) => {
          const msgId = parseInt(e.currentTarget.dataset.messageId);
          this.showMessageModal(msgId);
        });
      });
    }
  }

  // 显示通用模态框
  showModal(content, closeButtonText = '关闭') {
    // 创建模态框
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

    // 绑定关闭事件
    const closeButtons = modal.querySelectorAll('.modal-close, .modal-close-btn');
    closeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        modal.remove();
      });
    });

    // 点击背景关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  // 显示通知
  showNotification(message, type = 'info') {
    // 使用全局通知系统
    if (window.NotificationManager) {
      window.NotificationManager.show(message, type);
    } else {
      // 降级方案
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
