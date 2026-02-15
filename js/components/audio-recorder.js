/**
 * 录音器组件 - 语音故事录制界面
 * 提供录音、停止、播放预览、重新录制、暂停、音量可视化等功能
 */

class AudioRecorderComponent {
    constructor(container, audioService) {
        this.container = container;
        this.audioService = audioService;
        this.isRecording = false;
        this.isPaused = false;
        this.recordedAudio = null; // Base64格式的音频数据
        this.recordingStartTime = null;
        this.recordingTimer = null;
        this.recordingDuration = 0;
        this.pausedDuration = 0;
        this.pauseStartTime = null;
        this.maxRecordingTime = 180000; // 最大录音时长3分钟
        
        // 音量可视化
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.animationId = null;
        
        // 绑定事件处理器
        this.handleRecordClick = this.handleRecordClick.bind(this);
        this.handleStopClick = this.handleStopClick.bind(this);
        this.handlePauseClick = this.handlePauseClick.bind(this);
        this.handlePlayClick = this.handlePlayClick.bind(this);
        this.handleResetClick = this.handleResetClick.bind(this);
        this.handleSaveClick = this.handleSaveClick.bind(this);
        
        // 监听音频服务事件
        this.setupEventListeners();
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        EventBus.on('audio:recording-started', () => {
            this.onRecordingStarted();
        });

        EventBus.on('audio:recording-stopped', () => {
            this.onRecordingStopped();
        });

        EventBus.on('audio:recording-completed', async (data) => {
            await this.onRecordingCompleted(data.blob);
        });

        EventBus.on('audio:playback-started', () => {
            this.onPlaybackStarted();
        });

        EventBus.on('audio:playback-ended', () => {
            this.onPlaybackEnded();
        });

        EventBus.on('audio:playback-stopped', () => {
            this.onPlaybackStopped();
        });

        EventBus.on('audio:error', (error) => {
            this.onAudioError(error);
        });
    }

    /**
     * 初始化组件
     */
    init() {
        this.render();
        this.attachEventListeners();
    }

    /**
     * 渲染组件UI
     */
    render() {
        this.container.innerHTML = `
            <div class="audio-recorder">
                <div class="recorder-header">
                    <h3>🎤 语音故事录制</h3>
                    <p class="recorder-hint">为你的作品录制一段精彩的语音故事吧！</p>
                </div>

                <div class="recorder-status">
                    <div class="status-indicator" data-status="idle">
                        <span class="status-icon">⏸️</span>
                        <span class="status-text">准备录音</span>
                    </div>
                    <div class="recording-timer" style="display: none;">
                        <span class="timer-text">00:00</span>
                        <span class="timer-max"> / 03:00</span>
                    </div>
                </div>

                <!-- 音量可视化 -->
                <div class="volume-visualizer" style="display: none;">
                    <canvas id="volume-canvas" width="300" height="60"></canvas>
                </div>

                <div class="recorder-controls">
                    <!-- 录音按钮 -->
                    <button class="btn-record" data-action="record" title="开始录音">
                        <span class="btn-icon">🎙️</span>
                        <span class="btn-text">开始录音</span>
                    </button>

                    <!-- 暂停按钮 -->
                    <button class="btn-pause" data-action="pause" style="display: none;" title="暂停录音">
                        <span class="btn-icon">⏸️</span>
                        <span class="btn-text">暂停</span>
                    </button>

                    <!-- 继续录音按钮 -->
                    <button class="btn-resume" data-action="resume" style="display: none;" title="继续录音">
                        <span class="btn-icon">▶️</span>
                        <span class="btn-text">继续</span>
                    </button>

                    <!-- 停止录音按钮 -->
                    <button class="btn-stop" data-action="stop" style="display: none;" title="停止录音">
                        <span class="btn-icon">⏹️</span>
                        <span class="btn-text">停止录音</span>
                    </button>

                    <!-- 播放预览按钮 -->
                    <button class="btn-play" data-action="play" style="display: none;" title="播放预览">
                        <span class="btn-icon">▶️</span>
                        <span class="btn-text">播放预览</span>
                    </button>

                    <!-- 重新录制按钮 -->
                    <button class="btn-reset" data-action="reset" style="display: none;" title="重新录制">
                        <span class="btn-icon">🔄</span>
                        <span class="btn-text">重新录制</span>
                    </button>

                    <!-- 保存按钮 -->
                    <button class="btn-save" data-action="save" style="display: none;" title="保存录音">
                        <span class="btn-icon">💾</span>
                        <span class="btn-text">保存录音</span>
                    </button>
                </div>

                <div class="recorder-info">
                    <p class="info-text">💡 点击"开始录音"按钮，讲述你的创作故事</p>
                    <p class="info-tips">✨ 提示：最长可录制3分钟，支持暂停和继续</p>
                </div>

                <!-- 录音列表（显示历史录音） -->
                <div class="recording-history" style="display: none;">
                    <h4>📝 录音记录</h4>
                    <div class="history-list"></div>
                </div>
            </div>
        `;
    }

