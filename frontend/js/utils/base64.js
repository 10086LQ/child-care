/**
 * Base64编码工具
 * 用于处理图片和音频数据的编码和解码
 */
const Base64Encoder = {
    /**
     * 将Blob转换为Base64字符串
     * @param {Blob} blob - 要转换的Blob对象
     * @returns {Promise<string>} Base64编码的字符串
     */
    blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onloadend = () => {
                resolve(reader.result);
            };
            
            reader.onerror = (error) => {
                console.error('Blob转Base64失败:', error);
                reject(error);
            };
            
            reader.readAsDataURL(blob);
        });
    },

    /**
     * 将Base64字符串转换为Blob
     * @param {string} base64 - Base64编码的字符串
     * @param {string} mimeType - MIME类型(如'image/png', 'audio/webm')
     * @returns {Blob} Blob对象
     */
    base64ToBlob(base64, mimeType = 'image/png') {
        try {
            // 移除data URL前缀
            const base64Data = base64.split(',')[1] || base64;
            
            // 解码Base64
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            
            const byteArray = new Uint8Array(byteNumbers);
            return new Blob([byteArray], { type: mimeType });
        } catch (error) {
            console.error('Base64转Blob失败:', error);
            throw error;
        }
    },

    /**
     * 验证Base64字符串是否有效
     * @param {string} base64 - 要验证的Base64字符串
     * @returns {boolean} 是否有效
     */
    isValidBase64(base64) {
        if (!base64 || typeof base64 !== 'string') {
            return false;
        }
        
        try {
            // 移除data URL前缀
            const base64Data = base64.split(',')[1] || base64;
            
            // 尝试解码
            atob(base64Data);
            return true;
        } catch (error) {
            return false;
        }
    },

    /**
     * 获取Base64字符串的MIME类型
     * @param {string} base64 - Base64字符串
     * @returns {string|null} MIME类型
     */
    getMimeType(base64) {
        if (!base64 || typeof base64 !== 'string') {
            return null;
        }
        
        const match = base64.match(/^data:([^;]+);base64,/);
        return match ? match[1] : null;
    }
};
window.Base64Encoder = Base64Encoder;
export { Base64Encoder };
