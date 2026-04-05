/**
 * 事件总线 - 用于组件间通信
 * 实现发布-订阅模式,解耦组件之间的依赖关系
 */
class EventBusClass {
    constructor() {
        // 存储事件监听器的映射表
        this.listeners = new Map();
    }

    /**
     * 订阅事件
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     * @returns {Function} 取消订阅的函数
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        
        this.listeners.get(event).push(callback);
        
        // 返回取消订阅函数
        return () => this.off(event, callback);
    }

    /**
     * 订阅事件(仅触发一次)
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     * @returns {Function} 取消订阅的函数
     */
    once(event, callback) {
        const wrappedCallback = (...args) => {
            callback(...args);
            this.off(event, wrappedCallback);
        };
        
        return this.on(event, wrappedCallback);
    }

    /**
     * 取消订阅事件
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    off(event, callback) {
        if (!this.listeners.has(event)) {
            return;
        }
        
        const callbacks = this.listeners.get(event);
        const index = callbacks.indexOf(callback);
        
        if (index !== -1) {
            callbacks.splice(index, 1);
        }
        
        // 如果没有监听器了,删除该事件
        if (callbacks.length === 0) {
            this.listeners.delete(event);
        }
    }

    /**
     * 发布事件
     * @param {string} event - 事件名称
     * @param {*} data - 事件数据
     */
    emit(event, data) {
        if (!this.listeners.has(event)) {
            return;
        }
        
        const callbacks = this.listeners.get(event);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`事件处理错误 [${event}]:`, error);
            }
        });
    }

    /**
     * 清空所有事件监听器
     */
    clear() {
        this.listeners.clear();
    }

    /**
     * 获取指定事件的监听器数量
     * @param {string} event - 事件名称
     * @returns {number} 监听器数量
     */
    listenerCount(event) {
        return this.listeners.has(event) ? this.listeners.get(event).length : 0;
    }
}

// 创建全局事件总线实例
const EventBus = new EventBusClass();

// 导出供其他模块使用
window.EventBus = EventBus;
export { EventBus, EventBusClass };