    /**
     * 附加事件监听器
     */
    attachEventListeners() {
        const recordBtn = this.container.querySelector('[data-action="record"]');
        const stopBtn = this.container.querySelector('[data-action="stop"]');
        const pauseBtn = this.container.querySelector('[data-action="pause"]');
        const resumeBtn = this.container.querySelector('[data-action="resume"]');
        const playBtn = this.container.querySelector('[data-action="play"]');
        const resetBtn = this.container.querySelector('[data-action="reset"]');
        const saveBtn = this.container.querySelector('[data-action="save"]');

        if (recordBtn) recordBtn.addEventListener('click', this.handleRecordClick);
        if (stopBtn) stopBtn.addEventListener('click', this.handleStopClick);
        if (pauseBtn) pauseBtn.addEventListener('click', this.handlePauseClick);
        if (resumeBtn) resumeBtn.addEventListener('click', this.handleRecordClick); // 继续录音
        if (playBtn) playBtn.addEventListener('click', this.handlePlayClick);
        if (resetBtn) resetBtn.addEventListener('click', this.handleResetClick);
        if (saveBtn) saveBtn.addEventListener('click', this.handleSaveClick);
    }

    /**
     * 处理暂停按钮点击
     */
    handlePauseClick() {
        if (!this.isRecording || this.isPaused) return;
        
        this.isPaused = true;
        this.pauseStartTime = Date.now();
        
        // 更新UI
        this.updateStatus('paused', '已暂停');
        this.hideButton('pause');
        this.showButton('resume');
        this.showButton('stop');
        this.updateInfo('⏸️ 录音已暂停，点击"继续"恢复录音');
        
        // 停止音量可视化
        this.stopVolumeVisualization();
    }

    /**
     * 处理保存按钮点击
     */
    handleSaveClick() {
        if (!this.recordedAudio) {
            this.updateInfo('❌ 没有可保存的录音');
            return;
        }
        
        // 触发保存事件
        EventBus.emit('recorder:save-requested', {
            audioData: this.recordedAudio,
            duration: this.recordingDuration
        });
        
        this.updateInfo('✅ 录音已保存！');
        this.showButton('save');
    }

    /**
     * 处理录音按钮点击
     */
    async handleRecordClick() {
        // 如果是暂停状态，恢复录音
        if (this.isPaused) {
            this.isPaused = false;
            this.pausedDuration += Date.now() - this.pauseStartTime;
            this.pauseStartTime = null;
            
            // 更新UI
            this.updateStatus('recording', '正在录音...');
            this.hideButton('resume');
            this.showButton('pause');
            this.showButton('stop');
            this.updateInfo('🎙️ 继续录音中，说出你的故事吧！');
            
            // 恢复音量可视化
            this.startVolumeVisualization();
            return;
        }
        
        const success = await this.audioService.startRecording();
        if (!success) {
            this.updateStatus('error', '无法开始录音');
        }
    }

    /**
     * 处理停止录音按钮点击
     */
    async handleStopClick() {
        try {
            await this.audioService.stopRecording();
        } catch (error) {
            console.error('停止录音失败:', error);
            this.updateStatus('error', '停止录音失败');
        }
    }

