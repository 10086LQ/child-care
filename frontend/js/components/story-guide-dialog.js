/**
 * 故事引导录音组件
 * 引导小朋友一步步讲述故事，每个问题录制一段，最后合成完整故事
 */
class StoryGuideDialog {
    constructor() {
        this.questions = [
            { text: '故事的主人公是谁？', icon: '👤' },
            { text: 'ta在哪里？周围有什么？', icon: '🏞️' },
            { text: 'ta在做什么？开心吗？还是遇到了什么事？', icon: '🎭' },
            { text: '刚才发生了什么？ta是怎么来到这里的？', icon: '⏮️' },
            { text: '接下来呢？ta要去哪儿？会发生什么？', icon: '⏭️' },
            { text: '最想让人知道的一件事？', icon: '💭' }
        ];
        this.currentQuestionIndex = 0;
        this.isReading = false;
        this.isRecording = false;
        this.recordedSegments = []; // 存储每个问题的录音片段
        this.currentRecorder = null;
        this.currentStream = null;
        this.dialog = null;
        this.drawingImage = null; // 存储画作图片
        this.recordingStartTime = 0;
        this.currentSegmentDuration = 0; // 当前片段的录音时长
        this.totalRecordingDuration = 0; // 累计总录音时长
        this.recordingTimer = null;
    }

    /**
     * 显示对话框并开始引导录音流程
     * @param {string} drawingDataUrl 画作的图片数据URL
     * @returns {Promise<Object>} 返回所有录音片段
     */
    show(drawingDataUrl) {
        return new Promise((resolve) => {
            this.drawingImage = drawingDataUrl;
            this.recordedSegments = [];
            this.currentQuestionIndex = 0;
            this.totalRecordingDuration = 0; // 重置总时长
            this.currentSegmentDuration = 0; // 重置当前片段时长
            
            this.createDialog();
            
            // 每次显示时都更新画作图片
            if (this.drawingImage) {
                const imgElement = this.dialog.querySelector('.drawing-image');
                if (imgElement) {
                    imgElement.src = this.drawingImage;
                    console.log('已设置画作图片');
                }
            } else {
                console.log('没有画作图片数据');
            }
            
            this.dialog.style.display = 'flex';
            this.showQuestion(0);
            
            // 保存回调
            this.onComplete = (result) => {
                this.hide();
                resolve(result);
            };
            
            this.onCancel = () => {
                this.stopRecording();
                this.hide();
                resolve(null);
            };
        });
    }

