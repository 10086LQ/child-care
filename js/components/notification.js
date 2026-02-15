/**
 * 通用提示组件 - 用于显示成功、错误、确认等消息
 * 使用儿童友好的语言和表情符号
 */

class NotificationComponent {
    constructor() {
        this.toastContainer = null;
        this.modalContainer = null;
        this.init();
    }

    /**
     * 初始化提示组件
     */
    init() {
        // 创建Toast容器
        this.toastContainer = document.createElement('div');
        this.toastContainer.className = 'toast-container';
        document.body.appendChild(this.toastContainer);

        // 创建模态框容器
        this.modalContainer = document.createElement('div');
        this.modalContainer.className = 'modal-container';
        document.body.appendChild(this.modalContainer);
    }

    /**
     * 显示成功提示
     * @param {string} message - 提示消息
     * @param {number} duration - 显示时长(毫秒),默认3000
     */
    showSuccess(message, duration = 3000) {
        this.showToast(message, 'success', duration);
    }

    /**
     * 显示错误提示
     * @param {string} message - 错误消息
     * @param {Function} onRetry - 重试回调函数(可选)
     * @param {number} duration - 显示时长(毫秒),默认5000
     */
    showError(message, onRetry = null, duration = 5000) {
        if (onRetry) {
            // 如果有重试回调,显示带重试按钮的错误提示
            this.showErrorWithRetry(message, onRetry);
        } else {
            // 否则显示普通错误Toast
            this.showToast(message, 'error', duration);
        }
    }

    /**
     * 显示信息提示
     * @param {string} message - 提示消息
     * @param {number} duration - 显示时长(毫秒),默认3000
     */
    showInfo(message, duration = 3000) {
        this.showToast(message, 'info', duration);
    }

    /**
     * 显示警告提示
     * @param {string} message - 警告消息
     * @param {number} duration - 显示时长(毫秒),默认4000
     */
    showWarning(message, duration = 4000) {
        this.showToast(message, 'warning', duration);
    }

    /**
     * 显示Toast提示
     * @param {string} message - 消息内容
     * @param {string} type - 类型: success, error, info, warning
     * @param {number} duration - 显示时长
     */
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `notification-toast notification-${type}`;
        
        // 根据类型选择表情符号
        const emoji = this.getEmoji(type);
        
        toast.innerHTML = `
            <span class="toast-emoji">${emoji}</span>
            <span class="toast-message">${message}</span>
        `;

        this.toastContainer.appendChild(toast);

        // 触发动画
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);

        // 自动隐藏
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    this.toastContainer.removeChild(toast);
                }
            }, 300);
        }, duration);
    }

    /**
     * 显示带重试按钮的错误提示
     * @param {string} message - 错误消息
     * @param {Function} onRetry - 重试回调函数
     */
    showErrorWithRetry(message, onRetry) {
        const modal = document.createElement('div');
        modal.className = 'notification-modal';
        
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content error-modal">
                <div class="modal-icon">😢</div>
                <h3 class="modal-title">哎呀,出了点小问题</h3>
                <p class="modal-message">${message}</p>
                <div class="modal-actions">
                    <button class="btn-modal btn-retry">🔄 再试一次</button>
                    <button class="btn-modal btn-cancel">取消</button>
                </div>
            </div>
        `;

        this.modalContainer.appendChild(modal);

        // 触发动画
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);

        // 绑定事件
        const btnRetry = modal.querySelector('.btn-retry');
        const btnCancel = modal.querySelector('.btn-cancel');
        const overlay = modal.querySelector('.modal-overlay');

        const closeModal = () => {
            modal.classList.remove('show');
            setTimeout(() => {
                if (modal.parentNode) {
                    this.modalContainer.removeChild(modal);
                }
            }, 300);
        };

        btnRetry.addEventListener('click', () => {
            closeModal();
            if (onRetry) onRetry();
        });

        btnCancel.addEventListener('click', closeModal);
        overlay.addEventListener('click', closeModal);
    }

    /**
     * 显示确认对话框
     * @param {string} message - 确认消息
     * @param {Function} onConfirm - 确认回调函数
     * @param {Function} onCancel - 取消回调函数(可选)
     * @param {Object} options - 配置选项
     */
    showConfirm(message, onConfirm, onCancel = null, options = {}) {
        const {
            title = '确认一下',
            confirmText = '确定',
            cancelText = '取消',
            emoji = '🤔',
            danger = false
        } = options;

        const modal = document.createElement('div');
        modal.className = 'notification-modal';
        
        const dangerClass = danger ? 'danger-modal' : '';
        
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content confirm-modal ${dangerClass}">
                <div class="modal-icon">${emoji}</div>
                <h3 class="modal-title">${title}</h3>
                <p class="modal-message">${message}</p>
                <div class="modal-actions">
                    <button class="btn-modal btn-confirm ${danger ? 'btn-danger' : 'btn-primary'}">${confirmText}</button>
                    <button class="btn-modal btn-cancel">${cancelText}</button>
                </div>
            </div>
        `;

        this.modalContainer.appendChild(modal);

        // 触发动画
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);

        // 绑定事件
        const btnConfirm = modal.querySelector('.btn-confirm');
        const btnCancelBtn = modal.querySelector('.btn-cancel');
        const overlay = modal.querySelector('.modal-overlay');

        const closeModal = () => {
            modal.classList.remove('show');
            setTimeout(() => {
                if (modal.parentNode) {
                    this.modalContainer.removeChild(modal);
                }
            }, 300);
        };

        btnConfirm.addEventListener('click', () => {
            closeModal();
            if (onConfirm) onConfirm();
        });

        btnCancelBtn.addEventListener('click', () => {
            closeModal();
            if (onCancel) onCancel();
        });

        overlay.addEventListener('click', () => {
            closeModal();
            if (onCancel) onCancel();
        });
    }

    /**
     * 显示加载提示
     * @param {string} message - 加载消息
     * @returns {Function} 关闭加载提示的函数
     */
    showLoading(message = '加载中...') {
        const modal = document.createElement('div');
        modal.className = 'notification-modal loading-modal';
        
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content loading-content">
                <div class="spinner"></div>
                <p class="loading-message">${message}</p>
            </div>
        `;

        this.modalContainer.appendChild(modal);

        // 触发动画
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);

        // 返回关闭函数
        return () => {
            modal.classList.remove('show');
            setTimeout(() => {
                if (modal.parentNode) {
                    this.modalContainer.removeChild(modal);
                }
            }, 300);
        };
    }

    /**
     * 根据类型获取表情符号
     * @param {string} type - 类型
     * @returns {string} 表情符号
     */
    getEmoji(type) {
        const emojiMap = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        return emojiMap[type] || 'ℹ️';
    }

    /**
     * 清除所有提示
     */
    clearAll() {
        // 清除所有Toast
        while (this.toastContainer.firstChild) {
            this.toastContainer.removeChild(this.toastContainer.firstChild);
        }

        // 清除所有模态框
        while (this.modalContainer.firstChild) {
            this.modalContainer.removeChild(this.modalContainer.firstChild);
        }
    }
}

// 创建全局通知实例
const Notification = new NotificationComponent();
window.Notification = Notification;
export { Notification, NotificationComponent };
