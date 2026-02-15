/**
 * 日期格式化工具
 * 用于将时间戳转换为人类可读的日期格式
 */
const DateFormatter = {
    /**
     * 格式化时间戳为日期字符串
     * @param {number} timestamp - 时间戳(毫秒)
     * @param {string} format - 格式模板(默认: 'YYYY-MM-DD HH:mm:ss')
     * @returns {string} 格式化后的日期字符串
     */
    format(timestamp, format = 'YYYY-MM-DD HH:mm:ss') {
        const date = new Date(timestamp);
        
        if (isNaN(date.getTime())) {
            console.error('无效的时间戳:', timestamp);
            return '';
        }
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },

    /**
     * 格式化为友好的相对时间
     * @param {number} timestamp - 时间戳(毫秒)
     * @returns {string} 相对时间描述
     */
    formatRelative(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        if (diff < 0) {
            return '刚刚';
        }
        
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const months = Math.floor(days / 30);
        const years = Math.floor(days / 365);
        
        if (seconds < 60) {
            return '刚刚';
        } else if (minutes < 60) {
            return `${minutes}分钟前`;
        } else if (hours < 24) {
            return `${hours}小时前`;
        } else if (days < 30) {
            return `${days}天前`;
        } else if (months < 12) {
            return `${months}个月前`;
        } else {
            return `${years}年前`;
        }
    },

    /**
     * 格式化为儿童友好的日期描述
     * @param {number} timestamp - 时间戳(毫秒)
     * @returns {string} 儿童友好的日期描述
     */
    formatFriendly(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        
        const isToday = date.toDateString() === now.toDateString();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const isYesterday = date.toDateString() === yesterday.toDateString();
        
        if (isToday) {
            return `今天 ${this.format(timestamp, 'HH:mm')}`;
        } else if (isYesterday) {
            return `昨天 ${this.format(timestamp, 'HH:mm')}`;
        } else {
            return this.format(timestamp, 'MM月DD日 HH:mm');
        }
    },

    /**
     * 获取当前时间戳
     * @returns {number} 当前时间戳(毫秒)
     */
    now() {
        return Date.now();
    }
};
window.DateFormatter = DateFormatter;
export { DateFormatter };