    /**
     * 创建对话框DOM
     */
    createDialog() {
        // 如果对话框已存在,先移除旧的
        if (this.dialog) {
            this.dialog.remove();
            this.dialog = null;
        }

        const dialog = document.createElement('div');
        dialog.className = 'story-guide-dialog';
        dialog.innerHTML = `
            <div class="story-guide-overlay"></div>
            <div class="story-guide-content">
                <div class="story-guide-header">
                    <h2>📖 讲故事时间</h2>
                    <p class="story-guide-subtitle">看着你的画，给我讲讲这个故事吧！</p>
                </div>
                
                <div class="story-guide-body">
                    <!-- 画作展示区 -->
                    <div class="drawing-preview">
                        <img src="" alt="你的画作" class="drawing-image">
                    </div>
                    
                    <!-- 问题显示区 -->
                    <div class="question-display">
                        <div class="question-icon"></div>
                        <div class="question-text"></div>
                    </div>
                    
                    <!-- 进度指示 -->
                    <div class="progress-indicator">
                        <div class="progress-dots"></div>
                        <div class="progress-text">问题 <span class="current">1</span> / <span class="total">6</span></div>
                    </div>
                    
                    <!-- 录音控制区 -->
                    <div class="recording-controls">
                        <button class="btn-listen-question">
                            <span class="icon">🔊</span>
                            <span class="text">听问题</span>
                        </button>
                        
                        <button class="btn-skip-question">
                            <span class="icon">⏭️</span>
                            <span class="text">跳过</span>
                        </button>
                        
                        <button class="btn-record-answer">
                            <span class="icon">🎙️</span>
                            <span class="text">开始回答</span>
                        </button>
                        
                        <button class="btn-stop-recording" style="display: none;">
                            <span class="icon">⏹️</span>
                            <span class="text">完成回答</span>
                        </button>
                    </div>
                    
                    <!-- 录音状态显示 -->
                    <div class="recording-status" style="display: none;">
                        <div class="recording-indicator">
                            <span class="recording-dot"></span>
                            <span class="recording-text">正在录音...</span>
                        </div>
                        <div class="recording-timer">00:00</div>
                    </div>
                    
                    <!-- 已录制片段列表 -->
                    <div class="recorded-segments" style="display: none;">
                        <div class="segments-header">
                            <span>📝 已录制的片段</span>
                            <span class="segments-count">0/6</span>
                        </div>
                        <div class="segments-list"></div>
                    </div>
                </div>
                
                <div class="story-guide-footer">
                    <button class="btn-cancel">取消</button>
                    <button class="btn-finish" disabled>
                        <span>✅</span> 完成故事
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);
        this.dialog = dialog;
        
        // 设置画作图片
        if (this.drawingImage) {
            this.dialog.querySelector('.drawing-image').src = this.drawingImage;
        }
        
        // 绑定事件
        this.attachEventListeners();
    }

    /**
     * 绑定事件监听
     */
    attachEventListeners() {
        const btnListen = this.dialog.querySelector('.btn-listen-question');
        const btnSkip = this.dialog.querySelector('.btn-skip-question');
        const btnRecord = this.dialog.querySelector('.btn-record-answer');
        const btnStop = this.dialog.querySelector('.btn-stop-recording');
        const btnCancel = this.dialog.querySelector('.btn-cancel');
        const btnFinish = this.dialog.querySelector('.btn-finish');

        btnListen.addEventListener('click', () => this.listenQuestion());
        btnSkip.addEventListener('click', () => this.skipQuestion());
        btnRecord.addEventListener('click', () => this.startRecording());
        btnStop.addEventListener('click', () => this.stopRecording());
        btnCancel.addEventListener('click', () => this.onCancel());
        btnFinish.addEventListener('click', () => this.finishStory());
        
        // 点击遮罩层关闭
        this.dialog.querySelector('.story-guide-overlay').addEventListener('click', () => {
            if (confirm('确定要退出吗？已录制的内容将会丢失。')) {
                this.onCancel();
            }
        });
    }

    /**
     * 显示指定问题
     * @param {number} index - 问题索引
     * @param {boolean} autoRead - 是否自动朗读问题，默认false
     */
    showQuestion(index, autoRead = false) {
        if (index < 0 || index >= this.questions.length) {
            return;
        }

        this.currentQuestionIndex = index;
        const question = this.questions[index];
        
        // 更新问题显示
        const iconEl = this.dialog.querySelector('.question-icon');
        const textEl = this.dialog.querySelector('.question-text');
        iconEl.textContent = question.icon;
        textEl.textContent = question.text;
        
        // 更新进度
        this.updateProgress();
        
        // 重置按钮状态 - 直接启用录音按钮,不需要先听问题
        this.dialog.querySelector('.btn-listen-question').disabled = false;
        this.dialog.querySelector('.btn-record-answer').disabled = false;
        
        // 添加动画效果
        const display = this.dialog.querySelector('.question-display');
        display.style.animation = 'none';
        setTimeout(() => {
            display.style.animation = 'fadeInScale 0.3s ease-out';
        }, 10);
        
        // 根据参数决定是否自动朗读问题
        if (autoRead) {
            setTimeout(() => {
                this.listenQuestion();
            }, 300);
        }
    }

    /**
     * 跳过当前问题
     */
    skipQuestion() {
        // 停止正在进行的朗读
        if (this.isReading) {
            window.speechSynthesis.cancel();
            this.isReading = false;
            this.updateListenButton(false);
        }
        
        // 如果正在录音,先停止
        if (this.isRecording) {
            alert('请先停止录音再跳过问题');
            return;
        }
        
        // 如果是最后一个问题,提示用户
        if (this.currentQuestionIndex >= this.questions.length - 1) {
            if (this.recordedSegments.length > 0) {
                alert('已经是最后一个问题了!可以点击"完成故事"按钮保存你的故事');
            } else {
                alert('已经是最后一个问题了!至少要回答一个问题才能完成故事哦');
            }
            return;
        }
        
        // 进入下一个问题,不自动播报
        this.showQuestion(this.currentQuestionIndex + 1, false);
    }

    /**
     * 更新进度显示
     */
    updateProgress() {
        // 更新进度文字
        this.dialog.querySelector('.progress-text .current').textContent = this.currentQuestionIndex + 1;
        this.dialog.querySelector('.progress-text .total').textContent = this.questions.length;
        
        // 创建已录制问题的索引集合
        const recordedIndices = new Set(this.recordedSegments.map(seg => seg.questionIndex));
        
        // 更新进度点
        const dotsContainer = this.dialog.querySelector('.progress-dots');
        dotsContainer.innerHTML = '';
        
        this.questions.forEach((_, index) => {
            const dot = document.createElement('span');
            dot.className = 'dot';
            
            // 如果这个问题已经录制过,标记为完成
            if (recordedIndices.has(index)) {
                dot.classList.add('completed');
                dot.textContent = '✓';
            } else if (index === this.currentQuestionIndex) {
                // 当前问题
                dot.classList.add('active');
            }
            
            dotsContainer.appendChild(dot);
        });
        
        // 更新已录制片段显示
        this.updateSegmentsList();
        
        // 更新完成按钮状态
        const btnFinish = this.dialog.querySelector('.btn-finish');
        btnFinish.disabled = this.recordedSegments.length === 0;
    }

    /**
     * 朗读当前问题
     */
    async listenQuestion() {
        if (this.isReading) {
            // 如果正在朗读，停止朗读
            window.speechSynthesis.cancel();
            this.isReading = false;
            this.updateListenButton(false);
            return;
        }

        // 检查浏览器是否支持语音合成
        if (!('speechSynthesis' in window)) {
            alert('抱歉，你的浏览器不支持语音朗读功能');
            return;
        }

        const question = this.questions[this.currentQuestionIndex];
        const utterance = new SpeechSynthesisUtterance(question.text);
        
        // 设置语音参数
        utterance.lang = 'zh-CN';
        utterance.rate = 0.85; // 慢一点，让小朋友听清楚
        utterance.pitch = 1.2; // 高一点，更亲切
        utterance.volume = 1;

        // 监听朗读结束
        utterance.onend = () => {
            this.isReading = false;
            this.updateListenButton(false);
        };

        utterance.onerror = () => {
            this.isReading = false;
            this.updateListenButton(false);
        };

        this.isReading = true;
        this.updateListenButton(true);
        window.speechSynthesis.speak(utterance);
    }

    /**
     * 更新听问题按钮状态
     */
    updateListenButton(isReading) {
        const btn = this.dialog.querySelector('.btn-listen-question');
        const icon = btn.querySelector('.icon');
        const text = btn.querySelector('.text');
        
        if (isReading) {
            icon.textContent = '⏸️';
            text.textContent = '停止';
            btn.classList.add('reading');
        } else {
            icon.textContent = '🔊';
            text.textContent = '听问题';
            btn.classList.remove('reading');
        }
    }

    /**
     * 开始录音
     */
    async startRecording() {
        try {
            // 请求麦克风权限
            this.currentStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // 创建录音器
            this.currentRecorder = new MediaRecorder(this.currentStream);
            const chunks = [];
            
            this.currentRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                }
            };
            
            this.currentRecorder.onstop = async () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                
                // 转换为base64
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64Audio = reader.result;
                    
                    // 保存录音片段
                    this.recordedSegments.push({
                        questionIndex: this.currentQuestionIndex,
                        question: this.questions[this.currentQuestionIndex].text,
                        audio: base64Audio,
                        duration: this.currentSegmentDuration,
                        blob: blob // 保存blob用于后续合并
                    });
                    
                    console.log(`录制完成第 ${this.recordedSegments.length} 段，时长: ${this.currentSegmentDuration}秒`);
                    
                    // 更新UI
                    this.updateProgress();
                    
                    // 不自动跳转到下一个问题，让用户手动选择
                    console.log(`第 ${this.recordedSegments.length} 段录制完成`);
                };
                reader.readAsDataURL(blob);
            };
            
            // 开始录音
            this.currentRecorder.start();
            this.isRecording = true;
            this.recordingStartTime = Date.now();
            this.startRecordingTimer();
            
            // 更新UI
            this.updateRecordingUI(true);
            
        } catch (error) {
            console.error('录音失败:', error);
            alert('无法访问麦克风，请检查权限设置');
        }
    }

    /**
     * 停止录音
     */
    stopRecording() {
        if (this.currentRecorder && this.isRecording) {
            this.currentRecorder.stop();
            this.isRecording = false;
            
            // 停止麦克风
            if (this.currentStream) {
                this.currentStream.getTracks().forEach(track => track.stop());
                this.currentStream = null;
            }
            
            // 停止计时器
            this.stopRecordingTimer();
            
            // 更新UI
            this.updateRecordingUI(false);
        }
    }

    /**
     * 更新录音UI状态
     */
    updateRecordingUI(isRecording) {
        const statusEl = this.dialog.querySelector('.recording-status');
        const btnRecord = this.dialog.querySelector('.btn-record-answer');
        const btnStop = this.dialog.querySelector('.btn-stop-recording');
        const btnListen = this.dialog.querySelector('.btn-listen-question');
        const btnSkip = this.dialog.querySelector('.btn-skip-question');
        
        if (isRecording) {
            statusEl.style.display = 'flex';
            btnRecord.style.display = 'none';
            btnStop.style.display = 'flex';
            btnListen.disabled = true;
            btnSkip.disabled = true;
        } else {
            statusEl.style.display = 'none';
            btnRecord.style.display = 'flex';
            btnStop.style.display = 'none';
            btnListen.disabled = false;
            btnSkip.disabled = false;
        }
    }

    /**
     * 开始录音计时
     */
    startRecordingTimer() {
        this.currentSegmentDuration = 0;
        this.recordingTimer = setInterval(() => {
            this.currentSegmentDuration++;
            this.totalRecordingDuration++;
            
            // 显示累计总时长
            const minutes = Math.floor(this.totalRecordingDuration / 60);
            const seconds = this.totalRecordingDuration % 60;
            const timerEl = this.dialog.querySelector('.recording-timer');
            timerEl.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }, 1000);
    }

    /**
     * 停止录音计时
     */
    stopRecordingTimer() {
        if (this.recordingTimer) {
            clearInterval(this.recordingTimer);
            this.recordingTimer = null;
        }
    }

    /**
     * 更新已录制片段列表
     */
    updateSegmentsList() {
        const segmentsContainer = this.dialog.querySelector('.recorded-segments');
        const segmentsList = this.dialog.querySelector('.segments-list');
        const segmentsCount = this.dialog.querySelector('.segments-count');
        
        if (this.recordedSegments.length > 0) {
            segmentsContainer.style.display = 'block';
            segmentsCount.textContent = `${this.recordedSegments.length}/${this.questions.length}`;
            
            segmentsList.innerHTML = this.recordedSegments.map((segment, index) => `
                <div class="segment-item">
                    <span class="segment-number">${index + 1}</span>
                    <span class="segment-question">${segment.question}</span>
                    <button class="btn-replay-segment" data-index="${index}">
                        <span>▶️</span>
                    </button>
                    <button class="btn-delete-segment" data-index="${index}">
                        <span>🗑️</span>
                    </button>
                </div>
            `).join('');
            
            // 绑定播放和删除按钮事件
            segmentsList.querySelectorAll('.btn-replay-segment').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.currentTarget.dataset.index);
                    this.playSegment(index);
                });
            });
            
            segmentsList.querySelectorAll('.btn-delete-segment').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.currentTarget.dataset.index);
                    this.deleteSegment(index);
                });
            });
        } else {
            segmentsContainer.style.display = 'none';
        }
    }

    /**
     * 播放录音片段
     */
    playSegment(index) {
        const segment = this.recordedSegments[index];
        if (segment) {
            const audio = new Audio(segment.audio);
            audio.play();
        }
    }

    /**
     * 删除录音片段
     */
    deleteSegment(index) {
        if (confirm('确定要删除这段录音吗？')) {
            this.recordedSegments.splice(index, 1);
            this.updateProgress();
        }
    }

    /**
     * 显示完成提示
     */
    showCompletionMessage() {
        const utterance = new SpeechSynthesisUtterance('太棒了！你已经完成了所有问题的回答。现在可以点击"完成故事"按钮保存你的故事啦！');
        utterance.lang = 'zh-CN';
        utterance.rate = 0.9;
        utterance.pitch = 1.2;
        window.speechSynthesis.speak(utterance);
    }

    /**
     * 完成故事
     */
    async finishStory() {
        if (this.recordedSegments.length === 0) {
            alert('还没有录制任何内容哦！至少要回答一个问题才能完成故事。');
            return;
        }
        
        // 确认是否完成
        const totalQuestions = this.questions.length;
        const answeredQuestions = this.recordedSegments.length;
        
        if (answeredQuestions < totalQuestions) {
            const confirmMessage = `你回答了 ${answeredQuestions} 个问题，还有 ${totalQuestions - answeredQuestions} 个问题没有回答。确定要完成故事吗？`;
            if (!confirm(confirmMessage)) {
                return;
            }
        }
        
        console.log('开始合并音频片段...');
        
        // 合并所有音频片段
        const mergedAudio = await this.mergeAudioSegments();
        
        // 返回合并后的音频和所有片段信息
        const result = {
            segments: this.recordedSegments,
            totalDuration: this.totalRecordingDuration,
            mergedAudio: mergedAudio // 合并后的完整音频
        };
        
        console.log(`故事完成！共 ${this.recordedSegments.length} 段，总时长: ${this.totalRecordingDuration}秒`);
        
        // 直接调用完成回调,关闭对话框
        this.onComplete(result);
    }
    
    /**
     * 合并所有音频片段为一个完整音频
     * @returns {Promise<string>} 合并后的base64音频数据
     */
    async mergeAudioSegments() {
        try {
            // 如果只有一段，直接返回
            if (this.recordedSegments.length === 1) {
                return this.recordedSegments[0].audio;
            }
            
            // 创建音频上下文
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 解码所有音频片段
            const audioBuffers = [];
            for (const segment of this.recordedSegments) {
                // 将base64转换为ArrayBuffer
                const response = await fetch(segment.audio);
                const arrayBuffer = await response.arrayBuffer();
                const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                audioBuffers.push(audioBuffer);
            }
            
            // 计算总长度
            const totalLength = audioBuffers.reduce((sum, buffer) => sum + buffer.length, 0);
            
            // 创建新的音频缓冲区
            const mergedBuffer = audioContext.createBuffer(
                audioBuffers[0].numberOfChannels,
                totalLength,
                audioBuffers[0].sampleRate
            );
            
            // 合并所有音频数据
            let offset = 0;
            for (const buffer of audioBuffers) {
                for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
                    const channelData = buffer.getChannelData(channel);
                    mergedBuffer.getChannelData(channel).set(channelData, offset);
                }
                offset += buffer.length;
            }
            
            // 将合并后的音频缓冲区转换为blob
            const mergedBlob = await this.audioBufferToBlob(mergedBuffer, audioContext.sampleRate);
            
            // 转换为base64
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    resolve(reader.result);
                };
                reader.readAsDataURL(mergedBlob);
            });
            
        } catch (error) {
            console.error('合并音频失败:', error);
            // 如果合并失败，返回第一段音频
            return this.recordedSegments[0].audio;
        }
    }
    
    /**
     * 将AudioBuffer转换为Blob
     * @param {AudioBuffer} audioBuffer - 音频缓冲区
     * @param {number} sampleRate - 采样率
     * @returns {Promise<Blob>} 音频Blob
     */
    async audioBufferToBlob(audioBuffer, sampleRate) {
        const offlineContext = new OfflineAudioContext(
            audioBuffer.numberOfChannels,
            audioBuffer.length,
            sampleRate
        );
        
        const source = offlineContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(offlineContext.destination);
        source.start(0);
        
        const renderedBuffer = await offlineContext.startRendering();
        
        // 转换为WAV格式
        const wavData = this.audioBufferToWav(renderedBuffer);
        return new Blob([wavData], { type: 'audio/wav' });
    }
    
    /**
     * 将AudioBuffer转换为WAV格式
     * @param {AudioBuffer} buffer - 音频缓冲区
     * @returns {ArrayBuffer} WAV数据
     */
    audioBufferToWav(buffer) {
        const length = buffer.length * buffer.numberOfChannels * 2;
        const arrayBuffer = new ArrayBuffer(44 + length);
        const view = new DataView(arrayBuffer);
        const channels = [];
        let offset = 0;
        let pos = 0;
        
        // 写入WAV文件头
        const setUint16 = (data) => {
            view.setUint16(pos, data, true);
            pos += 2;
        };
        const setUint32 = (data) => {
            view.setUint32(pos, data, true);
            pos += 4;
        };
        
        // "RIFF" chunk descriptor
        setUint32(0x46464952); // "RIFF"
        setUint32(36 + length); // file length - 8
        setUint32(0x45564157); // "WAVE"
        
        // "fmt " sub-chunk
        setUint32(0x20746d66); // "fmt "
        setUint32(16); // subchunk1size
        setUint16(1); // audio format (1 = PCM)
        setUint16(buffer.numberOfChannels);
        setUint32(buffer.sampleRate);
        setUint32(buffer.sampleRate * 2 * buffer.numberOfChannels); // byte rate
        setUint16(buffer.numberOfChannels * 2); // block align
        setUint16(16); // bits per sample
        
        // "data" sub-chunk
        setUint32(0x61746164); // "data"
        setUint32(length);
        
        // 写入音频数据
        for (let i = 0; i < buffer.numberOfChannels; i++) {
            channels.push(buffer.getChannelData(i));
        }
        
        while (pos < arrayBuffer.byteLength) {
            for (let i = 0; i < buffer.numberOfChannels; i++) {
                let sample = Math.max(-1, Math.min(1, channels[i][offset]));
                sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
                view.setInt16(pos, sample, true);
                pos += 2;
            }
            offset++;
        }
        
        return arrayBuffer;
    }

    /**
     * 隐藏对话框
     */
    hide() {
        if (this.dialog) {
            this.dialog.style.display = 'none';
            // 停止任何正在进行的操作
            if (this.isReading) {
                window.speechSynthesis.cancel();
                this.isReading = false;
            }
            if (this.isRecording) {
                this.stopRecording();
            }
        }
    }

    /**
     * 销毁对话框
     */
    destroy() {
        this.hide();
        if (this.dialog) {
            this.dialog.remove();
            this.dialog = null;
        }
    }
}

export default StoryGuideDialog;
