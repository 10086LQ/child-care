/**
 * 隐私说明管理器
 * 在首次使用时显示隐私说明,告知数据仅存储在本地
 */

class PrivacyManager {
    constructor() {
        this.storageKey = 'privacy_accepted';
        this.hasAccepted = this.checkAcceptance();
    }

    /**
     * 检查用户是否已接受隐私说明
     * @returns {boolean}
     */
    checkAcceptance() {
        try {
            return localStorage.getItem(this.storageKey) === 'true';
        } catch (e) {
            console.error('无法检查隐私接受状态:', e);
            return false;
        }
    }

    /**
     * 标记用户已接受隐私说明
     */
    markAsAccepted() {
        try {
            localStorage.setItem(this.storageKey, 'true');
            this.hasAccepted = true;
        } catch (e) {
            console.error('无法保存隐私接受状态:', e);
        }
    }

    /**
     * 重置隐私接受状态(用于测试)
     */
    reset() {
        try {
            localStorage.removeItem(this.storageKey);
            this.hasAccepted = false;
        } catch (e) {
            console.error('无法重置隐私接受状态:', e);
        }
    }

    /**
     * 显示隐私说明
     * @returns {Promise} 用户接受后resolve
     */
    showPrivacyNotice() {
        return new Promise((resolve) => {
            // 如果已经接受过,直接resolve
            if (this.hasAccepted) {
                resolve();
                return;
            }

            // 创建隐私说明模态框
            const modal = document.createElement('div');
            modal.className = 'privacy-modal';
            
            modal.innerHTML = `
                <div class="privacy-overlay"></div>
                <div class="privacy-content">
                    <div class="privacy-header">
                        <div class="privacy-icon">🔒</div>
                        <h2 class="privacy-title">欢迎来到童心陪诊!</h2>
                    </div>
                    
                    <div class="privacy-body">
                        <div class="privacy-section">
                            <div class="section-icon">✨</div>
                            <div class="section-content">
                                <h3>这是一个安全的小天地</h3>
                                <p>在这里,你可以自由地画画、录制语音故事,表达你的想法和感受。</p>
                            </div>
                        </div>
                        
                        <div class="privacy-section">
                            <div class="section-icon">💾</div>
                            <div class="section-content">
                                <h3>你的作品只保存在你的设备上</h3>
                                <p>所有的画作和语音故事都只存储在你现在使用的设备里,不会上传到网络上。</p>
                            </div>
                        </div>
                        
                        <div class="privacy-section">
                            <div class="section-icon">🔐</div>
                            <div class="section-content">
                                <h3>你的隐私很重要</h3>
                                <p>我们不会收集你的任何个人信息,也不会把你的作品分享给别人。</p>
                            </div>
                        </div>
                        
                        <div class="privacy-section highlight">
                            <div class="section-icon">⚠️</div>
                            <div class="section-content">
                                <h3>温馨提示</h3>
                                <p>如果清除浏览器数据或更换设备,你的作品可能会丢失。建议定期导出保存重要作品哦!</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="privacy-footer">
                        <button class="btn-accept">我知道了,开始使用 🎨</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // 触发动画
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);

            // 绑定接受按钮事件
            const btnAccept = modal.querySelector('.btn-accept');
            btnAccept.addEventListener('click', () => {
                // 标记为已接受
                this.markAsAccepted();
                
                // 关闭模态框
                modal.classList.remove('show');
                setTimeout(() => {
                    if (modal.parentNode) {
                        document.body.removeChild(modal);
                    }
                    resolve();
                }, 300);
            });

            // 防止点击遮罩层关闭
            const overlay = modal.querySelector('.privacy-overlay');
            overlay.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });
    }

    /**
     * 在应用启动时检查并显示隐私说明
     * @returns {Promise}
     */
    async checkAndShow() {
        if (!this.hasAccepted) {
            await this.showPrivacyNotice();
        }
    }

    /**
     * 获取隐私政策文本
     * @returns {string}
     */
    getPrivacyPolicyText() {
        return `
童心陪诊隐私说明

1. 数据存储
   - 所有作品和语音故事仅存储在您的设备本地浏览器中
   - 我们不会将任何数据上传到服务器
   - 数据使用浏览器的localStorage技术存储

2. 数据安全
   - 您的作品和个人创作完全私密
   - 我们不收集任何个人身份信息
   - 我们不使用任何追踪或分析工具

3. 数据备份
   - 建议定期使用导出功能备份重要作品
   - 清除浏览器数据会导致作品丢失
   - 更换设备需要重新创作或导入备份

4. 使用权限
   - 麦克风权限:仅用于录制语音故事
   - 存储权限:仅用于保存作品到本地
   - 我们不会访问其他设备功能

5. 联系方式
   - 如有任何疑问,请联系您的医护人员
        `.trim();
    }
}

// 创建全局隐私管理器实例
const Privacy = new PrivacyManager();
window.Privacy = Privacy;
export { Privacy, PrivacyManager };