    /**
     * 处理播放按钮点击
     */
    async handlePlayClick() {
        if (!this.recordedAudio) {
            console.warn('没有可播放的音频');
            return;
        }

        const playBtn = this.container.querySelector('[data-action="play"]');
        
        // 如果正在播放,则停止
        if (this.audioService.isCurrentlyPlaying()) {
            this.audioService.stopAudio();
            if (playBtn) {
                playBtn.querySelector('.btn-icon').textContent = '▶️';
                playBtn.querySelector('.btn-text').textContent = '播放预览';
            }
        } else {
            // 开始播放
            await this.audioService.playAudio(this.recordedAudio);
        }
    }

    /**
     * 处理重新录制按钮点击
     */
    handleResetClick() {
        // 确认对话框
        if (this.recordedAudio) {
            const confirmed = confirm('确定要重新录制吗?当前的录音将被删除。');
            if (!confirmed) return;
        }

        this.reset();
    }

    /**
     * 录音开始时的回调
     */
    onRecordingStarted() {
        this.isRecording = true;
        this.isPaused = false;
        this.recordingStartTime = Date.now();
        this.recordingDuration = 0;
        this.pausedDuration = 0;

        // 更新UI状态
        this.updateStatus('recording', '正在录音...');
        this.showButton('pause');
        this.showButton('stop');
        this.hideButton('record');
        this.hideButton('resume');
        this.hideButton('play');
        this.hideButton('reset');
        this.hideButton('save');

        // 显示并启动计时器
        this.showTimer();
        this.startTimer();

        // 显示音量可视化
        this.showVolumeVisualizer();
        this.startVolumeVisualization();

        // 更新提示信息
        this.updateInfo('🎙️ 正在录音中，说出你的故事吧！可以随时暂停');
    }

    /**
     * 录音停止时的回调
     */
    onRecordingStopped() {
        this.isRecording = false;
        this.stopTimer();
        this.updateStatus('processing', '处理中...');
    }

    /**
     * 录音完成时的回调
     */
    async onRecordingCompleted(audioBlob) {
        try {
            // 转换为Base64
            this.recordedAudio = await this.audioService.blobToBase64(audioBlob);

            // 更新UI状态
            this.updateStatus('completed', '录音完成!');
            this.hideButton('stop');
            this.hideButton('pause');
            this.hideButton('resume');
            this.showButton('play');
            this.showButton('reset');
            this.showButton('save');
            this.hideTimer();
            this.hideVolumeVisualizer();

            // 更新提示信息
            const duration = Math.floor(this.recordingDuration / 1000);
            this.updateInfo(`✅ 录音完成！时长: ${duration}秒。可以播放预览或保存`);

            // 触发录音完成事件
            EventBus.emit('recorder:completed', {
                audioData: this.recordedAudio,
                duration: this.recordingDuration
            });

        } catch (error) {
            console.error('处理录音数据失败:', error);
            this.updateStatus('error', '处理录音失败');
            this.reset();
        }
    }

    /**
     * 播放开始时的回调
     */
    onPlaybackStarted() {
        const playBtn = this.container.querySelector('[data-action="play"]');
        if (playBtn) {
            playBtn.querySelector('.btn-icon').textContent = '⏸️';
            playBtn.querySelector('.btn-text').textContent = '停止播放';
        }
        this.updateStatus('playing', '正在播放...');
    }

    /**
     * 播放结束时的回调
     */
    onPlaybackEnded() {
        const playBtn = this.container.querySelector('[data-action="play"]');
        if (playBtn) {
            playBtn.querySelector('.btn-icon').textContent = '▶️';
            playBtn.querySelector('.btn-text').textContent = '播放预览';
        }
        this.updateStatus('completed', '录音完成!');
    }

    /**
     * 播放停止时的回调
     */
    onPlaybackStopped() {
        const playBtn = this.container.querySelector('[data-action="play"]');
        if (playBtn) {
            playBtn.querySelector('.btn-icon').textContent = '▶️';
            playBtn.querySelector('.btn-text').textContent = '播放预览';
        }
    }

    /**
     * 音频错误时的回调
     */
    onAudioError(error) {
        console.error('音频错误:', error);
        this.updateStatus('error', error.message || '发生错误');
        
        // 如果正在录音,重置状态
        if (this.isRecording) {
            this.isRecording = false;
            this.stopTimer();
            this.hideButton('stop');
            this.showButton('record');
            this.hideTimer();
        }

        // 显示错误信息
        this.updateInfo(`❌ ${error.message || '发生错误,请重试'}`);
    }

