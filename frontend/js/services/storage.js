/**
 * 存储服务 - 负责所有数据的存储和检索
 * 使用后端 API 实现数据持久化和多用户隔离
 */
class StorageService {
  constructor() {
    // 是否启用压缩(默认启用)
    this.compressionEnabled = true;
  }

  /**
   * 保存作品到后端
   * @param {Object} artwork - 作品对象
   * @returns {boolean} 成功返回true,失败返回false
   */
  async saveArtwork(artwork) {
    try {
      // 验证必需字段
      if (!artwork.imageData) {
        console.error('作品缺少必需字段: imageData');
        return false;
      }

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

      const artworkToSave = {
        title: artwork.title || '我的作品',
        image_data: imageData,
        description: artwork.description || '',
        is_public: artwork.isPublic || false
      };

      // 保存到后端
      const response = await window.authService.createDrawing(artworkToSave);
      return !!response.data;
    } catch (error) {
      console.error('保存作品失败:', error);
      return false;
    }
  }

  /**
   * 获取所有作品
   * @returns {Array<Object>} 作品数组
   */
  async getAllArtworks() {
    try {
      const response = await window.authService.getDrawings();
      const drawings = response.data || [];

      // 转换为前端期望的格式
      return drawings.map(d => ({
        id: d.id.toString(),
        title: d.title,
        imageData: d.image_data,
        description: d.description,
        isPublic: d.is_public,
        timestamp: new Date(d.created_at).getTime(),
        lastModified: new Date(d.updated_at).getTime()
      }));
    } catch (error) {
      console.error('读取作品列表失败:', error);
      return [];
    }
  }

  /**
   * 获取单个作品
   * @param {string} id - 作品ID
   * @returns {Object|null} 作品对象,不存在返回null
   */
  async getArtwork(id) {
    try {
      const artworks = await this.getAllArtworks();
      return artworks.find(a => a.id === id) || null;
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
  async deleteArtwork(id) {
    try {
      await window.authService.deleteDrawing(parseInt(id));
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
  async updateArtwork(id, updates) {
    // 目前后端不支持更新作品，需要先删除再创建
    console.warn('当前版本不支持更新作品，请保存新作品');
    return false;
  }

  /**
   * 检查存储空间
   * @returns {Object} 存储空间信息 { used, available, percentage, artworkCount }
   */
  async checkStorageSpace() {
    try {
      const artworks = await this.getAllArtworks();
      // 后端存储没有限制，返回模拟数据
      return {
        used: 0,
        available: 999999999,
        percentage: 0,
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
    // 后端存储没有限制
    return true;
  }

  /**
   * 清空所有数据
   * @returns {boolean} 成功返回true,失败返回false
   */
  async clearAll() {
    try {
      const artworks = await this.getAllArtworks();
      for (const artwork of artworks) {
        await this.deleteArtwork(artwork.id);
      }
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
  async getSetting(key, defaultValue = null) {
    try {
      const response = await window.authService.getSettings();
      const settings = response.data || {};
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
  async setSetting(key, value) {
    try {
      await window.authService.updateSettings({ [key]: value });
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
