/**
 * 阿里云 OSS 配置
 * 用于存储和加载视频文件
 */

const OSSConfig = {
  // ========================================
  // 基础配置 - 请填写你的 OSS 信息
  // ========================================
  
  // Bucket 名称(在阿里云 OSS 控制台创建)
  bucketName: 'tongxin-peizhen-videos',
  
  // 区域 Endpoint (根据你选择的区域填写)
  // 华东1(杭州): oss-cn-hangzhou.aliyuncs.com
  // 华北2(北京): oss-cn-beijing.aliyuncs.com
  // 华南1(深圳): oss-cn-shenzhen.aliyuncs.com
  region: 'oss-cn-hangzhou.aliyuncs.com',
  
  // 视频文件路径前缀
  videoPath: 'videos',
  
  // 是否启用 CDN 加速(可选)
  useCDN: false,
  cdnDomain: '', // 如果启用 CDN,填写 CDN 域名
  
  // ========================================
  // 自动生成配置 - 无需修改
  // ========================================
  
  // 获取完整的视频 URL
  getVideoUrl(filename) {
    // 如果启用了 CDN
    if (this.useCDN && this.cdnDomain) {
      return `https://${this.cdnDomain}/${this.videoPath}/${filename}`;
    }
    
    // 使用 OSS 直连
    return `https://${this.bucketName}.${this.region}/${this.videoPath}/${filename}`;
  },
  
  // 获取所有视频的 URL 映射
  getVideoUrls() {
    const videos = [
      '抽血.mp4',
      '打疫苗.mp4',
      '儿童B超.mp4',
      '肺部听诊.MP4',
      '腹部触诊.mp4',
      '静脉输液.mp4',
      '口服药物.mp4',
      '伤口的消毒与包扎.mp4',
      '雾化吸入.MP4',
      '心电图检查.mp4',
      '咽喉检查.mp4',
      '振动排痰.mp4'
    ];
    
    const urlMap = {};
    videos.forEach(video => {
      urlMap[video] = this.getVideoUrl(video);
    });
    
    return urlMap;
  },
  
  // 检查 OSS 配置是否完整
  isConfigured() {
    return this.bucketName && this.region && this.videoPath;
  }
};

// 导出配置
window.OSSConfig = OSSConfig;
export default OSSConfig;
