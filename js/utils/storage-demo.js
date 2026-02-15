/**
 * localStorage 数据持久化演示
 * 这个文件展示了如何使用 localStorage 保存数据
 */

// ============================================
// localStorage 基础知识
// ============================================

/*
1. localStorage 是什么?
   - 浏览器提供的本地存储API
   - 数据永久保存,不会过期
   - 容量约 5-10MB
   - 只能存储字符串

2. 数据保存多久?
   - 永久保存!除非:
     * 用户手动清除浏览器数据
     * 代码主动删除
     * 浏览器存储空间不足
   
3. 关闭浏览器后数据还在吗?
   - 在!数据会一直保存
   - 即使重启电脑也不会丢失

4. 不同设备能共享数据吗?
   - 不能!数据只保存在当前设备的浏览器中
   - 每个设备、每个浏览器都是独立的
*/

// ============================================
// 基础操作示例
// ============================================

// 保存数据
function saveData() {
  // 保存字符串
  localStorage.setItem('username', '小明');
  
  // 保存对象(需要转换为JSON字符串)
  const user = {
    name: '小明',
    age: 8,
    mood: '开心'
  };
  localStorage.setItem('user', JSON.stringify(user));
  
  // 保存数组
  const emotions = ['开心', '兴奋', '平静'];
  localStorage.setItem('emotions', JSON.stringify(emotions));
}

// 读取数据
function loadData() {
  // 读取字符串
  const username = localStorage.getItem('username');
  console.log('用户名:', username);
  
  // 读取对象
  const userStr = localStorage.getItem('user');
  const user = JSON.parse(userStr);
  console.log('用户信息:', user);
  
  // 读取数组
  const emotionsStr = localStorage.getItem('emotions');
  const emotions = JSON.parse(emotionsStr);
  console.log('情绪列表:', emotions);
}

// 删除数据
function deleteData() {
  // 删除单个数据
  localStorage.removeItem('username');
  
  // 清空所有数据
  // localStorage.clear();
}

// ============================================
// 实际应用示例:保存一周的情绪记录
// ============================================

class EmotionTracker {
  constructor() {
    this.storageKey = 'emotion_records';
  }

  // 添加情绪记录
  addEmotion(emotion, note) {
    // 获取现有记录
    const records = this.getAllRecords();
    
    // 创建新记录
    const newRecord = {
      id: Date.now().toString(),
      emotion: emotion,
      note: note,
      date: new Date().toLocaleDateString('zh-CN'),
      time: new Date().toLocaleTimeString('zh-CN'),
      timestamp: Date.now()
    };
    
    // 添加到数组开头
    records.unshift(newRecord);
    
    // 保存到 localStorage
    localStorage.setItem(this.storageKey, JSON.stringify(records));
    
    console.log('✅ 情绪记录已保存!');
    return newRecord;
  }

  // 获取所有记录
  getAllRecords() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  // 获取最近7天的记录
  getRecentWeek() {
    const records = this.getAllRecords();
    const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    
    return records.filter(record => record.timestamp >= oneWeekAgo);
  }

  // 获取今天的记录
  getToday() {
    const records = this.getAllRecords();
    const today = new Date().toLocaleDateString('zh-CN');
    
    return records.filter(record => record.date === today);
  }

  // 删除记录
  deleteRecord(id) {
    const records = this.getAllRecords();
    const filtered = records.filter(r => r.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
    console.log('✅ 记录已删除!');
  }

  // 清理超过30天的旧记录
  cleanOldRecords() {
    const records = this.getAllRecords();
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    
    const validRecords = records.filter(r => r.timestamp >= thirtyDaysAgo);
    
    if (validRecords.length !== records.length) {
      localStorage.setItem(this.storageKey, JSON.stringify(validRecords));
      console.log(`✅ 已清理 ${records.length - validRecords.length} 条过期记录`);
    }
  }

  // 导出数据(用于备份)
  exportData() {
    const records = this.getAllRecords();
    const dataStr = JSON.stringify(records, null, 2);
    
    // 创建下载链接
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `情绪记录_${new Date().toLocaleDateString()}.json`;
    a.click();
    
    console.log('✅ 数据已导出!');
  }

  // 导入数据(用于恢复)
  importData(jsonString) {
    try {
      const records = JSON.parse(jsonString);
      localStorage.setItem(this.storageKey, JSON.stringify(records));
      console.log('✅ 数据已导入!');
      return true;
    } catch (error) {
      console.error('❌ 导入失败:', error);
      return false;
    }
  }
}

// ============================================
// 使用示例
// ============================================

// 创建追踪器实例
const tracker = new EmotionTracker();

// 添加记录
tracker.addEmotion('开心', '今天画了一幅漂亮的画');
tracker.addEmotion('兴奋', '看了有趣的视频');

// 获取记录
console.log('所有记录:', tracker.getAllRecords());
console.log('最近一周:', tracker.getRecentWeek());
console.log('今天的记录:', tracker.getToday());

// 清理旧记录
tracker.cleanOldRecords();

// 导出数据
// tracker.exportData();

// ============================================
// 数据持久化验证
// ============================================

/*
验证步骤:
1. 打开浏览器控制台(F12)
2. 运行: localStorage.setItem('test', '这是测试数据')
3. 关闭浏览器
4. 重新打开浏览器和控制台
5. 运行: localStorage.getItem('test')
6. 你会看到数据还在!

这证明了 localStorage 的数据是永久保存的!
*/

// ============================================
// 注意事项
// ============================================

/*
1. 存储限制:
   - 大约 5-10MB (不同浏览器略有差异)
   - 只能存储字符串
   - 对象需要用 JSON.stringify() 转换

2. 安全性:
   - 不要存储敏感信息(密码、身份证等)
   - 数据可以被用户查看和修改
   - 同域名下的所有页面都能访问

3. 性能:
   - 同步操作,可能阻塞主线程
   - 大量数据读写时要注意性能
   - 建议定期清理过期数据

4. 兼容性:
   - 所有现代浏览器都支持
   - IE8+ 也支持
   - 移动端浏览器完全支持
*/

export { EmotionTracker };
