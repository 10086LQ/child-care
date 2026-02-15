/**
 * 视频播放器组件 - 医疗场景视频播放
 */

class VideoPlayerComponent {
    constructor(container) {
        this.container = container;
        this.videoElement = null;
        this.controlsElement = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.volume = 1;
        this.updateInterval = null;
    }

    /**
     * 加载视频
     * @param {string} videoPath - 视频文件路径
     */
    loadVideo(videoPath) {
        if (!this.container) {
            console.error('视频播放器容器不存在');
            return;
        }

        // 创建播放器DOM
        this._createPlayer(videoPath);

        // 绑定事件
        this._bindEvents();

        console.log('视频已加载:', videoPath);
    }

    /**
     * 播放视频
     */
    play() {
        if (!this.videoElement) return;

        this.videoElement.play()
            .then(() => {
                this.isPlaying = true;
                this._updatePlayButton();
                this._startProgressUpdate();
            })
            .catch(error => {
                console.error('视频播放失败:', error);
            });
    }

    /**
     * 暂停视频
     */
    pause() {
        if (!this.videoElement) return;

        this.videoElement.pause();
        this.isPlaying = false;
        this._updatePlayButton();
        this._stopProgressUpdate();
    }

    /**
     * 切换播放/暂停
     */
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    /**
     * 设置音量
     * @param {number} volume - 音量值 (0-1)
     */
    setVolume(volume) {
        if (!this.videoElement) return;

        this.volume = Math.max(0, Math.min(1, volume));
        this.videoElement.volume = this.volume;

        // 更新音量图标
        this._updateVolumeIcon();
    }

    /**
     * 切换静音
     */
    toggleMute() {
        if (!this.videoElement) return;

        this.videoElement.muted = !this.videoElement.muted;
        this._updateVolumeIcon();
    }

    /**
     * 切换全屏
     */
    async toggleFullscreen() {
        console.log('toggleFullscreen被调用');
        // 直接对视频元素全屏,而不是容器
        const videoElement = this.videoElement;
        
        if (!videoElement) {
            console.error('找不到视频元素');
            return;
        }
        
        console.log('找到视频元素:', videoElement);

        try {
            const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
            console.log('当前全屏状态:', isFullscreen);
            
            if (!isFullscreen) {
                // 进入全屏
                console.log('尝试进入全屏');
                if (videoElement.requestFullscreen) {
                    await videoElement.requestFullscreen();
                    console.log('使用requestFullscreen');
                } else if (videoElement.webkitRequestFullscreen) {
                    videoElement.webkitRequestFullscreen();
                    console.log('使用webkitRequestFullscreen');
                } else if (videoElement.mozRequestFullScreen) {
                    videoElement.mozRequestFullScreen();
                    console.log('使用mozRequestFullScreen');
                } else if (videoElement.msRequestFullscreen) {
                    videoElement.msRequestFullscreen();
                    console.log('使用msRequestFullscreen');
                } else {
                    console.error('浏览器不支持全屏API');
                }
            } else {
                // 退出全屏
                console.log('尝试退出全屏');
                if (document.exitFullscreen) {
                    await document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                } else if (document.mozCancelFullScreen) {
                    document.mozCancelFullScreen();
                } else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
            }
        } catch (error) {
            console.error('全屏切换失败:', error);
        }
    }

    /**
     * 跳转到指定时间
     * @param {number} time - 时间(秒)
     */
    seekTo(time) {
        if (!this.videoElement) return;

        this.videoElement.currentTime = time;
    }

    /**
     * 销毁播放器
     */
    destroy() {
        // 停止播放
        if (this.videoElement) {
            this.pause();
            this.videoElement.src = '';
            this.videoElement = null;
        }

        // 停止进度更新
        this._stopProgressUpdate();

        // 清空容器
        if (this.container) {
            this.container.innerHTML = '';
        }

        console.log('视频播放器已销毁');
    }

    /**
     * 创建播放器DOM
     * @private
     * @param {string} videoPath - 视频路径
     */
    _createPlayer(videoPath) {
        this.container.innerHTML = `
            <div class="video-player">
                <video class="video-element" preload="metadata" controlslist="nodownload nofullscreen" disablepictureinpicture>
                    <source src="${videoPath}" type="video/mp4">
                    你的浏览器不支持视频播放。
                </video>
                <div class="video-overlay">
                    <button class="video-play-overlay" aria-label="播放">
                        <span class="play-icon">▶</span>
                    </button>
                </div>
                <div class="video-controls">
                    <button class="control-btn play-btn" aria-label="播放/暂停">
                        <span class="icon-play">▶</span>
                        <span class="icon-pause" style="display: none;">⏸</span>
                    </button>
                    <div class="time-display">
                        <span class="current-time">0:00</span>
                        <span class="separator">/</span>
                        <span class="total-time">0:00</span>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar">
                            <div class="progress-filled"></div>
                            <div class="progress-handle"></div>
                        </div>
                    </div>
                    <button class="control-btn volume-btn" aria-label="音量">
                        <span class="icon-volume">🔊</span>
                    </button>
                    <div class="volume-slider" style="display: none;">
                        <input type="range" min="0" max="100" value="100" class="volume-input">
                    </div>
                    <button class="control-btn fullscreen-btn" aria-label="全屏">
                        <span class="icon-fullscreen">⛶</span>
                    </button>
                </div>
            </div>
        `;

        this.videoElement = this.container.querySelector('.video-element');
        this.controlsElement = this.container.querySelector('.video-controls');
    }

