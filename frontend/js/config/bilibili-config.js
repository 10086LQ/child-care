/**
 * B站视频配置
 * 用于加载医疗场景视频
 */

const BilibiliConfig = {
  // B站视频映射表
  videos: {
    '抽血': 'BV1pnfVBpEFJ',
    '打疫苗': 'BV15qfVBrEnu',
    '儿童B超': 'BV1p7fVBsEQv',
    '肺部听诊': 'BV1pEfVB9EzR',
    '腹部触诊': 'BV1nHfVBQECZ',
    '静脉输液': 'BV1HnfVBpEnV',
    '口服药物': '', // 待补充
    '伤口的消毒与包扎': 'BV15qfVBrEAS',
    '雾化吸入': 'BV1W7fVBsExE',
    '心电图检查': 'BV1HHfVBQEEM',
    '咽喉检查': 'BV1J4fVBEEE6',
    '振动排痰': '' // 待补充
  },

  // 视频封面映射表（本地封面图片）
  covers: {
    '抽血': 'cover/抽血.webp',
    '打疫苗': 'cover/打疫苗.webp',
    '儿童B超': 'cover/儿童B超检查.webp',
    '肺部听诊': 'cover/肺部听诊.webp',
    '腹部触诊': 'cover/腹部触诊.webp',
    '静脉输液': 'cover/静脉输液.webp',
    '口服药物': '', // 待补充
    '伤口的消毒与包扎': 'cover/伤口的消毒与包扎.webp',
    '雾化吸入': 'cover/雾化吸入.webp',
    '心电图检查': 'cover/心电图检查.webp',
    '咽喉检查': 'cover/咽喉检查.webp',
    '振动排痰': '' // 待补充
  },

  /**
   * 获取视频封面URL
   * @param {string} name - 视频名称
   * @returns {string} 封面URL
   */
  getCoverUrl(name) {
    return this.covers[name] || '';
  },

  /**
   * 获取B站嵌入播放器URL
   * @param {string} bvid - B站视频BV号
   * @returns {string} 嵌入播放器URL
   */
  getEmbedUrl(bvid) {
    if (!bvid) return '';
    // B站嵌入播放器URL格式
    return `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1&danmaku=0`;
  },

  /**
   * 获取视频页面URL
   * @param {string} bvid - B站视频BV号
   * @returns {string} 视频页面URL
   */
  getVideoUrl(bvid) {
    if (!bvid) return '';
    return `https://www.bilibili.com/video/${bvid}`;
  },

  /**
   * 根据视频名称获取嵌入URL
   * @param {string} name - 视频名称
   * @returns {string} 嵌入播放器URL
   */
  getEmbedUrlByName(name) {
    const bvid = this.videos[name];
    return this.getEmbedUrl(bvid);
  },

  /**
   * 检查视频是否已配置
   * @param {string} name - 视频名称
   * @returns {boolean}
   */
  hasVideo(name) {
    return !!this.videos[name];
  },

  /**
   * 获取所有已配置的视频列表
   * @returns {Array<{name: string, bvid: string, embedUrl: string, coverUrl: string}>}
   */
  getAllVideos() {
    return Object.entries(this.videos)
      .filter(([name, bvid]) => bvid) // 过滤掉未配置的视频
      .map(([name, bvid]) => ({
        name,
        bvid,
        embedUrl: this.getEmbedUrl(bvid),
        videoUrl: this.getVideoUrl(bvid),
        coverUrl: this.getCoverUrl(name)
      }));
  }
};

// 导出配置
window.BilibiliConfig = BilibiliConfig;
export default BilibiliConfig;
