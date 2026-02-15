/**
 * 存储服务 - 负责所有数据的本地存储和检索
 * 使用localStorage进行数据持久化
 */
class StorageService {
  constructor() {
    // 存储键名
    this.ARTWORKS_KEY = 'child_care_artworks';
    this.SETTINGS_KEY = 'child_care_settings';
    
    // 是否启用压缩(默认启用)
    this.compressionEnabled = true;
  }

  /**
   * 保存作品到localStorage
   * @param {Object} artwork - 作品对象
   * @returns {boolean} 成功返回true,失败返回false
   */
  async saveArtwork(artwork) {
    try {
      // 验证必需字段
      if (!artwork.id || !artwork.imageData) {
        console.error('作品缺少必需字段: id 或 imageData');
        return false;
      }

      // 获取现有作品列表
      const artworks = this.getAllArtworks();
      
      // 压缩图片数据(如果启用压缩)
      let imageData = artwork.imageData;
      if (this.compressionEnabled && typeof PerformanceUtils !== 'undefined') {
        try {
          imageData = await PerformanceUtils.compressImage(artwork.imageData, 0.85, 1200, 900);
          console.log('图片已压缩');
        } catch (error) {
          console.warn('图片压缩失败,使用原始数据:', error);
        }
      }
      
      // 查找是否已存在该作品
      const existingIndex = artworks.findIndex(a => a.id === artwork.id);
      
      const artworkToSave = {
        title: '我的作品',
        audioData: null,
        templateId: null,
        ...artwork,
        imageData: imageData,
        timestamp: artwork.timestamp || Date.now(),
        lastModified: artwork.lastModified || Date.now()
      };
      
      if (existingIndex >= 0) {
        // 更新现有作品
        artworks[existingIndex] = {
          ...artworks[existingIndex],
          ...artworkToSave,
          lastModified: Date.now()
        };
      } else {
        // 添加新作品
        artworks.push(artworkToSave);
      }

      // 保存到localStorage
      localStorage.setItem(this.ARTWORKS_KEY, JSON.stringify(artworks));
      return true;
    } catch (error) {
      console.error('保存作品失败:', error);
      
      // 检查是否是存储空间不足错误
      if (error.name === 'QuotaExceededError') {
        console.error('localStorage空间不足');
      }
      
      return false;
    }
  }

  /**
   * 获取所有作品
   * @returns {Array<Object>} 作品数组
   */
  getAllArtworks() {
    try {
      const data = localStorage.getItem(this.ARTWORKS_KEY);
      if (!data) {
        return [];
      }
      
      const artworks = JSON.parse(data);
      
      // 验证数据格式
      if (!Array.isArray(artworks)) {
        console.error('作品数据格式错误,已重置');
        localStorage.removeItem(this.ARTWORKS_KEY);
        return [];
      }
      
      return artworks;
    } catch (error) {
      console.error('读取作品列表失败:', error);
      // 数据损坏时清除并返回空数组
      localStorage.removeItem(this.ARTWORKS_KEY);
      return [];
    }
  }

  /**
   * 获取单个作品
   * @param {string} id - 作品ID
   * @returns {Object|null} 作品对象,不存在返回null
   */
  getArtwork(id) {
    try {
      const artworks = this.getAllArtworks();
      const artwork = artworks.find(a => a.id === id);
      return artwork || null;
    } catch (error) {
      console.error('获取作品失败:', error);
      return null;
    }
  }

  /**
   * 删除作品
   * @param {string} id - 作品ID
   * @returns {boolean} 成功返回true,失败返回false
   */
  deleteArtwork(id) {
    try {
      const artworks = this.getAllArtworks();
      const filteredArtworks = artworks.filter(a => a.id !== id);
      
      // 检查是否找到并删除了作品
      if (filteredArtworks.length === artworks.length) {
        console.warn('未找到要删除的作品:', id);
        return false;
      }
      
      localStorage.setItem(this.ARTWORKS_KEY, JSON.stringify(filteredArtworks));
      return true;
    } catch (error) {
      console.error('删除作品失败:', error);
      return false;
    }
  }

  /**
   * 更新作品
   * @param {string} id - 作品ID
   * @param {Object} updates - 要更新的字段
   * @returns {boolean} 成功返回true,失败返回false
   */
  updateArtwork(id, updates) {
    try {
      const artworks = this.getAllArtworks();
      const index = artworks.findIndex(a => a.id === id);
      
      if (index === -1) {
        console.warn('未找到要更新的作品:', id);
        return false;
      }
      
      // 合并更新并设置最后修改时间
      artworks[index] = {
        ...artworks[index],
        ...updates,
        id: artworks[index].id, // 确保ID不被修改
        lastModified: Date.now()
      };
      
      localStorage.setItem(this.ARTWORKS_KEY, JSON.stringify(artworks));
      return true;
    } catch (error) {
      console.error('更新作品失败:', error);
      return false;
    }
  }

  /**
   * 检查存储空间
   * @returns {Object} 存储空间信息 { used, available, percentage, artworkCount }
   */
  checkStorageSpace() {
    try {
      // 计算已使用空间
      let used = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }
      
      // localStorage通常限制为5-10MB,这里使用5MB作为保守估计
      const totalSpace = 5 * 1024 * 1024; // 5MB in bytes
      const available = totalSpace - used;
      const percentage = (used / totalSpace) * 100;
      
      const artworks = this.getAllArtworks();
      
      return {
        used: used,
        available: available > 0 ? available : 0,
        percentage: Math.min(percentage, 100),
        artworkCount: artworks.length
      };
    } catch (error) {
      console.error('检查存储空间失败:', error);
      return {
        used: 0,
        available: 0,
        percentage: 0,
        artworkCount: 0
      };
    }
  }

  /**
   * 测试存储空间是否足够
   * @param {number} requiredSize - 需要的空间大小(字节)
   * @returns {boolean} 空间足够返回true,否则返回false
   */
  hasEnoughSpace(requiredSize = 1024 * 1024) {
    try {
      const spaceInfo = this.checkStorageSpace();
      return spaceInfo.available >= requiredSize;
    } catch (error) {
      console.error('检查空间是否足够失败:', error);
      return false;
    }
  }

  /**
   * 清空所有数据
   * @returns {boolean} 成功返回true,失败返回false
   */
  clearAll() {
    try {
      localStorage.removeItem(this.ARTWORKS_KEY);
      localStorage.removeItem(this.SETTINGS_KEY);
      return true;
    } catch (error) {
      console.error('清空数据失败:', error);
      return false;
    }
  }

  /**
   * 获取设置
   * @param {string} key - 设置键名
   * @param {*} defaultValue - 默认值
   * @returns {*} 设置值
   */
  getSetting(key, defaultValue = null) {
    try {
      const settings = JSON.parse(localStorage.getItem(this.SETTINGS_KEY) || '{}');
      return settings[key] !== undefined ? settings[key] : defaultValue;
    } catch (error) {
      console.error('获取设置失败:', error);
      return defaultValue;
    }
  }

  /**
   * 保存设置
   * @param {string} key - 设置键名
   * @param {*} value - 设置值
   * @returns {boolean} 成功返回true,失败返回false
   */
  setSetting(key, value) {
    try {
      const settings = JSON.parse(localStorage.getItem(this.SETTINGS_KEY) || '{}');
      settings[key] = value;
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('保存设置失败:', error);
      return false;
    }
  }
}

// 导出单例实例
const storageService = new StorageService();
window.storageService = storageService;
export { storageService, StorageService };
