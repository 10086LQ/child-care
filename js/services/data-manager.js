/**
 * 数据管理服务 - 负责本地数据的存储、清理和管理
 * 使用 localStorage 实现数据持久化
 */
class DataManager {
  constructor() {
    // 数据保留时间配置(天数)
    this.retentionDays = {
      emotions: 30,      // 情绪记录保留30天
      assessments: 90,   // 评估记录保留90天
      artworks: 365,     // 作品保留1年
      mood: 30          // 心情记录保留30天
    };
  }

  /**
   * 保存情绪记录
   */
  saveEmotionRecord(record) {
    const records = this.getEmotionRecords();
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      timestamp: Date.now()
    };
    
    records.unshift(newRecord);
    localStorage.setItem('emotion_records', JSON.stringify(records));
    
    // 自动清理过期数据
    this.cleanOldData('emotions');
    
    return newRecord;
  }

  /**
   * 获取情绪记录
   */
  getEmotionRecords() {
    try {
      const data = localStorage.getItem('emotion_records');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('读取情绪记录失败:', error);
      return [];
    }
  }

  /**
   * 删除情绪记录
   */
  deleteEmotionRecord(id) {
    const records = this.getEmotionRecords();
    const filtered = records.filter(r => r.id !== id);
    localStorage.setItem('emotion_records', JSON.stringify(filtered));
    return true;
  }

  /**
   * 保存评估结果
   */
  saveAssessment(assessment) {
    const assessments = this.getAssessments();
    const newAssessment = {
      id: Date.now().toString(),
      ...assessment,
      timestamp: Date.now()
    };
    
    assessments.unshift(newAssessment);
    localStorage.setItem('assessments', JSON.stringify(assessments));
    
    // 自动清理过期数据
    this.cleanOldData('assessments');
    
    return newAssessment;
  }

  /**
   * 获取评估记录
   */
  getAssessments() {
    try {
      const data = localStorage.getItem('assessments');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('读取评估记录失败:', error);
      return [];
    }
  }

  /**
   * 获取最近N天的情绪记录
   */
  getRecentEmotions(days = 7) {
    const records = this.getEmotionRecords();
    const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
    
    return records.filter(r => r.timestamp >= cutoffTime);
  }

  /**
   * 获取指定日期的情绪记录
   */
  getEmotionsByDate(dateStr) {
    const records = this.getEmotionRecords();
    return records.filter(r => r.date === dateStr);
  }

  /**
   * 清理过期数据
   */
  cleanOldData(type) {
    const retentionDays = this.retentionDays[type];
    if (!retentionDays) return;

    const cutoffTime = Date.now() - (retentionDays * 24 * 60 * 60 * 1000);
    
    switch (type) {
      case 'emotions':
        const emotions = this.getEmotionRecords();
        const validEmotions = emotions.filter(r => r.timestamp >= cutoffTime);
        if (validEmotions.length !== emotions.length) {
          localStorage.setItem('emotion_records', JSON.stringify(validEmotions));
          console.log(`已清理 ${emotions.length - validEmotions.length} 条过期情绪记录`);
        }
        break;
        
      case 'assessments':
        const assessments = this.getAssessments();
        const validAssessments = assessments.filter(r => r.timestamp >= cutoffTime);
        if (validAssessments.length !== assessments.length) {
          localStorage.setItem('assessments', JSON.stringify(validAssessments));
          console.log(`已清理 ${assessments.length - validAssessments.length} 条过期评估记录`);
        }
        break;
    }
  }

  /**
   * 清理所有过期数据
   */
  cleanAllOldData() {
    this.cleanOldData('emotions');
    this.cleanOldData('assessments');
  }

  /**
   * 获取存储空间使用情况
   */
  getStorageInfo() {
    let totalSize = 0;
    const details = {};

    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        const size = (localStorage[key].length + key.length) * 2; // UTF-16编码,每字符2字节
        totalSize += size;
        details[key] = {
          size: size,
          sizeKB: (size / 1024).toFixed(2),
          sizeMB: (size / 1024 / 1024).toFixed(2)
        };
      }
    }

    return {
      totalSize: totalSize,
      totalKB: (totalSize / 1024).toFixed(2),
      totalMB: (totalSize / 1024 / 1024).toFixed(2),
      details: details,
      emotionRecords: this.getEmotionRecords().length,
      assessments: this.getAssessments().length
    };
  }

  /**
   * 导出所有数据(用于备份)
   */
  exportAllData() {
    const data = {
      exportDate: new Date().toISOString(),
      emotions: this.getEmotionRecords(),
      assessments: this.getAssessments(),
      mood: localStorage.getItem('today_mood'),
      settings: localStorage.getItem('child_care_settings')
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * 导入数据(用于恢复)
   */
  importData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      
      if (data.emotions) {
        localStorage.setItem('emotion_records', JSON.stringify(data.emotions));
      }
      
      if (data.assessments) {
        localStorage.setItem('assessments', JSON.stringify(data.assessments));
      }
      
      if (data.mood) {
        localStorage.setItem('today_mood', data.mood);
      }
      
      if (data.settings) {
        localStorage.setItem('child_care_settings', data.settings);
      }
      
      return true;
    } catch (error) {
      console.error('导入数据失败:', error);
      return false;
    }
  }

  /**
   * 清空所有临床数据
   */
  clearClinicalData() {
    if (confirm('确定要清空所有临床数据吗?此操作不可恢复!')) {
      localStorage.removeItem('emotion_records');
      localStorage.removeItem('assessments');
      localStorage.removeItem('today_mood');
      console.log('临床数据已清空');
      return true;
    }
    return false;
  }

  /**
   * 获取数据统计
   */
  getStatistics() {
    const emotions = this.getEmotionRecords();
    const assessments = this.getAssessments();
    
    // 统计情绪分布
    const emotionCounts = {};
    emotions.forEach(e => {
      emotionCounts[e.emotion] = (emotionCounts[e.emotion] || 0) + 1;
    });

    // 统计最近7天的记录数
    const recent7Days = this.getRecentEmotions(7);

    return {
      totalEmotions: emotions.length,
      totalAssessments: assessments.length,
      recentEmotions: recent7Days.length,
      emotionDistribution: emotionCounts,
      oldestRecord: emotions.length > 0 ? emotions[emotions.length - 1].date : null,
      newestRecord: emotions.length > 0 ? emotions[0].date : null
    };
  }
}

// 导出单例实例
const dataManager = new DataManager();
window.dataManager = dataManager;
export { dataManager, DataManager };