    /**
     * 更新状态指示器
     */
    updateStatus(status, text) {
        const statusIndicator = this.container.querySelector('.status-indicator');
        const statusText = this.container.querySelector('.status-text');
        
        if (statusIndicator) {
            statusIndicator.setAttribute('data-status', status);
        }

        if (statusText) {
            statusText.textContent = text;
        }

        // 更新状态图标
        const statusIcon = this.container.querySelector('.status-icon');
        if (statusIcon) {
            const icons = {
                idle: '⏸️',
                recording: '🔴',
                paused: '⏸️',
                processing: '⏳',
                completed: '✅',
                playing: '▶️',
                error: '❌'
            };
            statusIcon.textContent = icons[status] || '⏸️';
        }
    }

    /**
     * 显示音量可视化器
     */
    showVolumeVisualizer() {
        const visualizer = this.container.querySelector('.volume-visualizer');
        if (visualizer) visualizer.style.display = 'block';
    }

    /**
     * 隐藏音量可视化器
     */
    hideVolumeVisualizer() {
        const visualizer = this.container.querySelector('.volume-visualizer');
        if (visualizer) visualizer.style.display = 'none';
    }

    /**
     * 启动音量可视化
     */
    async startVolumeVisualization() {
        try {
            // 创建音频上下文
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            // 创建分析器
            if (!this.analyser) {
                this.analyser = this.audioContext.createAnalyser();
                this.analyser.fftSize = 256;
                const bufferLength = this.analyser.frequencyBinCount;
                this.dataArray = new Uint8Array(bufferLength);

                // 连接音频流
                if (this.audioService.stream) {
                    const source = this.audioContext.createMediaStreamSource(this.audioService.stream);
                    source.connect(this.analyser);
                }
            }

            // 开始绘制
            this.drawVolumeVisualization();
        } catch (error) {
            console.error('启动音量可视化失败:', error);
        }
    }

