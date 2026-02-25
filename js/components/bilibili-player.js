/**
 * B站视频播放器组件
 * 用于嵌入和播放B站视频
 */

class BilibiliPlayerComponent {
    constructor(container) {
        this.container = container;
        this.iframe = null;
        this.currentBvid = null;
    }

    /**
     * 加载B站视频
     * @param {string} bvid - B站视频BV号
     * @param {string} videoName - 视频名称（用于显示）
     */
    loadVideo(bvid, videoName = '') {
        if (!this.container) {
            console.error('播放器容器不存在');
            return;
        }

        if (!bvid) {
            this._showError('视频暂未上传到B站');
            return;
        }

        this.currentBvid = bvid;
        this._createPlayer(bvid, videoName);
        console.log('B站视频已加载:', bvid);
    }

    /**
     * 销毁播放器
     */
    destroy() {
        if (this.iframe) {
            this.iframe.src = '';
            this.iframe = null;
        }

        if (this.container) {
            this.container.innerHTML = '';
        }

        this.currentBvid = null;
        console.log('B站播放器已销毁');
    }

    /**
     * 创建播放器DOM
     * @private
     * @param {string} bvid - B站视频BV号
     * @param {string} videoName - 视频名称
     */
    _createPlayer(bvid, videoName) {
        // B站嵌入播放器URL
        const embedUrl = `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1&danmaku=0`;
        const videoUrl = `https://www.bilibili.com/video/${bvid}`;

        this.container.innerHTML = `
            <div class="bilibili-player">
                <div class="bilibili-player-wrapper">
                    <iframe 
                        class="bilibili-iframe"
                        src="${embedUrl}"
                        scrolling="no" 
                        border="0" 
                        frameborder="no" 
                        framespacing="0" 
                        allowfullscreen="true"
                        sandbox="allow-scripts allow-same-origin allow-presentation"
                        referrerpolicy="no-referrer"
                    ></iframe>
                </div>
                <div class="bilibili-info">
                    <span class="video-name">${videoName}</span>
                    <a href="${videoUrl}" target="_blank" class="bilibili-link" title="在B站打开">
                        <span class="bilibili-icon">📺</span>
                        <span class="link-text">在B站观看</span>
                    </a>
                </div>
            </div>
        `;

        this.iframe = this.container.querySelector('.bilibili-iframe');
    }

    /**
     * 显示错误信息
     * @private
     * @param {string} message - 错误信息
     */
    _showError(message) {
        this.container.innerHTML = `
            <div class="bilibili-player-error">
                <div class="error-icon">⚠️</div>
                <div class="error-message">${message}</div>
                <div class="error-hint">请联系管理员上传视频</div>
            </div>
        `;
    }
}

// 将组件暴露到全局
window.BilibiliPlayerComponent = BilibiliPlayerComponent;
export { BilibiliPlayerComponent };
