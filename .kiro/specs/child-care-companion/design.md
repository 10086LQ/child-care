# 设计文档 - 童心陪诊

## 概述

童心陪诊是一个纯前端的儿童情绪治疗网页应用,采用渐进式实现策略。第一阶段实现核心情绪治疗功能,第二阶段提供临床支持和家庭延伸功能的界面布局。

### 技术栈

- **前端框架**: 原生HTML5 + CSS3 + JavaScript (ES6+)
- **数据存储**: localStorage API
- **媒体处理**: Canvas API (绘画), MediaRecorder API (录音), HTML5 Video
- **构建工具**: 无需构建工具,直接运行
- **兼容性目标**: 现代浏览器 (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### 设计原则

1. **儿童友好**: 所有交互简单直观,视觉元素童趣温馨
2. **隐私优先**: 所有数据仅存储在本地,不上传到服务器
3. **渐进增强**: 核心功能优先,高级功能可选
4. **响应式设计**: 适配桌面、平板和手机设备
5. **性能优化**: 懒加载资源,流畅的动画和交互

## 架构

### 整体架构

```
童心陪诊应用
├── 页面层 (Pages)
│   ├── 首页 (Home)
│   ├── 画册导读 (Gallery)
│   ├── 数字绘画板 (DrawingBoard)
│   ├── 作品集 (Artworks)
│   ├── 临床支持 (Clinical) - 仅布局
│   └── 家庭延伸 (Family) - 仅布局
│
├── 组件层 (Components)
│   ├── 导航栏 (Navigation)
│   ├── 图片查看器 (ImageViewer)
│   ├── 视频播放器 (VideoPlayer)
│   ├── 画布组件 (Canvas)
│   ├── 工具栏 (Toolbar)
│   ├── 录音器 (AudioRecorder)
│   └── 作品卡片 (ArtworkCard)
│
├── 服务层 (Services)
│   ├── 存储服务 (StorageService)
│   ├── 绘画服务 (DrawingService)
│   ├── 音频服务 (AudioService)
│   └── 资源加载服务 (ResourceLoader)
│
└── 工具层 (Utils)
    ├── 数据编码 (Base64Encoder)
    ├── 日期格式化 (DateFormatter)
    └── 事件总线 (EventBus)
```

### 文件结构

```
child-care-companion/
├── index.html                 # 应用入口
├── css/
│   ├── main.css              # 全局样式
│   ├── theme.css             # 主题和色彩
│   ├── components.css        # 组件样式
│   └── responsive.css        # 响应式样式
├── js/
│   ├── app.js                # 应用初始化
│   ├── router.js             # 页面路由
│   ├── services/
│   │   ├── storage.js        # 存储服务
│   │   ├── drawing.js        # 绘画服务
│   │   ├── audio.js          # 音频服务
│   │   └── resource.js       # 资源加载
│   ├── components/
│   │   ├── navigation.js     # 导航组件
│   │   ├── image-viewer.js   # 图片查看器
│   │   ├── video-player.js   # 视频播放器
│   │   ├── canvas.js         # 画布组件
│   │   ├── toolbar.js        # 工具栏
│   │   ├── audio-recorder.js # 录音器
│   │   └── artwork-card.js   # 作品卡片
│   ├── pages/
│   │   ├── home.js           # 首页
│   │   ├── gallery.js        # 画册导读
│   │   ├── drawing-board.js  # 绘画板
│   │   ├── artworks.js       # 作品集
│   │   ├── clinical.js       # 临床支持
│   │   └── family.js         # 家庭延伸
│   └── utils/
│       ├── base64.js         # Base64编码
│       ├── date.js           # 日期工具
│       └── event-bus.js      # 事件总线
├── assets/
│   ├── icons/                # 图标资源
│   ├── stickers/             # 贴纸资源
│   ├── stamps/               # 印章资源
│   └── templates/            # 绘画模板
├── 画册图片/                  # 画册图片 (01.jpg - 21.jpg)
└── 童心画语视频/              # 医疗场景视频
```

## 组件和接口

### 1. 存储服务 (StorageService)

负责所有数据的本地存储和检索。

```javascript
class StorageService {
  // 保存作品
  saveArtwork(artwork) {
    // artwork: { id, imageData, audioData, timestamp, title }
    // 返回: boolean (成功/失败)
  }
  
  // 获取所有作品
  getAllArtworks() {
    // 返回: Array<Artwork>
  }
  
  // 获取单个作品
  getArtwork(id) {
    // 返回: Artwork | null
  }
  
  // 删除作品
  deleteArtwork(id) {
    // 返回: boolean
  }
  
  // 更新作品
  updateArtwork(id, updates) {
    // 返回: boolean
  }
  
  // 检查存储空间
  checkStorageSpace() {
    // 返回: { used, available, percentage }
  }
  
  // 清空所有数据
  clearAll() {
    // 返回: boolean
  }
}
```

### 2. 绘画服务 (DrawingService)

管理画布绘制逻辑和工具状态。

```javascript
class DrawingService {
  constructor(canvas) {
    // canvas: HTMLCanvasElement
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.currentTool = 'brush';
    this.currentColor = '#000000';
    this.currentSize = 5;
    this.history = [];
    this.historyStep = -1;
  }
  
  // 设置工具
  setTool(tool) {
    // tool: 'brush' | 'eraser' | 'sticker' | 'stamp'
  }
  
  // 设置颜色
  setColor(color) {
    // color: hex color string
  }
  
  // 设置画笔大小
  setSize(size) {
    // size: number (1-20)
  }
  
  // 开始绘制
  startDrawing(x, y) {
    // x, y: 坐标
  }
  
  // 绘制中
  draw(x, y) {
    // x, y: 坐标
  }
  
  // 结束绘制
  stopDrawing() {
    // 保存到历史记录
  }
  
  // 添加贴纸
  addSticker(stickerId, x, y) {
    // stickerId: 贴纸ID
    // x, y: 放置坐标
  }
  
  // 添加印章
  addStamp(stampId, x, y) {
    // stampId: 印章ID
    // x, y: 放置坐标
  }
  
  // 撤销
  undo() {
    // 返回: boolean (是否成功)
  }
  
  // 重做
  redo() {
    // 返回: boolean (是否成功)
  }
  
  // 清空画布
  clear() {
    // 清空所有内容
  }
  
  // 加载模板
  loadTemplate(templateId) {
    // templateId: 模板ID
  }
  
  // 导出为图片
  exportAsImage() {
    // 返回: base64 encoded image data
  }
  
  // 加载图片数据
  loadImageData(imageData) {
    // imageData: base64 encoded image
  }
}
```

### 3. 音频服务 (AudioService)

处理语音录制和播放。

```javascript
class AudioService {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isRecording = false;
  }
  
  // 请求麦克风权限
  async requestPermission() {
    // 返回: boolean (权限是否授予)
  }
  
  // 开始录音
  async startRecording() {
    // 返回: boolean (是否成功开始)
  }
  
  // 停止录音
  stopRecording() {
    // 返回: Promise<Blob> (音频数据)
  }
  
  // 播放音频
  playAudio(audioData) {
    // audioData: base64 encoded audio
  }
  
  // 停止播放
  stopAudio() {
    // 停止当前播放
  }
  
  // 转换为Base64
  blobToBase64(blob) {
    // 返回: Promise<string>
  }
  
  // 从Base64转换
  base64ToBlob(base64) {
    // 返回: Blob
  }
}
```

### 4. 资源加载服务 (ResourceLoader)

管理图片和视频资源的加载。

```javascript
class ResourceLoader {
  constructor() {
    this.cache = new Map();
  }
  
  // 加载画册图片列表
  loadGalleryImages() {
    // 返回: Promise<Array<{id, path, thumbnail}>>
  }
  
  // 加载视频列表
  loadVideos() {
    // 返回: Promise<Array<{id, name, path, thumbnail}>>
  }
  
  // 预加载图片
  preloadImage(path) {
    // 返回: Promise<Image>
  }
  
  // 懒加载图片
  lazyLoadImages(container) {
    // container: 容器元素
    // 使用Intersection Observer实现懒加载
  }
  
  // 加载贴纸资源
  loadStickers() {
    // 返回: Promise<Array<{id, path}>>
  }
  
  // 加载印章资源
  loadStamps() {
    // 返回: Promise<Array<{id, path}>>
  }
  
  // 加载模板资源
  loadTemplates() {
    // 返回: Promise<Array<{id, path, thumbnail}>>
  }
}
```

### 5. 路由器 (Router)

管理单页应用的页面切换。

```javascript
class Router {
  constructor() {
    this.routes = new Map();
    this.currentPage = null;
  }
  
  // 注册路由
  register(path, pageComponent) {
    // path: 路由路径
    // pageComponent: 页面组件类
  }
  
  // 导航到页面
  navigate(path, params = {}) {
    // path: 目标路径
    // params: 路由参数
  }
  
  // 返回上一页
  back() {
    // 使用history API
  }
  
  // 获取当前路由
  getCurrentRoute() {
    // 返回: { path, params }
  }
}
```

### 6. 画布组件 (Canvas Component)

绘画板的核心UI组件。

```javascript
class CanvasComponent {
  constructor(container, drawingService) {
    this.container = container;
    this.drawingService = drawingService;
    this.canvas = null;
  }
  
  // 初始化画布
  init() {
    // 创建canvas元素并设置事件监听
  }
  
  // 处理鼠标/触摸事件
  handlePointerDown(e) { }
  handlePointerMove(e) { }
  handlePointerUp(e) { }
  
  // 调整画布大小
  resize() {
    // 响应窗口大小变化
  }
  
  // 渲染
  render() {
    // 渲染画布内容
  }
  
  // 销毁
  destroy() {
    // 清理事件监听器
  }
}
```

### 7. 工具栏组件 (Toolbar Component)

绘画工具选择界面。

```javascript
class ToolbarComponent {
  constructor(container, drawingService) {
    this.container = container;
    this.drawingService = drawingService;
  }
  
  // 初始化工具栏
  init() {
    // 创建工具按钮和选项
  }
  
  // 渲染工具栏
  render() {
    // HTML结构:
    // - 画笔工具 (颜色选择器 + 大小滑块)
    // - 橡皮擦工具 (大小滑块)
    // - 贴纸工具 (贴纸选择面板)
    // - 印章工具 (印章选择面板)
    // - 撤销/重做按钮
    // - 清空按钮
    // - 保存按钮
    // - 导出按钮
  }
  
  // 处理工具选择
  handleToolSelect(tool) { }
  
  // 处理颜色选择
  handleColorSelect(color) { }
  
  // 处理大小调整
  handleSizeChange(size) { }
}
```

### 8. 图片查看器组件 (ImageViewer Component)

画册图片的全屏查看器。

```javascript
class ImageViewerComponent {
  constructor() {
    this.currentIndex = 0;
    this.images = [];
  }
  
  // 打开查看器
  open(images, startIndex) {
    // images: 图片数组
    // startIndex: 起始索引
  }
  
  // 关闭查看器
  close() { }
  
  // 上一张
  prev() { }
  
  // 下一张
  next() { }
  
  // 渲染
  render() {
    // 全屏模态框 + 图片 + 导航按钮
  }
}
```

### 9. 视频播放器组件 (VideoPlayer Component)

医疗场景视频播放器。

```javascript
class VideoPlayerComponent {
  constructor(container) {
    this.container = container;
    this.videoElement = null;
  }
  
  // 加载视频
  loadVideo(videoPath) {
    // videoPath: 视频文件路径
  }
  
  // 播放
  play() { }
  
  // 暂停
  pause() { }
  
  // 设置音量
  setVolume(volume) {
    // volume: 0-1
  }
  
  // 全屏
  toggleFullscreen() { }
  
  // 渲染控制条
  renderControls() {
    // 播放/暂停按钮
    // 进度条
    // 音量控制
    // 全屏按钮
  }
}
```

### 10. 录音器组件 (AudioRecorder Component)

语音故事录制界面。

```javascript
class AudioRecorderComponent {
  constructor(container, audioService) {
    this.container = container;
    this.audioService = audioService;
    this.isRecording = false;
    this.recordedAudio = null;
  }
  
  // 初始化
  init() {
    // 创建录音界面
  }
  
  // 开始录音
  async startRecording() {
    // 请求权限并开始录音
  }
  
  // 停止录音
  async stopRecording() {
    // 停止录音并保存数据
  }
  
  // 播放预览
  playPreview() {
    // 播放录制的音频
  }
  
  // 重新录制
  reset() {
    // 清除当前录音
  }
  
  // 获取音频数据
  getAudioData() {
    // 返回: base64 encoded audio
  }
  
  // 渲染
  render() {
    // 录音按钮
    // 录音状态指示器
    // 播放预览按钮
    // 重新录制按钮
  }
}
```

## 数据模型

### Artwork (作品)

```javascript
{
  id: string,              // 唯一标识符 (UUID)
  title: string,           // 作品标题 (可选,默认为"我的作品")
  imageData: string,       // Base64编码的PNG图片数据
  audioData: string | null,// Base64编码的音频数据 (可选)
  timestamp: number,       // 创建时间戳
  lastModified: number,    // 最后修改时间戳
  templateId: string | null// 使用的模板ID (可选)
}
```

### GalleryImage (画册图片)

```javascript
{
  id: string,              // 图片ID (如 "01", "02", ...)
  path: string,            // 图片路径
  thumbnail: string,       // 缩略图路径 (可与path相同)
  loaded: boolean          // 是否已加载
}
```

### Video (视频)

```javascript
{
  id: string,              // 视频ID
  name: string,            // 视频名称 (如"打疫苗")
  path: string,            // 视频文件路径
  thumbnail: string | null,// 视频缩略图 (可选)
  duration: number | null  // 视频时长 (秒,可选)
}
```

### Sticker (贴纸)

```javascript
{
  id: string,              // 贴纸ID
  path: string,            // 贴纸图片路径
  category: string         // 分类 (如"动物","表情","装饰")
}
```

### Stamp (印章)

```javascript
{
  id: string,              // 印章ID
  path: string,            // 印章图片路径
  shape: string            // 形状 (如"圆形","星形","心形")
}
```

### Template (模板)

```javascript
{
  id: string,              // 模板ID
  name: string,            // 模板名称
  path: string,            // 模板图片路径
  thumbnail: string,       // 缩略图路径
  category: string         // 分类 (如"风景","人物","动物")
}
```

### StorageInfo (存储信息)

```javascript
{
  used: number,            // 已使用空间 (字节)
  available: number,       // 可用空间 (字节)
  percentage: number,      // 使用百分比 (0-100)
  artworkCount: number     // 作品数量
}
```

## 正确性属性

*属性是一个特征或行为,应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的形式化陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*


### 属性反思

在分析了所有验收标准后,我识别出以下可以合并或优化的属性:

1. **图片和视频点击行为** (1.2, 1.6): 都是关于点击媒体资源后的响应,可以合并为一个通用的媒体交互属性
2. **贴纸和印章放置** (2.7, 2.9): 都是关于在画布上放置装饰元素,可以合并为装饰元素放置属性
3. **作品的各种操作** (3.2, 3.4, 3.5): 都是关于作品的CRUD操作,可以整合测试
4. **存储编码格式** (10.2, 10.3): 都是关于Base64编码,可以合并为统一的编码属性
5. **错误提示和用户反馈** (12.1, 12.2, 12.3): 都是关于用户反馈机制,可以整合为反馈系统属性

### 正确性属性列表

#### 属性 1: 媒体资源交互一致性
*对于任意* 媒体资源(画册图片或视频),当用户点击该资源时,系统应该打开对应的查看器或播放器,并提供完整的控制功能。
**验证需求: 1.2, 1.4, 1.6**

#### 属性 2: 资源加载反馈
*对于任意* 需要加载的资源(图片、视频、音频),当资源正在加载时,系统应该显示加载状态指示器,加载完成或失败后应该更新状态。
**验证需求: 1.8, 11.2**

#### 属性 3: 绘画工具状态一致性
*对于任意* 颜色和画笔粗细的组合,当用户选择该组合并在画布上绘制时,绘制的线条应该反映所选的颜色和粗细。
**验证需求: 2.4**

#### 属性 4: 橡皮擦功能正确性
*对于任意* 已绘制的画布内容,当用户使用橡皮擦工具擦除某个区域时,该区域的内容应该被移除,画布应该恢复到该区域的初始状态。
**验证需求: 2.5**

#### 属性 5: 装饰元素放置
*对于任意* 贴纸或印章,当用户选择该元素并点击画布上的某个位置时,该元素应该出现在点击的位置上。
**验证需求: 2.7, 2.9**

#### 属性 6: 撤销操作幂等性
*对于任意* 绘画操作序列,执行操作后立即撤销应该恢复到操作前的状态,且连续撤销应该按照操作的逆序恢复状态。
**验证需求: 2.11**

#### 属性 7: 清空画布完整性
*对于任意* 画布状态,当用户确认清空操作后,画布应该完全清空,不包含任何绘制内容、贴纸或印章。
**验证需求: 2.10**

#### 属性 8: 作品保存和检索往返一致性
*对于任意* 作品,保存到localStorage后再检索出来,应该得到相同的作品数据(图片数据、音频数据、时间戳等)。
**验证需求: 2.12, 3.6, 10.1**

#### 属性 9: 作品导出格式正确性
*对于任意* 画布内容,导出的数据应该是有效的PNG格式Base64编码字符串,且可以被正确解码和显示。
**验证需求: 2.13**

#### 属性 10: 作品集显示完整性
*对于任意* 数量的已保存作品,作品集页面显示的作品数量应该等于localStorage中存储的作品数量。
**验证需求: 3.1**

#### 属性 11: 作品操作一致性
*对于任意* 作品,点击该作品应该能够查看详情、编辑或删除,且每个操作都应该正确更新作品状态和localStorage。
**验证需求: 3.2, 3.4, 3.5**

#### 属性 12: 作品时间戳准确性
*对于任意* 作品,其显示的创建时间应该与保存时记录的时间戳一致,且格式应该是人类可读的。
**验证需求: 3.3**

#### 属性 13: 语音录制和保存往返一致性
*对于任意* 录制的语音故事,保存到作品后再读取,应该能够正常播放且内容一致。
**验证需求: 4.3, 4.5, 4.6**

#### 属性 14: 语音重新录制替换性
*对于任意* 已有语音故事的作品,重新录制语音后,旧的语音数据应该被完全替换为新的语音数据。
**验证需求: 4.7**

#### 属性 15: 响应式布局断点正确性
*对于任意* 视口宽度,系统应该应用对应断点的CSS样式,且所有交互元素的尺寸应该满足最小触摸目标要求(44x44像素)。
**验证需求: 5.4**

#### 属性 16: 圆角设计一致性
*对于任意* 可交互的UI元素(按钮、卡片、输入框等),应该应用圆角样式(border-radius > 0)以保持设计一致性。
**验证需求: 6.2**

#### 属性 17: 导航功能完整性
*对于任意* 导航菜单项,点击该菜单项应该导航到对应页面,且该菜单项应该被高亮显示为当前活动状态。
**验证需求: 7.2, 7.3**

#### 属性 18: Base64编码一致性
*对于任意* 需要存储的二进制数据(图片、音频),存储前应该编码为Base64格式,读取后应该能够正确解码为原始数据。
**验证需求: 10.2, 10.3**

#### 属性 19: 存储空间检查
*对于任意* 存储操作,在执行前应该检查localStorage可用空间,如果空间不足应该阻止操作并提示用户。
**验证需求: 10.4, 10.5**

#### 属性 20: 隐私保护 - 无外部通信
*对于任意* 用户操作,系统不应该向任何外部服务器发送HTTP请求(除了加载本地静态资源)。
**验证需求: 10.6**

#### 属性 21: 懒加载正确性
*对于任意* 画册图片,只有当该图片进入视口可见区域时才应该开始加载,未进入视口的图片不应该被加载。
**验证需求: 11.3**

#### 属性 22: 视频按需加载
*对于任意* 视频文件,只有当用户点击播放时才应该开始加载视频数据,页面加载时不应该预加载视频。
**验证需求: 11.4**

#### 属性 23: 用户反馈完整性
*对于任意* 用户操作(保存、删除、加载失败等),系统应该提供明确的反馈(成功提示、错误提示或确认对话框),且反馈信息应该使用儿童友好的语言,不包含技术术语。
**验证需求: 12.1, 12.2, 12.3, 12.6**

## 错误处理

### 错误类型和处理策略

#### 1. 资源加载错误

**场景**: 画册图片、视频或其他静态资源加载失败

**处理策略**:
- 显示占位图和友好的错误提示
- 提供"重试"按钮
- 记录错误到控制台(开发模式)
- 不阻塞其他资源的加载

**实现**:
```javascript
async function loadResource(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('加载失败');
    return response;
  } catch (error) {
    showErrorMessage('哎呀,这个内容加载失败了,要不要再试一次?', () => {
      loadResource(url);
    });
    console.error('Resource load error:', error);
    return null;
  }
}
```

#### 2. 存储空间不足

**场景**: localStorage空间不足,无法保存作品

**处理策略**:
- 在保存前检查可用空间
- 如果空间不足,显示友好提示
- 建议用户删除旧作品
- 提供查看存储使用情况的功能

**实现**:
```javascript
function checkStorageSpace() {
  try {
    const testKey = '__storage_test__';
    const testData = 'x'.repeat(1024 * 1024); // 1MB
    localStorage.setItem(testKey, testData);
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showErrorMessage(
        '存储空间不够了!要不要删除一些旧作品来腾出空间?',
        () => navigateToArtworks()
      );
      return false;
    }
    throw e;
  }
}
```

#### 3. 麦克风权限错误

**场景**: 用户拒绝麦克风权限或设备不支持录音

**处理策略**:
- 检测权限状态
- 如果被拒绝,显示友好说明
- 提供手动授权的指引
- 如果设备不支持,隐藏录音功能

**实现**:
```javascript
async function requestMicrophonePermission() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return { success: true, stream };
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      showErrorMessage(
        '需要你允许使用麦克风才能录制语音故事哦!可以在浏览器设置中允许。'
      );
    } else if (error.name === 'NotFoundError') {
      showErrorMessage('找不到麦克风设备,可能需要连接一个麦克风。');
    } else {
      showErrorMessage('无法使用麦克风,请检查设备设置。');
    }
    return { success: false, error };
  }
}
```

#### 4. 数据解析错误

**场景**: localStorage中的数据损坏或格式不正确

**处理策略**:
- 使用try-catch包裹所有JSON解析
- 如果解析失败,清除损坏的数据
- 显示友好的错误提示
- 不影响其他正常数据的使用

**实现**:
```javascript
function loadArtworks() {
  try {
    const data = localStorage.getItem('artworks');
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Data parse error:', error);
    showErrorMessage('作品数据好像出了点问题,已经帮你清理了。');
    localStorage.removeItem('artworks');
    return [];
  }
}
```

#### 5. 浏览器兼容性错误

**场景**: 浏览器不支持必需的API(Canvas, localStorage, MediaRecorder等)

**处理策略**:
- 在应用启动时检测必需功能
- 如果不支持,显示升级浏览器的提示
- 提供降级方案(如果可能)

**实现**:
```javascript
function checkBrowserCompatibility() {
  const required = {
    canvas: !!document.createElement('canvas').getContext,
    localStorage: typeof Storage !== 'undefined',
    mediaRecorder: typeof MediaRecorder !== 'undefined'
  };
  
  const unsupported = Object.keys(required).filter(key => !required[key]);
  
  if (unsupported.length > 0) {
    showErrorMessage(
      '你的浏览器版本有点旧了,建议升级到最新版本以获得最佳体验!',
      () => window.location.href = 'https://browsehappy.com/'
    );
    return false;
  }
  
  return true;
}
```

#### 6. 网络离线错误

**场景**: 用户离线时尝试加载外部资源

**处理策略**:
- 检测在线状态
- 离线时显示友好提示
- 监听在线状态变化,自动重试
- 优先使用缓存的资源

**实现**:
```javascript
window.addEventListener('online', () => {
  showSuccessMessage('网络已连接!');
  retryFailedLoads();
});

window.addEventListener('offline', () => {
  showErrorMessage('网络断开了,但你仍然可以使用绘画功能!');
});
```

### 错误提示UI设计

所有错误提示应该:
- 使用儿童友好的语言和表情符号
- 避免技术术语
- 提供明确的解决方案
- 使用温暖的色彩(不是红色警告色)
- 包含可爱的插图或动画

## 测试策略

### 测试方法

本项目采用双重测试策略,结合单元测试和基于属性的测试,以确保全面的代码覆盖和正确性验证。

#### 单元测试

单元测试用于验证特定的示例、边缘情况和错误条件。

**测试框架**: Jest (或浏览器环境下的Mocha + Chai)

**测试范围**:
- 特定的UI交互示例(如点击按钮、输入文本)
- 边缘情况(如空数据、最大值、最小值)
- 错误处理路径(如权限拒绝、存储失败)
- 组件的生命周期(初始化、渲染、销毁)

**示例**:
```javascript
describe('StorageService', () => {
  test('应该保存作品到localStorage', () => {
    const artwork = {
      id: '123',
      imageData: 'data:image/png;base64,...',
      timestamp: Date.now()
    };
    
    const result = storageService.saveArtwork(artwork);
    expect(result).toBe(true);
    
    const saved = storageService.getArtwork('123');
    expect(saved).toEqual(artwork);
  });
  
  test('应该处理localStorage空间不足的情况', () => {
    // 模拟空间不足
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });
    
    const result = storageService.saveArtwork(largeArtwork);
    expect(result).toBe(false);
    expect(mockShowError).toHaveBeenCalled();
  });
});
```

#### 基于属性的测试

基于属性的测试用于验证跨所有输入的通用属性和不变量。

**测试框架**: fast-check (JavaScript的属性测试库)

**配置**:
- 每个属性测试至少运行100次迭代
- 使用随机生成的测试数据
- 每个测试必须引用设计文档中的属性

**标签格式**:
```javascript
// Feature: child-care-companion, Property 8: 作品保存和检索往返一致性
```

**测试范围**:
- 数据往返一致性(保存-加载-验证)
- 操作幂等性(重复操作结果相同)
- 状态转换正确性(操作前后状态符合预期)
- 不变量维护(如作品数量、数据完整性)

**示例**:
```javascript
// Feature: child-care-companion, Property 8: 作品保存和检索往返一致性
describe('Property: 作品保存和检索往返一致性', () => {
  test('保存后检索应该得到相同的作品数据', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.uuid(),
          title: fc.string(),
          imageData: fc.base64String(),
          audioData: fc.option(fc.base64String()),
          timestamp: fc.integer({ min: 0 }),
          lastModified: fc.integer({ min: 0 })
        }),
        (artwork) => {
          // 保存作品
          storageService.saveArtwork(artwork);
          
          // 检索作品
          const retrieved = storageService.getArtwork(artwork.id);
          
          // 验证数据一致性
          expect(retrieved).toEqual(artwork);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: child-care-companion, Property 6: 撤销操作幂等性
describe('Property: 撤销操作幂等性', () => {
  test('撤销应该按逆序恢复操作', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({
          type: fc.constantFrom('draw', 'sticker', 'stamp'),
          x: fc.integer({ min: 0, max: 800 }),
          y: fc.integer({ min: 0, max: 600 }),
          color: fc.hexaString({ minLength: 6, maxLength: 6 })
        }), { minLength: 1, maxLength: 10 }),
        (operations) => {
          const canvas = new DrawingService(canvasElement);
          
          // 执行所有操作
          operations.forEach(op => {
            if (op.type === 'draw') {
              canvas.setColor('#' + op.color);
              canvas.startDrawing(op.x, op.y);
              canvas.stopDrawing();
            }
            // ... 其他操作类型
          });
          
          const stateAfterOps = canvas.exportAsImage();
          
          // 撤销所有操作
          for (let i = 0; i < operations.length; i++) {
            canvas.undo();
          }
          
          const stateAfterUndo = canvas.exportAsImage();
          
          // 验证画布恢复到初始状态
          expect(stateAfterUndo).toEqual(initialCanvasState);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: child-care-companion, Property 21: 懒加载正确性
describe('Property: 懒加载正确性', () => {
  test('只有可见图片应该被加载', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({
          id: fc.string(),
          path: fc.webUrl(),
          visible: fc.boolean()
        }), { minLength: 5, maxLength: 30 }),
        (images) => {
          const loader = new ResourceLoader();
          const container = createMockContainer(images);
          
          loader.lazyLoadImages(container);
          
          // 等待一帧
          return new Promise(resolve => {
            requestAnimationFrame(() => {
              images.forEach(img => {
                const element = container.querySelector(`[data-id="${img.id}"]`);
                const isLoaded = element.complete && element.naturalHeight > 0;
                
                if (img.visible) {
                  expect(isLoaded).toBe(true);
                } else {
                  expect(isLoaded).toBe(false);
                }
              });
              resolve();
            });
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### 测试覆盖目标

- **代码覆盖率**: 至少80%的语句覆盖率
- **功能覆盖率**: 100%的核心功能(第一阶段)必须有测试
- **属性覆盖率**: 所有23个正确性属性必须有对应的属性测试
- **边缘情况**: 所有识别的边缘情况必须有单元测试

### 测试环境

- **浏览器测试**: 使用Puppeteer或Playwright进行真实浏览器测试
- **模拟环境**: 使用jsdom模拟浏览器环境进行快速单元测试
- **持续集成**: 所有测试在每次提交时自动运行

### 测试数据生成

使用fast-check的生成器创建测试数据:

```javascript
// 作品生成器
const artworkArbitrary = fc.record({
  id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 50 }),
  imageData: fc.base64String({ minLength: 100, maxLength: 10000 }),
  audioData: fc.option(fc.base64String({ minLength: 100, maxLength: 50000 })),
  timestamp: fc.date().map(d => d.getTime()),
  lastModified: fc.date().map(d => d.getTime()),
  templateId: fc.option(fc.uuid())
});

