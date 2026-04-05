/**
 * 性能优化工具类
 */

class PerformanceUtils {
    /**
     * 节流函数 - 限制函数执行频率
     * @param {Function} func - 要节流的函数
     * @param {number} delay - 延迟时间(毫秒)
     * @returns {Function} 节流后的函数
     */
    static throttle(func, delay = 16) {
        let lastCall = 0;
        return function(...args) {
            const now = Date.now();
            if (now - lastCall >= delay) {
                lastCall = now;
                return func.apply(this, args);
            }
        };
    }

    /**
     * 防抖函数 - 延迟执行函数
     * @param {Function} func - 要防抖的函数
     * @param {number} delay - 延迟时间(毫秒)
     * @returns {Function} 防抖后的函数
     */
    static debounce(func, delay = 300) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func.apply(this, args);
            }, delay);
        };
    }

    /**
     * 压缩Base64图片数据
     * @param {string} base64Data - Base64编码的图片数据
     * @param {number} quality - 压缩质量(0-1)
     * @param {number} maxWidth - 最大宽度
     * @param {number} maxHeight - 最大高度
     * @returns {Promise<string>} 压缩后的Base64数据
     */
    static async compressImage(base64Data, quality = 0.8, maxWidth = 1200, maxHeight = 900) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => {
                // 计算缩放比例
                let width = img.width;
                let height = img.height;
                
                if (width > maxWidth || height > maxHeight) {
                    const ratio = Math.min(maxWidth / width, maxHeight / height);
                    width = Math.floor(width * ratio);
                    height = Math.floor(height * ratio);
                }
                
                // 创建离屏Canvas进行压缩
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // 导出压缩后的图片
                const compressedData = canvas.toDataURL('image/jpeg', quality);
                resolve(compressedData);
            };
            
            img.onerror = () => {
                reject(new Error('图片加载失败'));
            };
            
            img.src = base64Data;
        });
    }

    /**
     * 压缩字符串数据(使用简单的RLE压缩)
     * @param {string} str - 要压缩的字符串
     * @returns {string} 压缩后的字符串
     */
    static compressString(str) {
        if (!str) return str;
        
        try {
            // 使用LZ-based压缩算法
            return this.lzwCompress(str);
        } catch (error) {
            console.error('字符串压缩失败:', error);
            return str;
        }
    }

    /**
     * 解压缩字符串数据
     * @param {string} compressed - 压缩后的字符串
     * @returns {string} 解压后的字符串
     */
    static decompressString(compressed) {
        if (!compressed) return compressed;
        
        try {
            return this.lzwDecompress(compressed);
        } catch (error) {
            console.error('字符串解压失败:', error);
            return compressed;
        }
    }

    /**
     * LZW压缩算法
     * @param {string} str - 要压缩的字符串
     * @returns {string} 压缩后的字符串
     */
    static lzwCompress(str) {
        const dict = {};
        const data = (str + '').split('');
        const out = [];
        let currChar;
        let phrase = data[0];
        let code = 256;
        
        for (let i = 1; i < data.length; i++) {
            currChar = data[i];
            if (dict[phrase + currChar] != null) {
                phrase += currChar;
            } else {
                out.push(phrase.length > 1 ? dict[phrase] : phrase.charCodeAt(0));
                dict[phrase + currChar] = code;
                code++;
                phrase = currChar;
            }
        }
        
        out.push(phrase.length > 1 ? dict[phrase] : phrase.charCodeAt(0));
        
        // 转换为字符串
        return out.map(code => String.fromCharCode(code)).join('');
    }

    /**
     * LZW解压算法
     * @param {string} compressed - 压缩后的字符串
     * @returns {string} 解压后的字符串
     */
    static lzwDecompress(compressed) {
        const dict = {};
        const data = compressed.split('').map(char => char.charCodeAt(0));
        let currChar = String.fromCharCode(data[0]);
        let oldPhrase = currChar;
        const out = [currChar];
        let code = 256;
        let phrase;
        
        for (let i = 1; i < data.length; i++) {
            const currCode = data[i];
            
            if (currCode < 256) {
                phrase = String.fromCharCode(currCode);
            } else {
                phrase = dict[currCode] ? dict[currCode] : (oldPhrase + currChar);
            }
            
            out.push(phrase);
            currChar = phrase.charAt(0);
            dict[code] = oldPhrase + currChar;
            code++;
            oldPhrase = phrase;
        }
        
        return out.join('');
    }

    /**
     * 测量函数执行时间
     * @param {Function} func - 要测量的函数
     * @param {string} label - 标签
     * @returns {Function} 包装后的函数
     */
    static measurePerformance(func, label = 'Function') {
        return async function(...args) {
            const start = performance.now();
            const result = await func.apply(this, args);
            const end = performance.now();
            console.log(`${label} 执行时间: ${(end - start).toFixed(2)}ms`);
            return result;
        };
    }

    /**
     * 批量处理任务(避免阻塞UI)
     * @param {Array} items - 要处理的项目数组
     * @param {Function} processor - 处理函数
     * @param {number} batchSize - 每批处理的数量
     * @returns {Promise<Array>} 处理结果数组
     */
    static async batchProcess(items, processor, batchSize = 10) {
        const results = [];
        
        for (let i = 0; i < items.length; i += batchSize) {
            const batch = items.slice(i, i + batchSize);
            
            // 处理当前批次
            const batchResults = await Promise.all(
                batch.map(item => processor(item))
            );
            
            results.push(...batchResults);
            
            // 让出控制权给浏览器,避免阻塞UI
            if (i + batchSize < items.length) {
                await new Promise(resolve => setTimeout(resolve, 0));
            }
        }
        
        return results;
    }

    /**
     * 创建离屏Canvas
     * @param {number} width - 宽度
     * @param {number} height - 高度
     * @returns {Object} { canvas, ctx }
     */
    static createOffscreenCanvas(width, height) {
        // 优先使用OffscreenCanvas(如果支持)
        if (typeof OffscreenCanvas !== 'undefined') {
            const canvas = new OffscreenCanvas(width, height);
            const ctx = canvas.getContext('2d');
            return { canvas, ctx };
        }
        
        // 降级方案:使用普通Canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        return { canvas, ctx };
    }

    /**
     * 优化Canvas渲染性能
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    static optimizeCanvasContext(ctx) {
        // 禁用图像平滑(提高性能)
        ctx.imageSmoothingEnabled = false;
        
        // 设置合成操作为更快的模式
        ctx.globalCompositeOperation = 'source-over';
    }

    /**
     * 计算数据大小(字节)
     * @param {*} data - 数据
     * @returns {number} 字节数
     */
    static calculateDataSize(data) {
        const str = typeof data === 'string' ? data : JSON.stringify(data);
        return new Blob([str]).size;
    }

    /**
     * 格式化字节大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化后的字符串
     */
    static formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
}
window.PerformanceUtils = PerformanceUtils;
export { PerformanceUtils };