    /**
     * 停止音量可视化
     */
    stopVolumeVisualization() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * 绘制音量可视化
     */
    drawVolumeVisualization() {
        if (!this.analyser || !this.dataArray) return;

        this.animationId = requestAnimationFrame(() => this.drawVolumeVisualization());

        const canvas = this.container.querySelector('#volume-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // 获取音频数据
        this.analyser.getByteFrequencyData(this.dataArray);

        // 清空画布
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, width, height);

        // 绘制音量条
        const barWidth = (width / this.dataArray.length) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < this.dataArray.length; i++) {
            barHeight = (this.dataArray[i] / 255) * height;

            // 渐变色
            const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height);
            gradient.addColorStop(0, '#FF6B6B');
            gradient.addColorStop(0.5, '#FFA500');
            gradient.addColorStop(1, '#FFD93D');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, height - barHeight, barWidth, barHeight);

            x += barWidth + 1;
        }
    }

    /**
     * 显示按钮
     */
    showButton(action) {
        const btn = this.container.querySelector(`[data-action="${action}"]`);
        if (btn) btn.style.display = 'inline-flex';
    }

    /**
     * 隐藏按钮
     */
    hideButton(action) {
        const btn = this.container.querySelector(`[data-action="${action}"]`);
        if (btn) btn.style.display = 'none';
    }

    /**
     * 显示计时器
     */
    showTimer() {
        const timer = this.container.querySelector('.recording-timer');
        if (timer) timer.style.display = 'block';
    }

    /**
     * 隐藏计时器
     */
    hideTimer() {
        const timer = this.container.querySelector('.recording-timer');
        if (timer) timer.style.display = 'none';
    }

    /**
     * 启动计时器
     */
    startTimer() {
        this.recordingTimer = setInterval(() => {
            if (!this.isPaused) {
                this.recordingDuration = Date.now() - this.recordingStartTime - this.pausedDuration;
                this.updateTimerDisplay();
                
                // 检查是否超过最大录音时长
                if (this.recordingDuration >= this.maxRecordingTime) {
                    this.handleStopClick();
                    this.updateInfo('⏰ 已达到最大录音时长（3分钟），录音自动停止');
                }
            }
        }, 100); // 每100ms更新一次
    }

    /**
     * 停止计时器
     */
    stopTimer() {
        if (this.recordingTimer) {
            clearInterval(this.recordingTimer);
            this.recordingTimer = null;
        }
    }

    /**
     * 更新计时器显示
     */
    updateTimerDisplay() {
        const timerText = this.container.querySelector('.timer-text');
        if (!timerText) return;

        const seconds = Math.floor(this.recordingDuration / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        const formattedTime = `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
        timerText.textContent = formattedTime;
    }

    /**
     * 更新提示信息
     */
    updateInfo(text) {
        const infoText = this.container.querySelector('.info-text');
        if (infoText) {
            infoText.textContent = text;
        }
    }

    /**
     * 重置录音器
     */
    reset() {
        // 停止播放
        if (this.audioService.isCurrentlyPlaying()) {
            this.audioService.stopAudio();
        }

        // 停止音量可视化
        this.stopVolumeVisualization();

        // 清空录音数据
        this.recordedAudio = null;
        this.recordingDuration = 0;
        this.recordingStartTime = null;
        this.pausedDuration = 0;
        this.pauseStartTime = null;
        this.isPaused = false;

        // 停止计时器
        this.stopTimer();

        // 重置UI
        this.updateStatus('idle', '准备录音');
        this.showButton('record');
        this.hideButton('stop');
        this.hideButton('pause');
        this.hideButton('resume');
        this.hideButton('play');
        this.hideButton('reset');
        this.hideButton('save');
        this.hideTimer();
        this.hideVolumeVisualizer();
        this.updateInfo('💡 点击"开始录音"按钮，讲述你的创作故事');

        // 触发重置事件
        EventBus.emit('recorder:reset');
    }

    /**
     * 获取录音数据
     * @returns {string|null} Base64编码的音频数据
     */
    getAudioData() {
        return this.recordedAudio;
    }

    /**
     * 加载已有的音频数据
     * @param {string} audioData - Base64编码的音频数据
     */
    loadAudioData(audioData) {
        if (!audioData) return;

        this.recordedAudio = audioData;
        this.updateStatus('completed', '已有录音');
        this.showButton('play');
        this.showButton('reset');
        this.showButton('save');
        this.hideButton('record');
        this.hideButton('stop');
        this.hideButton('pause');
        this.hideButton('resume');
        this.updateInfo('✅ 已有语音故事，可以播放预览、保存或重新录制');
    }

    /**
     * 检查是否有录音数据
     * @returns {boolean}
     */
    hasRecording() {
        return !!this.recordedAudio;
    }

    /**
     * 销毁组件
     */
    destroy() {
        // 停止计时器
        this.stopTimer();

        // 停止音量可视化
        this.stopVolumeVisualization();

        // 关闭音频上下文
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }

        // 移除事件监听器
        const recordBtn = this.container.querySelector('[data-action="record"]');
        const stopBtn = this.container.querySelector('[data-action="stop"]');
        const pauseBtn = this.container.querySelector('[data-action="pause"]');
        const resumeBtn = this.container.querySelector('[data-action="resume"]');
        const playBtn = this.container.querySelector('[data-action="play"]');
        const resetBtn = this.container.querySelector('[data-action="reset"]');
        const saveBtn = this.container.querySelector('[data-action="save"]');

        if (recordBtn) recordBtn.removeEventListener('click', this.handleRecordClick);
        if (stopBtn) stopBtn.removeEventListener('click', this.handleStopClick);
        if (pauseBtn) pauseBtn.removeEventListener('click', this.handlePauseClick);
        if (resumeBtn) resumeBtn.removeEventListener('click', this.handleRecordClick);
        if (playBtn) playBtn.removeEventListener('click', this.handlePlayClick);
        if (resetBtn) resetBtn.removeEventListener('click', this.handleResetClick);
        if (saveBtn) saveBtn.removeEventListener('click', this.handleSaveClick);

        // 清空容器
        this.container.innerHTML = '';

        console.log('录音器组件已销毁');
    }
}
window.AudioRecorderComponent = AudioRecorderComponent;
export { AudioRecorderComponent };