// 绘画操作生成器
const drawingOperationArbitrary = fc.oneof(
  fc.record({
    type: fc.constant('brush'),
    x: fc.integer({ min: 0, max: 800 }),
    y: fc.integer({ min: 0, max: 600 }),
    color: fc.hexaString({ minLength: 6, maxLength: 6 }),
    size: fc.integer({ min: 1, max: 20 })
  }),
  fc.record({
    type: fc.constant('sticker'),
    stickerId: fc.uuid(),
    x: fc.integer({ min: 0, max: 800 }),
    y: fc.integer({ min: 0, max: 600 })
  }),
  fc.record({
    type: fc.constant('stamp'),
    stampId: fc.uuid(),
    x: fc.integer({ min: 0, max: 800 }),
    y: fc.integer({ min: 0, max: 600 })
  })
);
```

### 性能测试

除了功能测试,还需要进行性能测试:

- **绘画流畅度**: 测量绘画时的帧率,确保≥30fps
- **加载时间**: 测量首页加载时间,确保≤3秒
- **存储性能**: 测量保存和加载作品的时间
- **内存使用**: 监控长时间使用后的内存占用

### 可访问性测试

虽然主要面向儿童,但仍需考虑基本的可访问性:

- **键盘导航**: 所有功能可通过键盘访问
- **屏幕阅读器**: 重要元素有适当的ARIA标签
- **色彩对比度**: 文字和背景有足够的对比度
- **触摸目标**: 所有可点击元素≥44x44像素

## 实现注意事项

### 1. Canvas性能优化

- 使用离屏Canvas进行复杂绘制
- 实现绘制节流,避免过度渲染
- 使用requestAnimationFrame同步绘制
- 考虑使用Web Workers处理图片编码

### 2. 存储策略

- 实现存储配额管理
- 定期清理过期或损坏的数据
- 考虑实现数据压缩(如使用pako.js)
- 提供导出/导入功能作为备份方案

### 3. 移动端优化

- 使用touch事件而非mouse事件
- 实现防抖和节流避免过度触发
- 优化触摸绘画的响应速度
- 考虑设备方向变化的处理

### 4. 资源管理

- 实现资源预加载策略
- 使用Service Worker缓存静态资源
- 实现图片懒加载和渐进式加载
- 优化视频文件大小和格式

### 5. 代码组织

- 使用ES6模块化组织代码
- 实现事件总线解耦组件
- 使用依赖注入提高可测试性
- 遵循单一职责原则

### 6. 安全考虑

- 验证所有用户输入
- 防止XSS攻击(虽然是纯前端)
- 限制存储数据的大小
- 实现CSP(Content Security Policy)

### 7. 用户体验

- 实现操作的即时反馈
- 提供撤销/重做功能
- 自动保存草稿
- 优雅的加载和过渡动画