    /**
     * 绑定事件
     * @private
     */
    _bindEvents() {
        if (!this.videoElement) return;

        // 视频元数据加载完成
        this.videoElement.addEventListener('loadedmetadata', () => {
            this.duration = this.videoElement.duration;
            this._updateTimeDisplay();
        });

        // 视频播放结束
        this.videoElement.addEventListener('ended', () => {
            this.isPlaying = false;
            this._updatePlayButton();
            this._stopProgressUpdate();
        });

        // 播放/暂停按钮
        const playBtn = this.container.querySelector('.play-btn');
        const playOverlay = this.container.querySelector('.video-play-overlay');

        playBtn.addEventListener('click', () => this.togglePlay());
        playOverlay.addEventListener('click', () => this.togglePlay());

        // 视频点击切换播放
        this.videoElement.addEventListener('click', () => this.togglePlay());

        // 进度条
        const progressBar = this.container.querySelector('.progress-bar');
        progressBar.addEventListener('click', (e) => {
            const rect = progressBar.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            const time = percent * this.duration;
            this.seekTo(time);
        });

        // 音量按钮
        const volumeBtn = this.container.querySelector('.volume-btn');
        const volumeSlider = this.container.querySelector('.volume-slider');

        volumeBtn.addEventListener('click', () => {
            volumeSlider.style.display = volumeSlider.style.display === 'none' ? 'flex' : 'none';
        });

        // 音量滑块
        const volumeInput = this.container.querySelector('.volume-input');
        volumeInput.addEventListener('input', (e) => {
            const volume = e.target.value / 100;
            this.setVolume(volume);
        });

        // 全屏按钮
        const fullscreenBtn = this.container.querySelector('.fullscreen-btn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('全屏按钮被点击');
                this.toggleFullscreen();
            });
            console.log('全屏按钮已绑定');
        } else {
            console.error('找不到全屏按钮');
        }
        
        // 监听全屏状态变化
        document.addEventListener('fullscreenchange', () => this._updateFullscreenButton());
        document.addEventListener('webkitfullscreenchange', () => this._updateFullscreenButton());
        document.addEventListener('mozfullscreenchange', () => this._updateFullscreenButton());
        document.addEventListener('msfullscreenchange', () => this._updateFullscreenButton());

        // 键盘快捷键
        this.container.addEventListener('keydown', (e) => {
            switch (e.key) {
                case ' ':
                    e.preventDefault();
                    this.togglePlay();
                    break;
                case 'f':
                case 'F':
                    this.toggleFullscreen();
                    break;
                case 'm':
                case 'M':
                    this.toggleMute();
                    break;
            }
        });
    }

    /**
     * 更新播放按钮状态
     * @private
     */
    _updatePlayButton() {
        const playIcon = this.container.querySelector('.icon-play');
        const pauseIcon = this.container.querySelector('.icon-pause');
        const playOverlay = this.container.querySelector('.video-overlay');

        if (this.isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'inline';
            // 隐藏中间的播放按钮
            if (playOverlay) {
                playOverlay.style.display = 'none';
            }
        } else {
            playIcon.style.display = 'inline';
            pauseIcon.style.display = 'none';
            // 显示中间的播放按钮
            if (playOverlay) {
                playOverlay.style.display = 'flex';
            }
        }
    }

    /**
     * 更新音量图标
     * @private
     */
    _updateVolumeIcon() {
        const volumeIcon = this.container.querySelector('.icon-volume');

        if (this.videoElement.muted || this.volume === 0) {
            volumeIcon.textContent = '🔇';
        } else if (this.volume < 0.5) {
            volumeIcon.textContent = '🔉';
        } else {
            volumeIcon.textContent = '🔊';
        }
    }
    
    /**
     * 更新全屏按钮图标
     * @private
     */
    _updateFullscreenButton() {
        const fullscreenIcon = this.container.querySelector('.icon-fullscreen');
        if (!fullscreenIcon) return;
        
        const isFullscreen = document.fullscreenElement || 
                           document.webkitFullscreenElement || 
                           document.mozFullScreenElement || 
                           document.msFullscreenElement;
        
        if (isFullscreen) {
            fullscreenIcon.textContent = '⛶'; // 退出全屏图标
        } else {
            fullscreenIcon.textContent = '⛶'; // 进入全屏图标
        }
    }

    /**
     * 开始进度更新
     * @private
     */
    _startProgressUpdate() {
        this._stopProgressUpdate();

        this.updateInterval = setInterval(() => {
            if (this.videoElement) {
                this.currentTime = this.videoElement.currentTime;
                this._updateProgress();
                this._updateTimeDisplay();
            }
        }, 100);
    }

    /**
     * 停止进度更新
     * @private
     */
    _stopProgressUpdate() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    /**
     * 更新进度条
     * @private
     */
    _updateProgress() {
        const progressFilled = this.container.querySelector('.progress-filled');
        const progressHandle = this.container.querySelector('.progress-handle');

        if (this.duration > 0) {
            const percent = (this.currentTime / this.duration) * 100;
            progressFilled.style.width = `${percent}%`;
            progressHandle.style.left = `${percent}%`;
        }
    }

    /**
     * 更新时间显示
     * @private
     */
    _updateTimeDisplay() {
        const currentTimeEl = this.container.querySelector('.current-time');
        const totalTimeEl = this.container.querySelector('.total-time');

        currentTimeEl.textContent = this._formatTime(this.currentTime);
        totalTimeEl.textContent = this._formatTime(this.duration);
    }

    /**
     * 格式化时间
     * @private
     * @param {number} seconds - 秒数
     * @returns {string} 格式化的时间字符串
     */
    _formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';

        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

// 将组件暴露到全局
window.VideoPlayerComponent = VideoPlayerComponent;
export { VideoPlayerComponent };
