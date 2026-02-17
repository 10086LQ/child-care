/**
 * 浏览器兼容性检查工具
 * 检测必需的API支持并显示友好的升级提示
 */

class CompatibilityChecker {
    constructor() {
        this.requiredFeatures = {
            canvas: {
                name: 'Canvas绘画',
                check: () => {
                    const canvas = document.createElement('canvas');
                    return !!(canvas.getContext && canvas.getContext('2d'));
                },
                description: '用于绘画功能'
            },
            localStorage: {
                name: '本地存储',
                check: () => {
                    try {
                        const test = '__storage_test__';
                        localStorage.setItem(test, test);
                        localStorage.removeItem(test);
                        return true;
                    } catch (e) {
                        return false;
                    }
                },
                description: '用于保存作品'
            },
            mediaRecorder: {
                name: '录音功能',
                check: () => {
                    return !!(navigator.mediaDevices && 
                             navigator.mediaDevices.getUserMedia && 
                             typeof MediaRecorder !== 'undefined');
                },
                description: '用于录制语音故事',
                optional: true // 设为可选,因为需要HTTPS或localhost才能使用
            },
            intersectionObserver: {
                name: '图片懒加载',
                check: () => {
                    return typeof IntersectionObserver !== 'undefined';
                },
                description: '用于优化图片加载',
                optional: true
            },
            fetch: {
                name: '网络请求',
                check: () => {
                    return typeof fetch !== 'undefined';
                },
                description: '用于加载资源'
            }
        };
    }

    /**
     * 检查所有必需功能
     * @returns {Object} 检查结果
     */
    checkAll() {
        const results = {
            supported: [],
            unsupported: [],
            optional: [],
            allSupported: true,
            hasOptionalIssues: false
        };

        for (const [key, feature] of Object.entries(this.requiredFeatures)) {
            const isSupported = feature.check();
            
            if (isSupported) {
                results.supported.push({
                    key,
                    ...feature
                });
            } else {
                if (feature.optional) {
                    results.optional.push({
                        key,
                        ...feature
                    });
                    results.hasOptionalIssues = true;
                } else {
                    results.unsupported.push({
                        key,
                        ...feature
                    });
                    results.allSupported = false;
                }
            }
        }

        return results;
    }

    /**
     * 显示兼容性检查结果
     * @param {Object} results - 检查结果
     */
    showResults(results) {
        if (results.allSupported) {
            // 所有必需功能都支持
            if (results.hasOptionalIssues) {
                // 有可选功能不支持,显示警告
                this.showOptionalWarning(results.optional);
            }
            return true;
        } else {
            // 有必需功能不支持,显示错误
            this.showCompatibilityError(results.unsupported);
            return false;
        }
    }

    /**
     * 显示兼容性错误
     * @param {Array} unsupported - 不支持的功能列表
     */
    showCompatibilityError(unsupported) {
        const featureList = unsupported
            .map(f => `• ${f.name} - ${f.description}`)
            .join('\n');

        const message = `
            <div class="compatibility-error">
                <div class="error-icon">😢</div>
                <h2>浏览器版本有点旧了</h2>
                <p>你的浏览器不支持以下功能:</p>
                <div class="feature-list">
                    ${unsupported.map(f => `
                        <div class="feature-item">
                            <span class="feature-icon">❌</span>
                            <div class="feature-info">
                                <strong>${f.name}</strong>
                                <span>${f.description}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <p class="upgrade-hint">建议升级到最新版本的浏览器,以获得最佳体验!</p>
                <div class="browser-recommendations">
                    <h3>推荐浏览器:</h3>
                    <div class="browser-list">
                        <a href="https://www.google.com/chrome/" target="_blank" class="browser-link">
                            <span class="browser-icon">🌐</span>
                            <span>Chrome 90+</span>
                        </a>
                        <a href="https://www.mozilla.org/firefox/" target="_blank" class="browser-link">
                            <span class="browser-icon">🦊</span>
                            <span>Firefox 88+</span>
                        </a>
                        <a href="https://www.microsoft.com/edge" target="_blank" class="browser-link">
                            <span class="browser-icon">🌊</span>
                            <span>Edge 90+</span>
                        </a>
                        <a href="https://www.apple.com/safari/" target="_blank" class="browser-link">
                            <span class="browser-icon">🧭</span>
                            <span>Safari 14+</span>
                        </a>
                    </div>
                </div>
            </div>
        `;

        // 创建全屏错误提示
        const errorContainer = document.createElement('div');
        errorContainer.className = 'compatibility-error-container';
        errorContainer.innerHTML = message;
        document.body.innerHTML = '';
        document.body.appendChild(errorContainer);
    }

    /**
     * 显示可选功能警告
     * @param {Array} optional - 不支持的可选功能列表
     */
    showOptionalWarning(optional) {
        if (typeof Notification === 'undefined') {
            // 如果通知组件还没加载,使用console警告
            console.warn('部分可选功能不支持:', optional);
            return;
        }

        const featureNames = optional.map(f => f.name).join('、');
        Notification.showWarning(
            `你的浏览器不支持${featureNames},但不影响核心功能使用 😊`,
            5000
        );
    }

    /**
     * 获取浏览器信息
     * @returns {Object} 浏览器信息
     */
    getBrowserInfo() {
        const ua = navigator.userAgent;
        let browserName = '未知浏览器';
        let browserVersion = '未知版本';

        // 检测浏览器类型
        if (ua.indexOf('Chrome') > -1 && ua.indexOf('Edg') === -1) {
            browserName = 'Chrome';
            const match = ua.match(/Chrome\/(\d+)/);
            if (match) browserVersion = match[1];
        } else if (ua.indexOf('Edg') > -1) {
            browserName = 'Edge';
            const match = ua.match(/Edg\/(\d+)/);
            if (match) browserVersion = match[1];
        } else if (ua.indexOf('Firefox') > -1) {
            browserName = 'Firefox';
            const match = ua.match(/Firefox\/(\d+)/);
            if (match) browserVersion = match[1];
        } else if (ua.indexOf('Safari') > -1 && ua.indexOf('Chrome') === -1) {
            browserName = 'Safari';
            const match = ua.match(/Version\/(\d+)/);
            if (match) browserVersion = match[1];
        }

        return {
            name: browserName,
            version: browserVersion,
            userAgent: ua
        };
    }

    /**
     * 检查是否为移动设备
     * @returns {boolean}
     */
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
            navigator.userAgent
        );
    }

    /**
     * 检查是否为触摸设备
     * @returns {boolean}
     */
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    /**
     * 记录兼容性信息到控制台
     */
    logCompatibilityInfo() {
        const browserInfo = this.getBrowserInfo();
        const results = this.checkAll();
        
        console.group('🔍 浏览器兼容性信息');
        console.log('浏览器:', `${browserInfo.name} ${browserInfo.version}`);
        console.log('移动设备:', this.isMobile() ? '是' : '否');
        console.log('触摸设备:', this.isTouchDevice() ? '是' : '否');
        console.log('支持的功能:', results.supported.map(f => f.name).join(', '));
        
        if (results.unsupported.length > 0) {
            console.warn('不支持的必需功能:', results.unsupported.map(f => f.name).join(', '));
        }
        
        if (results.optional.length > 0) {
            console.info('不支持的可选功能:', results.optional.map(f => f.name).join(', '));
        }
        
        console.groupEnd();
    }
}

// 创建全局兼容性检查器实例
const CompatibilityCheck = new CompatibilityChecker();

// 导出供其他模块使用
window.CompatibilityCheck = CompatibilityCheck;
export { CompatibilityCheck };
