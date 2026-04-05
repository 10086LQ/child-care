/**
 * 数据管理服务 - 负责数据的存储、清理和管理
 * 使用后端 API 实现数据持久化和多用户隔离
 */
class DataManager {
  constructor() {
    // 数据保留时间配置(天数)
    this.retentionDays = {
      emotions: 30,
      assessments: 90,
      artworks: 365,
      mood: 30
    };
  }

  /**
   * 保存情绪记录
   */
  async saveEmotionRecord(record) {
    try {
      const response = await window.authService.createEmotion({
        emotion: record.emotion,
        score: record.score || 0,
        note: record.note || '',
        date: record.date || new Date().toISOString().split('T')[0]
      });
      return response.data;
    } catch (error) {
      console.error('保存情绪记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取情绪记录
   */
  async getEmotionRecords() {
    try {
      const response = await window.authService.getEmotions();
      return response.data || [];
    } catch (error) {
      console.error('读取情绪记录失败:', error);
      return [];
    }
  }

  /**
   * 删除情绪记录
   */
  async deleteEmotionRecord(id) {
    try {
      await window.authService.deleteEmotion(id);
      return true;
    } catch (error) {
      console.error('删除情绪记录失败:', error);
      return false;
    }
  }

  /**
   * 保存评估结果
   */
  async saveAssessment(assessment) {
    try {
      const response = await window.authService.createAssessment({
        assessment_type: assessment.type,
        score: assessment.score,
        level: assessment.level || '',
        details: assessment.details || ''
      });
      return response.data;
    } catch (error) {
      console.error('保存评估记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取评估记录
   */
  async getAssessments(type = null) {
    try {
      const response = await window.authService.getAssessments(type);
      return response.data || [];
    } catch (error) {
      console.error('读取评估记录失败:', error);
      return [];
    }
  }

  /**
   * 获取最近N天的情绪记录
   */
  async getRecentEmotions(days = 7) {
    const records = await this.getEmotionRecords();
    const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);

    return records.filter(r => {
      const recordTime = new Date(r.created_at || r.date).getTime();
      return recordTime >= cutoffTime;
    });
  }

  /**
   * 获取指定日期的情绪记录
   */
  async getEmotionsByDate(dateStr) {
    const records = await this.getEmotionRecords();
    return records.filter(r => r.date === dateStr);
  }

  /**
   * 获取数据统计
   */
  async getStatistics() {
    const emotions = await this.getEmotionRecords();
    const assessments = await this.getAssessments();

    // 统计情绪分布
    const emotionCounts = {};
    emotions.forEach(e => {
      emotionCounts[e.emotion] = (emotionCounts[e.emotion] || 0) + 1;
    });

    // 统计最近7天的记录数
    const recent7Days = await this.getRecentEmotions(7);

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
