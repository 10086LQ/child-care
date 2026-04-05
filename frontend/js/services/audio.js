/**
 * 音频服务 - 处理语音录制和播放
 * 负责麦克风权限管理、音频录制、播放和格式转换
 */

class AudioService {
    constructor() {
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.isRecording = false;
        this.stream = null;
        this.audioElement = null;
        this.currentAudioUrl = null;
    }

    /**
     * 请求麦克风权限
     * @returns {Promise<boolean>} 权限是否授予
     */
    async requestPermission() {
        try {
            // 检查浏览器是否支持MediaRecorder
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                console.error('浏览器不支持音频录制');
                EventBus.emit('audio:error', {
                    type: 'not_supported',
                    message: '你的浏览器不支持录音功能,请升级到最新版本!'
                });
                return false;
            }

            // 请求麦克风权限
            this.stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,  // 回声消除
                    noiseSuppression: true,  // 噪音抑制
                    autoGainControl: true    // 自动增益控制
                } 
            });

            console.log('麦克风权限已授予');
            EventBus.emit('audio:permission-granted');
            return true;

        } catch (error) {
            console.error('麦克风权限请求失败:', error);

            // 根据错误类型提供友好的提示
            let errorMessage = '无法使用麦克风,请检查设备设置。';
            let errorType = 'unknown';

            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                errorMessage = '需要你允许使用麦克风才能录制语音故事哦!可以在浏览器设置中允许。';
                errorType = 'permission_denied';
            } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
                errorMessage = '找不到麦克风设备,可能需要连接一个麦克风。';
                errorType = 'device_not_found';
            } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
                errorMessage = '麦克风被其他应用占用了,请关闭其他使用麦克风的程序。';
                errorType = 'device_busy';
            }

            EventBus.emit('audio:error', {
                type: errorType,
                message: errorMessage,
                originalError: error
            });

            return false;
        }
    }

    /**
     * 开始录音
     * @returns {Promise<boolean>} 是否成功开始录音
     */
    async startRecording() {
        try {
            // 如果没有权限,先请求权限
            if (!this.stream) {
                const hasPermission = await this.requestPermission();
                if (!hasPermission) {
                    return false;
                }
            }

            // 清空之前的录音数据
            this.audioChunks = [];

            // 创建MediaRecorder实例
            // 使用webm格式,兼容性较好
            const options = { mimeType: 'audio/webm' };
            
            // 检查是否支持webm格式
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                // 降级到其他格式
                if (MediaRecorder.isTypeSupported('audio/mp4')) {
                    options.mimeType = 'audio/mp4';
                } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
                    options.mimeType = 'audio/ogg';
                } else {
                    // 使用默认格式
                    delete options.mimeType;
                }
            }

            this.mediaRecorder = new MediaRecorder(this.stream, options);

            // 监听数据可用事件
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            // 监听录音停止事件
            this.mediaRecorder.onstop = () => {
                console.log('录音已停止');
                EventBus.emit('audio:recording-stopped');
            };

            // 监听错误事件
            this.mediaRecorder.onerror = (event) => {
                console.error('录音错误:', event.error);
                EventBus.emit('audio:error', {
                    type: 'recording_error',
                    message: '录音过程中出现了问题,请重试。',
                    originalError: event.error
                });
            };

            // 开始录音
            this.mediaRecorder.start();
            this.isRecording = true;

            console.log('开始录音');
            EventBus.emit('audio:recording-started');
            return true;

        } catch (error) {
            console.error('开始录音失败:', error);
            EventBus.emit('audio:error', {
                type: 'start_recording_failed',
                message: '无法开始录音,请重试。',
                originalError: error
            });
            return false;
        }
    }

    /**
     * 停止录音
     * @returns {Promise<Blob>} 音频数据Blob
     */
    stopRecording() {
        return new Promise((resolve, reject) => {
            if (!this.mediaRecorder || !this.isRecording) {
                reject(new Error('当前没有正在进行的录音'));
                return;
            }

            // 监听停止事件,返回音频数据
            this.mediaRecorder.onstop = () => {
                // 合并所有音频块
                const audioBlob = new Blob(this.audioChunks, { 
                    type: this.mediaRecorder.mimeType || 'audio/webm' 
                });

                console.log('录音完成,大小:', audioBlob.size, 'bytes');
                this.isRecording = false;

                EventBus.emit('audio:recording-completed', { blob: audioBlob });
                resolve(audioBlob);
            };

            // 停止录音
            this.mediaRecorder.stop();

            // 停止所有音频轨道
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
        });
    }

    /**
     * 播放音频
     * @param {string} audioData - Base64编码的音频数据
     * @returns {Promise<void>}
     */
    async playAudio(audioData) {
        try {
            // 停止当前播放
            this.stopAudio();

            // 将Base64转换为Blob
            const audioBlob = this.base64ToBlob(audioData);

            // 创建对象URL
            this.currentAudioUrl = URL.createObjectURL(audioBlob);

            // 创建音频元素
            this.audioElement = new Audio(this.currentAudioUrl);

            // 监听播放结束事件
            this.audioElement.onended = () => {
                console.log('音频播放完成');
                EventBus.emit('audio:playback-ended');
            };

            // 监听错误事件
            this.audioElement.onerror = (error) => {
                console.error('音频播放错误:', error);
                EventBus.emit('audio:error', {
                    type: 'playback_error',
                    message: '音频播放失败,请重试。',
                    originalError: error
                });
            };

            // 播放音频
            await this.audioElement.play();
            console.log('开始播放音频');
            EventBus.emit('audio:playback-started');

        } catch (error) {
            console.error('播放音频失败:', error);
            EventBus.emit('audio:error', {
                type: 'play_failed',
                message: '无法播放音频,请重试。',
                originalError: error
            });
        }
    }

    /**
     * 停止播放音频
     */
    stopAudio() {
        if (this.audioElement) {
            this.audioElement.pause();
            this.audioElement.currentTime = 0;
            this.audioElement = null;
        }

        // 释放对象URL
        if (this.currentAudioUrl) {
            URL.revokeObjectURL(this.currentAudioUrl);
            this.currentAudioUrl = null;
        }

        console.log('音频播放已停止');
        EventBus.emit('audio:playback-stopped');
    }

    /**
     * 将Blob转换为Base64
     * @param {Blob} blob - 音频Blob
     * @returns {Promise<string>} Base64编码的字符串
     */
    blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onloadend = () => {
                // 返回完整的Data URL (包含MIME类型)
                resolve(reader.result);
            };
            
            reader.onerror = (error) => {
                console.error('Blob转Base64失败:', error);
                reject(error);
            };
            
            reader.readAsDataURL(blob);
        });
    }

    /**
     * 将Base64转换为Blob
     * @param {string} base64 - Base64编码的字符串
     * @returns {Blob} 音频Blob
     */
    base64ToBlob(base64) {
        try {
            // 分离MIME类型和数据
            const parts = base64.split(',');
            const mimeMatch = parts[0].match(/:(.*?);/);
            const mime = mimeMatch ? mimeMatch[1] : 'audio/webm';
            const bstr = atob(parts[1]);
            
            // 转换为Uint8Array
            const n = bstr.length;
            const u8arr = new Uint8Array(n);
            
            for (let i = 0; i < n; i++) {
                u8arr[i] = bstr.charCodeAt(i);
            }
            
            return new Blob([u8arr], { type: mime });
        } catch (error) {
            console.error('Base64转Blob失败:', error);
            throw error;
        }
    }

    /**
     * 检查是否正在录音
     * @returns {boolean}
     */
    isCurrentlyRecording() {
        return this.isRecording;
    }

    /**
     * 检查是否正在播放
     * @returns {boolean}
     */
    isCurrentlyPlaying() {
        return this.audioElement && !this.audioElement.paused;
    }

    /**
     * 清理资源
     */
    cleanup() {
        // 停止录音
        if (this.isRecording && this.mediaRecorder) {
            this.mediaRecorder.stop();
        }

        // 停止播放
        this.stopAudio();

        // 释放媒体流
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }

        // 清空数据
        this.audioChunks = [];
        this.mediaRecorder = null;
        this.isRecording = false;

        console.log('音频服务资源已清理');
    }
}

// 创建全局音频服务实例
const audioService = new AudioService();
window.audioService = audioService;
export { audioService, AudioService };
