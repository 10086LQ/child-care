/**
 * 用户信息管理器
 * 每次访问时收集用户基本信息
 */

class UserInfoManager {
    constructor() {
        this.storageKey = 'user_info';
    }

    /**
     * 获取已保存的用户信息
     * @returns {Object|null}
     */
    getUserInfo() {
        try {
            const info = localStorage.getItem(this.storageKey);
            return info ? JSON.parse(info) : null;
        } catch (e) {
            console.error('无法获取用户信息:', e);
            return null;
        }
    }

    /**
     * 保存用户信息
     * @param {Object} userInfo - 用户信息对象
     */
    saveUserInfo(userInfo) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(userInfo));
        } catch (e) {
            console.error('无法保存用户信息:', e);
        }
    }

    /**
     * 显示用户信息收集表单
     * @returns {Promise} 用户提交后resolve用户信息
     */
    showUserInfoForm() {
        return new Promise((resolve) => {
            // 创建表单模态框
            const modal = document.createElement('div');
            modal.className = 'privacy-modal';
            
            // 获取已保存的信息用于预填充
            const savedInfo = this.getUserInfo() || {};
            
            modal.innerHTML = `
                <div class="privacy-overlay"></div>
                <div class="privacy-content user-info-modal">
                    <div class="privacy-header">
                        <div class="privacy-icon">🌈</div>
                        <h2 class="privacy-title">欢迎来到童心陪诊!</h2>
                        <p class="privacy-subtitle">让我们先认识一下吧 ✨</p>
                    </div>
                    
                    <div class="privacy-body">
                        <div class="user-info-form">
                            <div class="form-group">
                                <label for="user-name">
                                    <span class="label-icon">👤</span>
                                    <span class="label-text">你叫什么名字呀?</span>
                                    <span class="required">*</span>
                                </label>
                                <input 
                                    type="text" 
                                    id="user-name" 
                                    placeholder="请输入你的名字" 
                                    value="${savedInfo.name || ''}"
                                    required
                                />
                            </div>
                            
                            <div class="form-group">
                                <label for="user-age">
                                    <span class="label-icon">🎂</span>
                                    <span class="label-text">你今年几岁啦?</span>
                                    <span class="required">*</span>
                                </label>
                                <input 
                                    type="number" 
                                    id="user-age" 
                                    placeholder="请输入你的年龄" 
                                    value="${savedInfo.age || ''}"
                                    min="1" 
                                    max="120"
                                    required
                                />
                            </div>
                            
                            <div class="form-group">
                                <label>
                                    <span class="label-icon">🎨</span>
                                    <span class="label-text">你是男生还是女生?</span>
                                    <span class="required">*</span>
                                </label>
                                <div class="gender-options">
                                    <label class="gender-option">
                                        <input type="radio" name="gender" value="男" ${savedInfo.gender === '男' ? 'checked' : ''} required />
                                        <span class="gender-label">
                                            <span class="gender-emoji">👦</span>
                                            <span>男生</span>
                                        </span>
                                    </label>
                                    <label class="gender-option">
                                        <input type="radio" name="gender" value="女" ${savedInfo.gender === '女' ? 'checked' : ''} required />
                                        <span class="gender-label">
                                            <span class="gender-emoji">👧</span>
                                            <span>女生</span>
                                        </span>
                                    </label>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="user-condition">
                                    <span class="label-icon">💭</span>
                                    <span class="label-text">想跟我们说说你的情况吗?</span>
                                    <span class="optional">(可以不填哦)</span>
                                </label>
                                <textarea 
                                    id="user-condition" 
                                    placeholder="可以简单说说你的感受或情况..."
                                    rows="3"
                                >${savedInfo.condition || ''}</textarea>
                            </div>
                            
                            <div class="form-error" style="display: none;"></div>
                        </div>
                    </div>
                    
                    <div class="privacy-footer">
                        <button class="btn-accept">
                            <span>开始我的创作之旅</span>
                            <span class="btn-icon">🎨</span>
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // 触发动画
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);

            // 表单验证和提交
            const btnAccept = modal.querySelector('.btn-accept');
            const errorDiv = modal.querySelector('.form-error');
            
            btnAccept.addEventListener('click', () => {
                const name = document.getElementById('user-name').value.trim();
                const age = document.getElementById('user-age').value.trim();
                const genderInput = document.querySelector('input[name="gender"]:checked');
                const gender = genderInput ? genderInput.value : '';
                const condition = document.getElementById('user-condition').value.trim();
                
                // 验证必填项
                if (!name) {
                    errorDiv.innerHTML = '<span class="error-icon">⚠️</span> 请告诉我们你的名字哦';
                    errorDiv.style.display = 'block';
                    document.getElementById('user-name').focus();
                    return;
                }
                
                if (!age) {
                    errorDiv.innerHTML = '<span class="error-icon">⚠️</span> 请告诉我们你的年龄哦';
                    errorDiv.style.display = 'block';
                    document.getElementById('user-age').focus();
                    return;
                }
                
                if (!gender) {
                    errorDiv.innerHTML = '<span class="error-icon">⚠️</span> 请选择你的性别哦';
                    errorDiv.style.display = 'block';
                    return;
                }
                
                // 保存用户信息
                const userInfo = { name, age, gender, condition };
                this.saveUserInfo(userInfo);
                
                // 关闭模态框
                modal.classList.remove('show');
                setTimeout(() => {
                    if (modal.parentNode) {
                        document.body.removeChild(modal);
                    }
                    
                    // 如果当前在首页,触发首页重新渲染
                    if (window.router && window.router.currentPath === '/') {
                        window.router.navigate('/', {}, false);
                    }
                    
                    resolve(userInfo);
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
     * 每次访问时显示表单
     * @returns {Promise}
     */
    async checkAndShow() {
        return await this.showUserInfoForm();
    }
}

// 创建全局用户信息管理器实例
const Privacy = new UserInfoManager();
window.Privacy = Privacy;
export { Privacy, UserInfoManager };
