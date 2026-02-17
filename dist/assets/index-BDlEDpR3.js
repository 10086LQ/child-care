import"./vendor-BAT98WjU.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function t(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(i){if(i.ep)return;i.ep=!0;const a=t(i);fetch(i.href,a)}})();const C={bucketName:"tongxin-peizhen-videos",region:"oss-cn-hangzhou.aliyuncs.com",videoPath:"videos",useCDN:!1,cdnDomain:"",getVideoUrl(u){return this.useCDN&&this.cdnDomain?`https://${this.cdnDomain}/${this.videoPath}/${u}`:`https://${this.bucketName}.${this.region}/${this.videoPath}/${u}`},getVideoUrls(){const u=["抽血.mp4","打疫苗.mp4","儿童B超.mp4","肺部听诊.MP4","腹部触诊.mp4","静脉输液.mp4","口服药物.mp4","伤口的消毒与包扎.mp4","雾化吸入.MP4","心电图检查.mp4","咽喉检查.mp4","振动排痰.mp4"],e={};return u.forEach(t=>{e[t]=this.getVideoUrl(t)}),e},isConfigured(){return this.bucketName&&this.region&&this.videoPath}};window.OSSConfig=C;const D={format(u,e="YYYY-MM-DD HH:mm:ss"){const t=new Date(u);if(isNaN(t.getTime()))return console.error("无效的时间戳:",u),"";const s=t.getFullYear(),i=String(t.getMonth()+1).padStart(2,"0"),a=String(t.getDate()).padStart(2,"0"),o=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),n=String(t.getSeconds()).padStart(2,"0");return e.replace("YYYY",s).replace("MM",i).replace("DD",a).replace("HH",o).replace("mm",r).replace("ss",n)},formatRelative(u){const t=Date.now()-u;if(t<0)return"刚刚";const s=Math.floor(t/1e3),i=Math.floor(s/60),a=Math.floor(i/60),o=Math.floor(a/24),r=Math.floor(o/30),n=Math.floor(o/365);return s<60?"刚刚":i<60?`${i}分钟前`:a<24?`${a}小时前`:o<30?`${o}天前`:r<12?`${r}个月前`:`${n}年前`},formatFriendly(u){const e=new Date(u),t=new Date,s=e.toDateString()===t.toDateString(),i=new Date(t);i.setDate(i.getDate()-1);const a=e.toDateString()===i.toDateString();return s?`今天 ${this.format(u,"HH:mm")}`:a?`昨天 ${this.format(u,"HH:mm")}`:this.format(u,"MM月DD日 HH:mm")},now(){return Date.now()}};window.DateFormatter=D;class T{constructor(){this.requiredFeatures={canvas:{name:"Canvas绘画",check:()=>{const e=document.createElement("canvas");return!!(e.getContext&&e.getContext("2d"))},description:"用于绘画功能"},localStorage:{name:"本地存储",check:()=>{try{const e="__storage_test__";return localStorage.setItem(e,e),localStorage.removeItem(e),!0}catch{return!1}},description:"用于保存作品"},mediaRecorder:{name:"录音功能",check:()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&typeof MediaRecorder<"u"),description:"用于录制语音故事"},intersectionObserver:{name:"图片懒加载",check:()=>typeof IntersectionObserver<"u",description:"用于优化图片加载",optional:!0},fetch:{name:"网络请求",check:()=>typeof fetch<"u",description:"用于加载资源"}}}checkAll(){const e={supported:[],unsupported:[],optional:[],allSupported:!0,hasOptionalIssues:!1};for(const[t,s]of Object.entries(this.requiredFeatures))s.check()?e.supported.push({key:t,...s}):s.optional?(e.optional.push({key:t,...s}),e.hasOptionalIssues=!0):(e.unsupported.push({key:t,...s}),e.allSupported=!1);return e}showResults(e){return e.allSupported?(e.hasOptionalIssues&&this.showOptionalWarning(e.optional),!0):(this.showCompatibilityError(e.unsupported),!1)}showCompatibilityError(e){e.map(i=>`• ${i.name} - ${i.description}`).join(`
`);const t=`
            <div class="compatibility-error">
                <div class="error-icon">😢</div>
                <h2>浏览器版本有点旧了</h2>
                <p>你的浏览器不支持以下功能:</p>
                <div class="feature-list">
                    ${e.map(i=>`
                        <div class="feature-item">
                            <span class="feature-icon">❌</span>
                            <div class="feature-info">
                                <strong>${i.name}</strong>
                                <span>${i.description}</span>
                            </div>
                        </div>
                    `).join("")}
                </div>
                <p class="upgrade-hint">建议升级到最新版本的浏览器,以获得最佳体验!</p>
                <div class="browser-recommendations">
                    <h3>推荐浏览器:</h3>
                    <div class="browser-list">
                        <a href="https://www.google.com/chrome/" target="_blank" class="browser-link">
                            <span class="browser-icon">🌐</span>
                            <span>Chrome 90+</span>
                        </a>
                        <a href="https://www.mozilla.org/firefox/" target="_blank" class="browser-link">
                            <span class="browser-icon">🦊</span>
                            <span>Firefox 88+</span>
                        </a>
                        <a href="https://www.microsoft.com/edge" target="_blank" class="browser-link">
                            <span class="browser-icon">🌊</span>
                            <span>Edge 90+</span>
                        </a>
                        <a href="https://www.apple.com/safari/" target="_blank" class="browser-link">
                            <span class="browser-icon">🧭</span>
                            <span>Safari 14+</span>
                        </a>
                    </div>
                </div>
            </div>
        `,s=document.createElement("div");s.className="compatibility-error-container",s.innerHTML=t,document.body.innerHTML="",document.body.appendChild(s)}showOptionalWarning(e){if(typeof Notification>"u"){console.warn("部分可选功能不支持:",e);return}const t=e.map(s=>s.name).join("、");Notification.showWarning(`你的浏览器不支持${t},但不影响核心功能使用 😊`,5e3)}getBrowserInfo(){const e=navigator.userAgent;let t="未知浏览器",s="未知版本";if(e.indexOf("Chrome")>-1&&e.indexOf("Edg")===-1){t="Chrome";const i=e.match(/Chrome\/(\d+)/);i&&(s=i[1])}else if(e.indexOf("Edg")>-1){t="Edge";const i=e.match(/Edg\/(\d+)/);i&&(s=i[1])}else if(e.indexOf("Firefox")>-1){t="Firefox";const i=e.match(/Firefox\/(\d+)/);i&&(s=i[1])}else if(e.indexOf("Safari")>-1&&e.indexOf("Chrome")===-1){t="Safari";const i=e.match(/Version\/(\d+)/);i&&(s=i[1])}return{name:t,version:s,userAgent:e}}isMobile(){return/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)}isTouchDevice(){return"ontouchstart"in window||navigator.maxTouchPoints>0}logCompatibilityInfo(){const e=this.getBrowserInfo(),t=this.checkAll();console.group("🔍 浏览器兼容性信息"),console.log("浏览器:",`${e.name} ${e.version}`),console.log("移动设备:",this.isMobile()?"是":"否"),console.log("触摸设备:",this.isTouchDevice()?"是":"否"),console.log("支持的功能:",t.supported.map(s=>s.name).join(", ")),t.unsupported.length>0&&console.warn("不支持的必需功能:",t.unsupported.map(s=>s.name).join(", ")),t.optional.length>0&&console.info("不支持的可选功能:",t.optional.map(s=>s.name).join(", ")),console.groupEnd()}}const A=new T;window.CompatibilityCheck=A;class L{constructor(){this.storageKey="privacy_accepted",this.hasAccepted=this.checkAcceptance()}checkAcceptance(){try{return localStorage.getItem(this.storageKey)==="true"}catch(e){return console.error("无法检查隐私接受状态:",e),!1}}markAsAccepted(){try{localStorage.setItem(this.storageKey,"true"),this.hasAccepted=!0}catch(e){console.error("无法保存隐私接受状态:",e)}}reset(){try{localStorage.removeItem(this.storageKey),this.hasAccepted=!1}catch(e){console.error("无法重置隐私接受状态:",e)}}showPrivacyNotice(){return new Promise(e=>{if(this.hasAccepted){e();return}const t=document.createElement("div");t.className="privacy-modal",t.innerHTML=`
                <div class="privacy-overlay"></div>
                <div class="privacy-content">
                    <div class="privacy-header">
                        <div class="privacy-icon">🔒</div>
                        <h2 class="privacy-title">欢迎来到童心陪诊!</h2>
                    </div>
                    
                    <div class="privacy-body">
                        <div class="privacy-section">
                            <div class="section-icon">✨</div>
                            <div class="section-content">
                                <h3>这是一个安全的小天地</h3>
                                <p>在这里,你可以自由地画画、录制语音故事,表达你的想法和感受。</p>
                            </div>
                        </div>
                        
                        <div class="privacy-section">
                            <div class="section-icon">💾</div>
                            <div class="section-content">
                                <h3>你的作品只保存在你的设备上</h3>
                                <p>所有的画作和语音故事都只存储在你现在使用的设备里,不会上传到网络上。</p>
                            </div>
                        </div>
                        
                        <div class="privacy-section">
                            <div class="section-icon">🔐</div>
                            <div class="section-content">
                                <h3>你的隐私很重要</h3>
                                <p>我们不会收集你的任何个人信息,也不会把你的作品分享给别人。</p>
                            </div>
                        </div>
                        
                        <div class="privacy-section highlight">
                            <div class="section-icon">⚠️</div>
                            <div class="section-content">
                                <h3>温馨提示</h3>
                                <p>如果清除浏览器数据或更换设备,你的作品可能会丢失。建议定期导出保存重要作品哦!</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="privacy-footer">
                        <button class="btn-accept">我知道了,开始使用 🎨</button>
                    </div>
                </div>
            `,document.body.appendChild(t),setTimeout(()=>{t.classList.add("show")},10),t.querySelector(".btn-accept").addEventListener("click",()=>{this.markAsAccepted(),t.classList.remove("show"),setTimeout(()=>{t.parentNode&&document.body.removeChild(t),e()},300)}),t.querySelector(".privacy-overlay").addEventListener("click",a=>{a.stopPropagation()})})}async checkAndShow(){this.hasAccepted||await this.showPrivacyNotice()}getPrivacyPolicyText(){return`
童心陪诊隐私说明

1. 数据存储
   - 所有作品和语音故事仅存储在您的设备本地浏览器中
   - 我们不会将任何数据上传到服务器
   - 数据使用浏览器的localStorage技术存储

2. 数据安全
   - 您的作品和个人创作完全私密
   - 我们不收集任何个人身份信息
   - 我们不使用任何追踪或分析工具

3. 数据备份
   - 建议定期使用导出功能备份重要作品
   - 清除浏览器数据会导致作品丢失
   - 更换设备需要重新创作或导入备份

4. 使用权限
   - 麦克风权限:仅用于录制语音故事
   - 存储权限:仅用于保存作品到本地
   - 我们不会访问其他设备功能

5. 联系方式
   - 如有任何疑问,请联系您的医护人员
        `.trim()}}const $=new L;window.Privacy=$;let I=class{static throttle(e,t=16){let s=0;return function(...i){const a=Date.now();if(a-s>=t)return s=a,e.apply(this,i)}}static debounce(e,t=300){let s;return function(...i){clearTimeout(s),s=setTimeout(()=>{e.apply(this,i)},t)}}static async compressImage(e,t=.8,s=1200,i=900){return new Promise((a,o)=>{const r=new Image;r.onload=()=>{let n=r.width,c=r.height;if(n>s||c>i){const f=Math.min(s/n,i/c);n=Math.floor(n*f),c=Math.floor(c*f)}const d=document.createElement("canvas");d.width=n,d.height=c,d.getContext("2d").drawImage(r,0,0,n,c);const p=d.toDataURL("image/jpeg",t);a(p)},r.onerror=()=>{o(new Error("图片加载失败"))},r.src=e})}static compressString(e){if(!e)return e;try{return this.lzwCompress(e)}catch(t){return console.error("字符串压缩失败:",t),e}}static decompressString(e){if(!e)return e;try{return this.lzwDecompress(e)}catch(t){return console.error("字符串解压失败:",t),e}}static lzwCompress(e){const t={},s=(e+"").split(""),i=[];let a,o=s[0],r=256;for(let n=1;n<s.length;n++)a=s[n],t[o+a]!=null?o+=a:(i.push(o.length>1?t[o]:o.charCodeAt(0)),t[o+a]=r,r++,o=a);return i.push(o.length>1?t[o]:o.charCodeAt(0)),i.map(n=>String.fromCharCode(n)).join("")}static lzwDecompress(e){const t={},s=e.split("").map(c=>c.charCodeAt(0));let i=String.fromCharCode(s[0]),a=i;const o=[i];let r=256,n;for(let c=1;c<s.length;c++){const d=s[c];d<256?n=String.fromCharCode(d):n=t[d]?t[d]:a+i,o.push(n),i=n.charAt(0),t[r]=a+i,r++,a=n}return o.join("")}static measurePerformance(e,t="Function"){return async function(...s){const i=performance.now(),a=await e.apply(this,s),o=performance.now();return console.log(`${t} 执行时间: ${(o-i).toFixed(2)}ms`),a}}static async batchProcess(e,t,s=10){const i=[];for(let a=0;a<e.length;a+=s){const o=e.slice(a,a+s),r=await Promise.all(o.map(n=>t(n)));i.push(...r),a+s<e.length&&await new Promise(n=>setTimeout(n,0))}return i}static createOffscreenCanvas(e,t){if(typeof OffscreenCanvas<"u"){const a=new OffscreenCanvas(e,t),o=a.getContext("2d");return{canvas:a,ctx:o}}const s=document.createElement("canvas");s.width=e,s.height=t;const i=s.getContext("2d");return{canvas:s,ctx:i}}static optimizeCanvasContext(e){e.imageSmoothingEnabled=!1,e.globalCompositeOperation="source-over"}static calculateDataSize(e){const t=typeof e=="string"?e:JSON.stringify(e);return new Blob([t]).size}static formatBytes(e){if(e===0)return"0 Bytes";const t=1024,s=["Bytes","KB","MB","GB"],i=Math.floor(Math.log(e)/Math.log(t));return Math.round(e/Math.pow(t,i)*100)/100+" "+s[i]}};window.PerformanceUtils=I;class q{constructor(){this.ARTWORKS_KEY="child_care_artworks",this.SETTINGS_KEY="child_care_settings",this.compressionEnabled=!0}async saveArtwork(e){try{if(!e.id||!e.imageData)return console.error("作品缺少必需字段: id 或 imageData"),!1;const t=this.getAllArtworks();let s=e.imageData;if(this.compressionEnabled&&typeof PerformanceUtils<"u")try{s=await PerformanceUtils.compressImage(e.imageData,.85,1200,900),console.log("图片已压缩")}catch(o){console.warn("图片压缩失败,使用原始数据:",o)}const i=t.findIndex(o=>o.id===e.id),a={title:"我的作品",audioData:null,templateId:null,...e,imageData:s,timestamp:e.timestamp||Date.now(),lastModified:e.lastModified||Date.now()};return i>=0?t[i]={...t[i],...a,lastModified:Date.now()}:t.push(a),localStorage.setItem(this.ARTWORKS_KEY,JSON.stringify(t)),!0}catch(t){return console.error("保存作品失败:",t),t.name==="QuotaExceededError"&&console.error("localStorage空间不足"),!1}}getAllArtworks(){try{const e=localStorage.getItem(this.ARTWORKS_KEY);if(!e)return[];const t=JSON.parse(e);return Array.isArray(t)?t:(console.error("作品数据格式错误,已重置"),localStorage.removeItem(this.ARTWORKS_KEY),[])}catch(e){return console.error("读取作品列表失败:",e),localStorage.removeItem(this.ARTWORKS_KEY),[]}}getArtwork(e){try{return this.getAllArtworks().find(i=>i.id===e)||null}catch(t){return console.error("获取作品失败:",t),null}}deleteArtwork(e){try{const t=this.getAllArtworks(),s=t.filter(i=>i.id!==e);return s.length===t.length?(console.warn("未找到要删除的作品:",e),!1):(localStorage.setItem(this.ARTWORKS_KEY,JSON.stringify(s)),!0)}catch(t){return console.error("删除作品失败:",t),!1}}updateArtwork(e,t){try{const s=this.getAllArtworks(),i=s.findIndex(a=>a.id===e);return i===-1?(console.warn("未找到要更新的作品:",e),!1):(s[i]={...s[i],...t,id:s[i].id,lastModified:Date.now()},localStorage.setItem(this.ARTWORKS_KEY,JSON.stringify(s)),!0)}catch(s){return console.error("更新作品失败:",s),!1}}checkStorageSpace(){try{let e=0;for(let o in localStorage)localStorage.hasOwnProperty(o)&&(e+=localStorage[o].length+o.length);const t=5*1024*1024,s=t-e,i=e/t*100,a=this.getAllArtworks();return{used:e,available:s>0?s:0,percentage:Math.min(i,100),artworkCount:a.length}}catch(e){return console.error("检查存储空间失败:",e),{used:0,available:0,percentage:0,artworkCount:0}}}hasEnoughSpace(e=1024*1024){try{return this.checkStorageSpace().available>=e}catch(t){return console.error("检查空间是否足够失败:",t),!1}}clearAll(){try{return localStorage.removeItem(this.ARTWORKS_KEY),localStorage.removeItem(this.SETTINGS_KEY),!0}catch(e){return console.error("清空数据失败:",e),!1}}getSetting(e,t=null){try{const s=JSON.parse(localStorage.getItem(this.SETTINGS_KEY)||"{}");return s[e]!==void 0?s[e]:t}catch(s){return console.error("获取设置失败:",s),t}}setSetting(e,t){try{const s=JSON.parse(localStorage.getItem(this.SETTINGS_KEY)||"{}");return s[e]=t,localStorage.setItem(this.SETTINGS_KEY,JSON.stringify(s)),!0}catch(s){return console.error("保存设置失败:",s),!1}}}const R=new q;window.storageService=R;let M=class{constructor(e){this.canvas=e,this.ctx=e?e.getContext("2d"):null,this.currentTool="brush",this.currentColor="#000000",this.currentSize=5,this.isDrawing=!1,this.lastX=0,this.lastY=0,this.history=[],this.historyStep=-1,this.maxHistorySize=50,this.offscreenCanvas=null,this.offscreenCtx=null,this.ctx&&(this.ctx.lineCap="round",this.ctx.lineJoin="round",this.initOffscreenCanvas(),this.saveState())}initOffscreenCanvas(){this.canvas&&(typeof OffscreenCanvas<"u"?this.offscreenCanvas=new OffscreenCanvas(this.canvas.width,this.canvas.height):(this.offscreenCanvas=document.createElement("canvas"),this.offscreenCanvas.width=this.canvas.width,this.offscreenCanvas.height=this.canvas.height),this.offscreenCtx=this.offscreenCanvas.getContext("2d"),this.offscreenCtx.lineCap="round",this.offscreenCtx.lineJoin="round")}setTool(e){["brush","eraser","sticker","stamp"].includes(e)?this.currentTool=e:console.warn("无效的工具类型:",e)}setColor(e){this.currentColor=e}setSize(e){this.currentSize=Math.max(1,Math.min(20,e))}startDrawing(e,t){this.ctx&&(this.isDrawing=!0,this.lastX=e,this.lastY=t,(this.currentTool==="brush"||this.currentTool==="eraser")&&(this.ctx.beginPath(),this.ctx.moveTo(e,t)))}draw(e,t){!this.ctx||!this.isDrawing||(this.currentTool==="brush"?(this.ctx.strokeStyle=this.currentColor,this.ctx.lineWidth=this.currentSize,this.ctx.globalCompositeOperation="source-over",this.ctx.lineTo(e,t),this.ctx.stroke(),this.lastX=e,this.lastY=t):this.currentTool==="eraser"&&(this.ctx.globalCompositeOperation="destination-out",this.ctx.lineWidth=this.currentSize,this.ctx.lineTo(e,t),this.ctx.stroke(),this.lastX=e,this.lastY=t))}stopDrawing(){!this.ctx||!this.isDrawing||(this.isDrawing=!1,(this.currentTool==="brush"||this.currentTool==="eraser")&&this.saveState())}saveState(){if(!this.canvas)return;this.history=this.history.slice(0,this.historyStep+1);const e=this.ctx.getImageData(0,0,this.canvas.width,this.canvas.height);this.history.push(e),this.history.length>this.maxHistorySize?this.history.shift():this.historyStep++}handleMouseDown(e){const t=this.canvas.getBoundingClientRect(),s=e.clientX-t.left,i=e.clientY-t.top;this.startDrawing(s,i)}handleMouseMove(e){const t=this.canvas.getBoundingClientRect(),s=e.clientX-t.left,i=e.clientY-t.top;this.draw(s,i)}handleMouseUp(){this.stopDrawing()}handleTouchStart(e){e.preventDefault();const t=this.canvas.getBoundingClientRect(),s=e.touches[0],i=s.clientX-t.left,a=s.clientY-t.top;this.startDrawing(i,a)}handleTouchMove(e){e.preventDefault();const t=this.canvas.getBoundingClientRect(),s=e.touches[0],i=s.clientX-t.left,a=s.clientY-t.top;this.draw(i,a)}handleTouchEnd(e){e.preventDefault(),this.stopDrawing()}async addSticker(e,t,s){if(!this.ctx)return!1;try{const i=this.getStickerById(e);if(!i)return console.error("找不到贴纸:",e),!1;const a=new Image;return new Promise(o=>{a.onload=()=>{this.ctx.drawImage(a,t-80/2,s-80/2,80,80),this.saveState(),console.log("贴纸添加成功:",e),o(!0)},a.onerror=r=>{console.error("贴纸图片加载失败:",i.path,r),o(!1)},a.src=i.path})}catch(i){return console.error("添加贴纸失败:",i),!1}}getStickerById(e){return{"sticker-1":{id:"sticker-1",path:"assets/stickers/star.png",category:"装饰"},"sticker-2":{id:"sticker-2",path:"assets/stickers/heart.png",category:"装饰"},"sticker-3":{id:"sticker-3",path:"assets/stickers/smile.png",category:"表情"},"sticker-4":{id:"sticker-4",path:"assets/stickers/happy.png",category:"表情"},"sticker-5":{id:"sticker-5",path:"assets/stickers/cat.png",category:"动物"},"sticker-6":{id:"sticker-6",path:"assets/stickers/dog.png",category:"动物"},"sticker-7":{id:"sticker-7",path:"assets/stickers/rabbit.png",category:"动物"},"sticker-8":{id:"sticker-8",path:"assets/stickers/flower.png",category:"装饰"},"sticker-9":{id:"sticker-9",path:"assets/stickers/sun.png",category:"装饰"},"sticker-10":{id:"sticker-10",path:"assets/stickers/cloud.png",category:"装饰"},"sticker-11":{id:"sticker-11",path:"assets/stickers/rainbow.png",category:"装饰"},"sticker-12":{id:"sticker-12",path:"assets/stickers/balloon.png",category:"装饰"}}[e]||null}async addStamp(e,t,s){if(!this.ctx)return!1;try{const i=this.getStampById(e);if(!i)return console.error("找不到印章:",e),!1;const a=new Image;return new Promise(o=>{a.onload=()=>{this.ctx.drawImage(a,t-70/2,s-70/2,70,70),this.saveState(),console.log("印章添加成功:",e),o(!0)},a.onerror=r=>{console.error("印章图片加载失败:",i.path,r),o(!1)},a.src=i.path})}catch(i){return console.error("添加印章失败:",i),!1}}getStampById(e){return{"stamp-1":{id:"stamp-1",path:"assets/stamps/circle.png",shape:"圆形"},"stamp-2":{id:"stamp-2",path:"assets/stamps/star.png",shape:"星形"},"stamp-3":{id:"stamp-3",path:"assets/stamps/heart.png",shape:"心形"},"stamp-4":{id:"stamp-4",path:"assets/stamps/square.png",shape:"方形"},"stamp-5":{id:"stamp-5",path:"assets/stamps/triangle.png",shape:"三角形"},"stamp-6":{id:"stamp-6",path:"assets/stamps/flower.png",shape:"花形"},"stamp-7":{id:"stamp-7",path:"assets/stamps/butterfly.png",shape:"蝴蝶形"}}[e]||null}undo(){if(!this.ctx||!this.canvas||this.historyStep<=0)return!1;this.historyStep--;const e=this.history[this.historyStep];return this.ctx.putImageData(e,0,0),!0}redo(){if(!this.ctx||!this.canvas||this.historyStep>=this.history.length-1)return!1;this.historyStep++;const e=this.history[this.historyStep];return this.ctx.putImageData(e,0,0),!0}canUndo(){return this.historyStep>0}canRedo(){return this.historyStep<this.history.length-1}clear(e=!1){return!this.ctx||!this.canvas?!1:(this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height),this.saveState(),!0)}async loadTemplate(e){if(!this.ctx||!this.canvas)return!1;try{const t=this.getTemplateById(e);if(!t)return console.error("找不到模板:",e),!1;const s=new Image;return new Promise(i=>{s.onload=()=>{this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height),this.ctx.fillStyle="#FFFFFF",this.ctx.fillRect(0,0,this.canvas.width,this.canvas.height);const a=Math.min(this.canvas.width*.8/s.width,this.canvas.height*.8/s.height),o=s.width*a,r=s.height*a,n=(this.canvas.width-o)/2,c=(this.canvas.height-r)/2;this.ctx.drawImage(s,n,c,o,r),this.saveState(),console.log("模板加载成功:",e),i(!0)},s.onerror=a=>{console.error("模板图片加载失败:",t.path,a),i(!1)},s.src=t.path})}catch(t){return console.error("加载模板失败:",t),!1}}getTemplateById(e){return{"coloring-bear":{id:"coloring-bear",name:"小熊",path:"assets/templates/coloring-bear.svg",category:"动物"},"coloring-balloon":{id:"coloring-balloon",name:"气球",path:"assets/templates/coloring-balloon.svg",category:"物品"},"coloring-cloud":{id:"coloring-cloud",name:"云朵",path:"assets/templates/coloring-cloud.svg",category:"自然"},"coloring-blocks":{id:"coloring-blocks",name:"积木",path:"assets/templates/coloring-blocks.svg",category:"物品"},"coloring-tree":{id:"coloring-tree",name:"圣诞树",path:"assets/templates/coloring-tree.svg",category:"节日"},"coloring-star":{id:"coloring-star",name:"星星",path:"assets/templates/coloring-star.svg",category:"形状"},"coloring-apple":{id:"coloring-apple",name:"苹果",path:"assets/templates/coloring-apple.svg",category:"水果"},"coloring-umbrella":{id:"coloring-umbrella",name:"雨伞",path:"assets/templates/coloring-umbrella.svg",category:"物品"},"coloring-bird":{id:"coloring-bird",name:"小鸟",path:"assets/templates/coloring-bird.svg",category:"动物"},"coloring-egg":{id:"coloring-egg",name:"彩蛋",path:"assets/templates/coloring-egg.svg",category:"节日"},"coloring-car":{id:"coloring-car",name:"汽车",path:"assets/templates/coloring-car.svg",category:"交通"}}[e]||null}exportAsImage(){if(!this.canvas)return null;try{const e=document.createElement("canvas");e.width=this.canvas.width,e.height=this.canvas.height;const t=e.getContext("2d");return t.fillStyle="#FFFFFF",t.fillRect(0,0,e.width,e.height),t.drawImage(this.canvas,0,0),e.toDataURL("image/png")}catch(e){return console.error("导出图片失败:",e),null}}async loadImageData(e){if(!this.ctx||!this.canvas)return!1;try{const t=new Image;return new Promise(s=>{t.onload=()=>{this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height),this.ctx.drawImage(t,0,0,this.canvas.width,this.canvas.height),this.history=[],this.historyStep=-1,this.saveState(),s(!0)},t.onerror=()=>{console.error("加载图片数据失败"),s(!1)},t.src=e})}catch(t){return console.error("加载图片数据失败:",t),!1}}getCanvasState(){return this.canvas?{width:this.canvas.width,height:this.canvas.height,imageData:this.exportAsImage(),tool:this.currentTool,color:this.currentColor,size:this.currentSize}:null}showUndoRedoMessage(e){const t=document.createElement("div");t.className="toast-message",t.textContent=e,t.style.cssText=`
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `,document.body.appendChild(t),setTimeout(()=>{t.style.opacity="1"},10),setTimeout(()=>{t.style.opacity="0",setTimeout(()=>{t.parentNode&&document.body.removeChild(t)},300)},1500)}reset(){!this.ctx||!this.canvas||(this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height),this.currentTool="brush",this.currentColor="#000000",this.currentSize=5,this.isDrawing=!1,this.history=[],this.historyStep=-1,this.saveState())}};window.DrawingService=M;class B{constructor(){this.mediaRecorder=null,this.audioChunks=[],this.isRecording=!1,this.stream=null,this.audioElement=null,this.currentAudioUrl=null}async requestPermission(){try{return!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia?(console.error("浏览器不支持音频录制"),EventBus.emit("audio:error",{type:"not_supported",message:"你的浏览器不支持录音功能,请升级到最新版本!"}),!1):(this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}}),console.log("麦克风权限已授予"),EventBus.emit("audio:permission-granted"),!0)}catch(e){console.error("麦克风权限请求失败:",e);let t="无法使用麦克风,请检查设备设置。",s="unknown";return e.name==="NotAllowedError"||e.name==="PermissionDeniedError"?(t="需要你允许使用麦克风才能录制语音故事哦!可以在浏览器设置中允许。",s="permission_denied"):e.name==="NotFoundError"||e.name==="DevicesNotFoundError"?(t="找不到麦克风设备,可能需要连接一个麦克风。",s="device_not_found"):(e.name==="NotReadableError"||e.name==="TrackStartError")&&(t="麦克风被其他应用占用了,请关闭其他使用麦克风的程序。",s="device_busy"),EventBus.emit("audio:error",{type:s,message:t,originalError:e}),!1}}async startRecording(){try{if(!this.stream&&!await this.requestPermission())return!1;this.audioChunks=[];const e={mimeType:"audio/webm"};return MediaRecorder.isTypeSupported(e.mimeType)||(MediaRecorder.isTypeSupported("audio/mp4")?e.mimeType="audio/mp4":MediaRecorder.isTypeSupported("audio/ogg")?e.mimeType="audio/ogg":delete e.mimeType),this.mediaRecorder=new MediaRecorder(this.stream,e),this.mediaRecorder.ondataavailable=t=>{t.data.size>0&&this.audioChunks.push(t.data)},this.mediaRecorder.onstop=()=>{console.log("录音已停止"),EventBus.emit("audio:recording-stopped")},this.mediaRecorder.onerror=t=>{console.error("录音错误:",t.error),EventBus.emit("audio:error",{type:"recording_error",message:"录音过程中出现了问题,请重试。",originalError:t.error})},this.mediaRecorder.start(),this.isRecording=!0,console.log("开始录音"),EventBus.emit("audio:recording-started"),!0}catch(e){return console.error("开始录音失败:",e),EventBus.emit("audio:error",{type:"start_recording_failed",message:"无法开始录音,请重试。",originalError:e}),!1}}stopRecording(){return new Promise((e,t)=>{if(!this.mediaRecorder||!this.isRecording){t(new Error("当前没有正在进行的录音"));return}this.mediaRecorder.onstop=()=>{const s=new Blob(this.audioChunks,{type:this.mediaRecorder.mimeType||"audio/webm"});console.log("录音完成,大小:",s.size,"bytes"),this.isRecording=!1,EventBus.emit("audio:recording-completed",{blob:s}),e(s)},this.mediaRecorder.stop(),this.stream&&(this.stream.getTracks().forEach(s=>s.stop()),this.stream=null)})}async playAudio(e){try{this.stopAudio();const t=this.base64ToBlob(e);this.currentAudioUrl=URL.createObjectURL(t),this.audioElement=new Audio(this.currentAudioUrl),this.audioElement.onended=()=>{console.log("音频播放完成"),EventBus.emit("audio:playback-ended")},this.audioElement.onerror=s=>{console.error("音频播放错误:",s),EventBus.emit("audio:error",{type:"playback_error",message:"音频播放失败,请重试。",originalError:s})},await this.audioElement.play(),console.log("开始播放音频"),EventBus.emit("audio:playback-started")}catch(t){console.error("播放音频失败:",t),EventBus.emit("audio:error",{type:"play_failed",message:"无法播放音频,请重试。",originalError:t})}}stopAudio(){this.audioElement&&(this.audioElement.pause(),this.audioElement.currentTime=0,this.audioElement=null),this.currentAudioUrl&&(URL.revokeObjectURL(this.currentAudioUrl),this.currentAudioUrl=null),console.log("音频播放已停止"),EventBus.emit("audio:playback-stopped")}blobToBase64(e){return new Promise((t,s)=>{const i=new FileReader;i.onloadend=()=>{t(i.result)},i.onerror=a=>{console.error("Blob转Base64失败:",a),s(a)},i.readAsDataURL(e)})}base64ToBlob(e){try{const t=e.split(","),s=t[0].match(/:(.*?);/),i=s?s[1]:"audio/webm",a=atob(t[1]),o=a.length,r=new Uint8Array(o);for(let n=0;n<o;n++)r[n]=a.charCodeAt(n);return new Blob([r],{type:i})}catch(t){throw console.error("Base64转Blob失败:",t),t}}isCurrentlyRecording(){return this.isRecording}isCurrentlyPlaying(){return this.audioElement&&!this.audioElement.paused}cleanup(){this.isRecording&&this.mediaRecorder&&this.mediaRecorder.stop(),this.stopAudio(),this.stream&&(this.stream.getTracks().forEach(e=>e.stop()),this.stream=null),this.audioChunks=[],this.mediaRecorder=null,this.isRecording=!1,console.log("音频服务资源已清理")}}const P=new B;window.audioService=P;class F{constructor(){this.cache=new Map,this.retryAttempts=3,this.retryDelay=1e3}async loadGalleryImages(){const e=[];for(let t=1;t<=21;t++){const s=String(t).padStart(2,"0"),i=`画册图片/${s}.jpg`;e.push({id:s,path:i,thumbnail:i,loaded:!1})}return e}async loadVideos(){return[{name:"抽血",filename:"抽血.mp4"},{name:"打疫苗",filename:"打疫苗.mp4"},{name:"儿童B超",filename:"儿童B超.mp4"},{name:"肺部听诊",filename:"肺部听诊.MP4"},{name:"腹部触诊",filename:"腹部触诊.mp4"},{name:"静脉输液",filename:"静脉输液.mp4"},{name:"口服药物",filename:"口服药物.mp4"},{name:"伤口的消毒与包扎",filename:"伤口的消毒与包扎.mp4"},{name:"雾化吸入",filename:"雾化吸入.MP4"},{name:"心电图检查",filename:"心电图检查.mp4"},{name:"咽喉检查",filename:"咽喉检查.mp4"},{name:"振动排痰",filename:"振动排痰.mp4"}].map((s,i)=>{let a;return typeof OSSConfig<"u"&&OSSConfig.isConfigured()?a=OSSConfig.getVideoUrl(s.filename):a=`童心画语视频/${s.filename}`,{id:`video-${i+1}`,name:s.name,path:a,thumbnail:null,duration:null}})}async preloadImage(e){return this.cache.has(e)?this.cache.get(e):this._loadImageWithRetry(e,this.retryAttempts)}async _loadImageWithRetry(e,t){try{const s=await this._loadImage(e);return this.cache.set(e,s),s}catch(s){if(t>1)return console.warn(`图片加载失败,正在重试... (剩余${t-1}次): ${e}`),await this._delay(this.retryDelay),this._loadImageWithRetry(e,t-1);throw console.error(`图片加载失败,已达到最大重试次数: ${e}`,s),new Error(`无法加载图片: ${e}`)}}_loadImage(e){return new Promise((t,s)=>{const i=new Image;i.onload=()=>t(i),i.onerror=()=>s(new Error(`图片加载失败: ${e}`)),i.src=e})}_delay(e){return new Promise(t=>setTimeout(t,e))}lazyLoadImages(e,t={}){const{rootMargin:s="50px",threshold:i=.01}=t;if(!("IntersectionObserver"in window)){console.warn("浏览器不支持Intersection Observer,将立即加载所有图片"),this._loadAllImagesImmediately(e);return}const a=new IntersectionObserver((r,n)=>{r.forEach(c=>{if(c.isIntersecting){const d=c.target,g=d.dataset.src;g&&!d.src&&(this._loadLazyImage(d,g),n.unobserve(d))}})},{rootMargin:s,threshold:i});e.querySelectorAll("img[data-src]").forEach(r=>{a.observe(r)}),this.observers||(this.observers=[]),this.observers.push(a)}async _loadLazyImage(e,t){try{e.classList.add("loading"),await this.preloadImage(t),e.src=t,e.removeAttribute("data-src"),e.classList.remove("loading"),e.classList.add("loaded")}catch(s){console.error("懒加载图片失败:",t,s),e.classList.remove("loading"),e.classList.add("error"),e.dispatchEvent(new CustomEvent("lazyload-error",{detail:{src:t,error:s}}))}}_loadAllImagesImmediately(e){e.querySelectorAll("img[data-src]").forEach(s=>{const i=s.dataset.src;i&&(s.src=i,s.removeAttribute("data-src"))})}cleanup(){this.observers&&(this.observers.forEach(e=>e.disconnect()),this.observers=[])}async loadStickers(){return[{id:"sticker-1",filename:"star.png",category:"装饰"},{id:"sticker-2",filename:"heart.png",category:"装饰"},{id:"sticker-3",filename:"smile.png",category:"表情"},{id:"sticker-4",filename:"happy.png",category:"表情"},{id:"sticker-5",filename:"cat.png",category:"动物"},{id:"sticker-6",filename:"dog.png",category:"动物"},{id:"sticker-7",filename:"rabbit.png",category:"动物"},{id:"sticker-8",filename:"flower.png",category:"装饰"},{id:"sticker-9",filename:"sun.png",category:"装饰"},{id:"sticker-10",filename:"cloud.png",category:"装饰"},{id:"sticker-11",filename:"rainbow.png",category:"装饰"},{id:"sticker-12",filename:"balloon.png",category:"装饰"}].map(t=>({id:t.id,path:`assets/stickers/${t.filename}`,category:t.category}))}async loadStamps(){return[{id:"stamp-1",filename:"circle.png",shape:"圆形"},{id:"stamp-2",filename:"star.png",shape:"星形"},{id:"stamp-3",filename:"heart.png",shape:"心形"},{id:"stamp-4",filename:"square.png",shape:"方形"},{id:"stamp-5",filename:"triangle.png",shape:"三角形"},{id:"stamp-6",filename:"flower.png",shape:"花形"},{id:"stamp-7",filename:"butterfly.png",shape:"蝴蝶形"}].map(t=>({id:t.id,path:`assets/stamps/${t.filename}`,shape:t.shape}))}async loadTemplates(){return[{id:"coloring-bear",name:"小熊",filename:"coloring-bear.svg",category:"动物"},{id:"coloring-balloon",name:"气球",filename:"coloring-balloon.svg",category:"物品"},{id:"coloring-cloud",name:"云朵",filename:"coloring-cloud.svg",category:"自然"},{id:"coloring-blocks",name:"积木",filename:"coloring-blocks.svg",category:"物品"},{id:"coloring-tree",name:"圣诞树",filename:"coloring-tree.svg",category:"节日"},{id:"coloring-star",name:"星星",filename:"coloring-star.svg",category:"形状"},{id:"coloring-apple",name:"苹果",filename:"coloring-apple.svg",category:"水果"},{id:"coloring-umbrella",name:"雨伞",filename:"coloring-umbrella.svg",category:"物品"},{id:"coloring-bird",name:"小鸟",filename:"coloring-bird.svg",category:"动物"},{id:"coloring-egg",name:"彩蛋",filename:"coloring-egg.svg",category:"节日"},{id:"coloring-car",name:"汽车",filename:"coloring-car.svg",category:"交通"}].map(t=>({id:t.id,name:t.name,path:`assets/templates/${t.filename}`,thumbnail:`assets/templates/${t.filename}`,category:t.category}))}}const _=new F;window.resourceLoader=_;class N{constructor(){this.retentionDays={emotions:30,assessments:90,artworks:365,mood:30}}saveEmotionRecord(e){const t=this.getEmotionRecords(),s={id:Date.now().toString(),...e,timestamp:Date.now()};return t.unshift(s),localStorage.setItem("emotion_records",JSON.stringify(t)),this.cleanOldData("emotions"),s}getEmotionRecords(){try{const e=localStorage.getItem("emotion_records");return e?JSON.parse(e):[]}catch(e){return console.error("读取情绪记录失败:",e),[]}}deleteEmotionRecord(e){const s=this.getEmotionRecords().filter(i=>i.id!==e);return localStorage.setItem("emotion_records",JSON.stringify(s)),!0}saveAssessment(e){const t=this.getAssessments(),s={id:Date.now().toString(),...e,timestamp:Date.now()};return t.unshift(s),localStorage.setItem("assessments",JSON.stringify(t)),this.cleanOldData("assessments"),s}getAssessments(){try{const e=localStorage.getItem("assessments");return e?JSON.parse(e):[]}catch(e){return console.error("读取评估记录失败:",e),[]}}getRecentEmotions(e=7){const t=this.getEmotionRecords(),s=Date.now()-e*24*60*60*1e3;return t.filter(i=>i.timestamp>=s)}getEmotionsByDate(e){return this.getEmotionRecords().filter(s=>s.date===e)}cleanOldData(e){const t=this.retentionDays[e];if(!t)return;const s=Date.now()-t*24*60*60*1e3;switch(e){case"emotions":const i=this.getEmotionRecords(),a=i.filter(n=>n.timestamp>=s);a.length!==i.length&&(localStorage.setItem("emotion_records",JSON.stringify(a)),console.log(`已清理 ${i.length-a.length} 条过期情绪记录`));break;case"assessments":const o=this.getAssessments(),r=o.filter(n=>n.timestamp>=s);r.length!==o.length&&(localStorage.setItem("assessments",JSON.stringify(r)),console.log(`已清理 ${o.length-r.length} 条过期评估记录`));break}}cleanAllOldData(){this.cleanOldData("emotions"),this.cleanOldData("assessments")}getStorageInfo(){let e=0;const t={};for(let s in localStorage)if(localStorage.hasOwnProperty(s)){const i=(localStorage[s].length+s.length)*2;e+=i,t[s]={size:i,sizeKB:(i/1024).toFixed(2),sizeMB:(i/1024/1024).toFixed(2)}}return{totalSize:e,totalKB:(e/1024).toFixed(2),totalMB:(e/1024/1024).toFixed(2),details:t,emotionRecords:this.getEmotionRecords().length,assessments:this.getAssessments().length}}exportAllData(){const e={exportDate:new Date().toISOString(),emotions:this.getEmotionRecords(),assessments:this.getAssessments(),mood:localStorage.getItem("today_mood"),settings:localStorage.getItem("child_care_settings")};return JSON.stringify(e,null,2)}importData(e){try{const t=JSON.parse(e);return t.emotions&&localStorage.setItem("emotion_records",JSON.stringify(t.emotions)),t.assessments&&localStorage.setItem("assessments",JSON.stringify(t.assessments)),t.mood&&localStorage.setItem("today_mood",t.mood),t.settings&&localStorage.setItem("child_care_settings",t.settings),!0}catch(t){return console.error("导入数据失败:",t),!1}}clearClinicalData(){return confirm("确定要清空所有临床数据吗?此操作不可恢复!")?(localStorage.removeItem("emotion_records"),localStorage.removeItem("assessments"),localStorage.removeItem("today_mood"),console.log("临床数据已清空"),!0):!1}getStatistics(){const e=this.getEmotionRecords(),t=this.getAssessments(),s={};e.forEach(a=>{s[a.emotion]=(s[a.emotion]||0)+1});const i=this.getRecentEmotions(7);return{totalEmotions:e.length,totalAssessments:t.length,recentEmotions:i.length,emotionDistribution:s,oldestRecord:e.length>0?e[e.length-1].date:null,newestRecord:e.length>0?e[0].date:null}}}const O=new N;window.dataManager=O;class z{constructor(){this.toastContainer=null,this.modalContainer=null,this.init()}init(){this.toastContainer=document.createElement("div"),this.toastContainer.className="toast-container",document.body.appendChild(this.toastContainer),this.modalContainer=document.createElement("div"),this.modalContainer.className="modal-container",document.body.appendChild(this.modalContainer)}showSuccess(e,t=3e3){this.showToast(e,"success",t)}showError(e,t=null,s=5e3){t?this.showErrorWithRetry(e,t):this.showToast(e,"error",s)}showInfo(e,t=3e3){this.showToast(e,"info",t)}showWarning(e,t=4e3){this.showToast(e,"warning",t)}showToast(e,t="info",s=3e3){const i=document.createElement("div");i.className=`notification-toast notification-${t}`;const a=this.getEmoji(t);i.innerHTML=`
            <span class="toast-emoji">${a}</span>
            <span class="toast-message">${e}</span>
        `,this.toastContainer.appendChild(i),setTimeout(()=>{i.classList.add("show")},10),setTimeout(()=>{i.classList.remove("show"),setTimeout(()=>{i.parentNode&&this.toastContainer.removeChild(i)},300)},s)}showErrorWithRetry(e,t){const s=document.createElement("div");s.className="notification-modal",s.innerHTML=`
            <div class="modal-overlay"></div>
            <div class="modal-content error-modal">
                <div class="modal-icon">😢</div>
                <h3 class="modal-title">哎呀,出了点小问题</h3>
                <p class="modal-message">${e}</p>
                <div class="modal-actions">
                    <button class="btn-modal btn-retry">🔄 再试一次</button>
                    <button class="btn-modal btn-cancel">取消</button>
                </div>
            </div>
        `,this.modalContainer.appendChild(s),setTimeout(()=>{s.classList.add("show")},10);const i=s.querySelector(".btn-retry"),a=s.querySelector(".btn-cancel"),o=s.querySelector(".modal-overlay"),r=()=>{s.classList.remove("show"),setTimeout(()=>{s.parentNode&&this.modalContainer.removeChild(s)},300)};i.addEventListener("click",()=>{r(),t&&t()}),a.addEventListener("click",r),o.addEventListener("click",r)}showConfirm(e,t,s=null,i={}){const{title:a="确认一下",confirmText:o="确定",cancelText:r="取消",emoji:n="🤔",danger:c=!1}=i,d=document.createElement("div");d.className="notification-modal";const g=c?"danger-modal":"";d.innerHTML=`
            <div class="modal-overlay"></div>
            <div class="modal-content confirm-modal ${g}">
                <div class="modal-icon">${n}</div>
                <h3 class="modal-title">${a}</h3>
                <p class="modal-message">${e}</p>
                <div class="modal-actions">
                    <button class="btn-modal btn-confirm ${c?"btn-danger":"btn-primary"}">${o}</button>
                    <button class="btn-modal btn-cancel">${r}</button>
                </div>
            </div>
        `,this.modalContainer.appendChild(d),setTimeout(()=>{d.classList.add("show")},10);const p=d.querySelector(".btn-confirm"),f=d.querySelector(".btn-cancel"),m=d.querySelector(".modal-overlay"),y=()=>{d.classList.remove("show"),setTimeout(()=>{d.parentNode&&this.modalContainer.removeChild(d)},300)};p.addEventListener("click",()=>{y(),t&&t()}),f.addEventListener("click",()=>{y(),s&&s()}),m.addEventListener("click",()=>{y(),s&&s()})}showLoading(e="加载中..."){const t=document.createElement("div");return t.className="notification-modal loading-modal",t.innerHTML=`
            <div class="modal-overlay"></div>
            <div class="modal-content loading-content">
                <div class="spinner"></div>
                <p class="loading-message">${e}</p>
            </div>
        `,this.modalContainer.appendChild(t),setTimeout(()=>{t.classList.add("show")},10),()=>{t.classList.remove("show"),setTimeout(()=>{t.parentNode&&this.modalContainer.removeChild(t)},300)}}getEmoji(e){return{success:"✅",error:"❌",info:"ℹ️",warning:"⚠️"}[e]||"ℹ️"}clearAll(){for(;this.toastContainer.firstChild;)this.toastContainer.removeChild(this.toastContainer.firstChild);for(;this.modalContainer.firstChild;)this.modalContainer.removeChild(this.modalContainer.firstChild)}}const j=new z;window.Notification=j;class V{constructor(){this.container=document.getElementById("navigation"),this.currentPath="/",this.isMobileMenuOpen=!1,this.menuItems=[{path:"/",label:"🏠 首页",icon:"🏠"},{path:"/gallery",label:"📖 画册导读",icon:"📖"},{path:"/drawing-board",label:"🎨 绘画板",icon:"🎨"},{path:"/clinical",label:"🏥 临床支持",icon:"🏥"},{path:"/family",label:"👨‍👩‍👧 家庭延伸",icon:"👨‍👩‍👧"}]}init(){if(!this.container){console.error("导航容器未找到");return}this.render(),typeof EventBus<"u"&&EventBus.on("route:changed",e=>{this.updateActiveState(e.path)}),window.addEventListener("resize",()=>{this.handleResize()}),console.log("导航组件已初始化")}render(){this.container.innerHTML=`
            <nav class="navigation">
                <!-- Logo和返回首页按钮 -->
                <div class="navigation-logo" data-route="/">
                    <span class="logo-icon">🌈</span>
                    <span class="logo-text">童心陪诊</span>
                </div>

                <!-- 桌面端导航菜单 -->
                <ul class="navigation-menu desktop-menu">
                    ${this.renderMenuItems()}
                </ul>

                <!-- 移动端汉堡菜单按钮 -->
                <button class="hamburger-menu" aria-label="菜单">
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                </button>

                <!-- 移动端导航菜单 -->
                <div class="mobile-menu-overlay">
                    <div class="mobile-menu">
                        <button class="mobile-menu-close" aria-label="关闭菜单">✕</button>
                        <ul class="navigation-menu">
                            ${this.renderMenuItems()}
                        </ul>
                    </div>
                </div>
            </nav>
        `,this.bindEvents(),this.updateActiveState(this.currentPath)}renderMenuItems(){return this.menuItems.map(e=>`
            <li class="navigation-item" data-route="${e.path}">
                <span class="nav-icon">${e.icon}</span>
                <span class="nav-label">${e.label.replace(e.icon+" ","")}</span>
            </li>
        `).join("")}bindEvents(){const e=this.container.querySelector(".navigation-logo");e&&e.addEventListener("click",o=>{o.preventDefault(),typeof router<"u"&&router.navigate("/"),this.closeMobileMenu()}),this.container.querySelectorAll(".navigation-item").forEach(o=>{o.addEventListener("click",r=>{r.preventDefault();const n=o.getAttribute("data-route");typeof router<"u"&&router.navigate(n),this.closeMobileMenu()})});const s=this.container.querySelector(".hamburger-menu");s&&s.addEventListener("click",()=>{this.toggleMobileMenu()});const i=this.container.querySelector(".mobile-menu-close");i&&i.addEventListener("click",()=>{this.closeMobileMenu()});const a=this.container.querySelector(".mobile-menu-overlay");a&&a.addEventListener("click",o=>{o.target===a&&this.closeMobileMenu()})}updateActiveState(e){this.currentPath=e,this.container.querySelectorAll(".navigation-item").forEach(i=>{i.classList.remove("active")}),this.container.querySelectorAll(`[data-route="${e}"]`).forEach(i=>{i.classList.contains("navigation-item")&&i.classList.add("active")})}toggleMobileMenu(){this.isMobileMenuOpen=!this.isMobileMenuOpen;const e=this.container.querySelector(".mobile-menu-overlay"),t=this.container.querySelector(".hamburger-menu");e&&(this.isMobileMenuOpen?(e.classList.add("active"),document.body.style.overflow="hidden"):(e.classList.remove("active"),document.body.style.overflow="")),t&&t.classList.toggle("active",this.isMobileMenuOpen)}closeMobileMenu(){this.isMobileMenuOpen&&this.toggleMobileMenu()}handleResize(){window.innerWidth>768&&this.isMobileMenuOpen&&this.closeMobileMenu()}destroy(){window.removeEventListener("resize",this.handleResize),this.container&&(this.container.innerHTML=""),console.log("导航组件已销毁")}}document.addEventListener("DOMContentLoaded",()=>{new V().init()});let H=class{constructor(){this.currentIndex=0,this.images=[],this.viewerElement=null,this.isOpen=!1}open(e,t=0){if(!e||e.length===0){console.error("没有可显示的图片");return}this.images=e,this.currentIndex=t,this.isOpen=!0,this._createViewer(),this._showImage(this.currentIndex),this._bindEvents(),document.body.style.overflow="hidden",console.log("图片查看器已打开")}close(){this.isOpen&&(this.viewerElement&&(this.viewerElement.remove(),this.viewerElement=null),document.body.style.overflow="",this._unbindEvents(),this.isOpen=!1,console.log("图片查看器已关闭"))}prev(){this.currentIndex>0&&(this.currentIndex--,this._showImage(this.currentIndex))}next(){this.currentIndex<this.images.length-1&&(this.currentIndex++,this._showImage(this.currentIndex))}_createViewer(){this.viewerElement=document.createElement("div"),this.viewerElement.className="image-viewer",this.viewerElement.innerHTML=`
            <div class="image-viewer-overlay"></div>
            <div class="image-viewer-content">
                <img class="image-viewer-image" alt="" />
                <div class="image-viewer-loading">
                    <div class="spinner"></div>
                </div>
            </div>
            <button class="image-viewer-close" aria-label="关闭">✕</button>
            <button class="image-viewer-nav prev" aria-label="上一张">‹</button>
            <button class="image-viewer-nav next" aria-label="下一张">›</button>
            <div class="image-viewer-counter">
                <span class="current-index">1</span> / <span class="total-count">${this.images.length}</span>
            </div>
        `,document.body.appendChild(this.viewerElement)}_showImage(e){if(!this.viewerElement)return;const t=this.images[e];if(!t)return;const s=this.viewerElement.querySelector(".image-viewer-image"),i=this.viewerElement.querySelector(".image-viewer-loading"),a=this.viewerElement.querySelector(".current-index");i.style.display="flex",s.style.opacity="0";const o=new Image;o.onload=()=>{s.src=t.src,s.alt=t.alt||"",s.style.opacity="1",i.style.display="none"},o.onerror=()=>{console.error("图片加载失败:",t.src),i.innerHTML=`
                <div class="error-message">
                    <span>😢</span>
                    <p>图片加载失败</p>
                </div>
            `},o.src=t.src,a&&(a.textContent=e+1),this._updateNavButtons()}_updateNavButtons(){if(!this.viewerElement)return;const e=this.viewerElement.querySelector(".prev"),t=this.viewerElement.querySelector(".next");this.currentIndex===0?(e.classList.add("disabled"),e.disabled=!0):(e.classList.remove("disabled"),e.disabled=!1),this.currentIndex===this.images.length-1?(t.classList.add("disabled"),t.disabled=!0):(t.classList.remove("disabled"),t.disabled=!1)}_bindEvents(){if(!this.viewerElement)return;this.viewerElement.querySelector(".image-viewer-close").addEventListener("click",()=>this.close()),this.viewerElement.querySelector(".image-viewer-overlay").addEventListener("click",()=>this.close());const s=this.viewerElement.querySelector(".prev"),i=this.viewerElement.querySelector(".next");s.addEventListener("click",()=>this.prev()),i.addEventListener("click",()=>this.next()),this._handleKeydown=a=>{if(this.isOpen)switch(a.key){case"Escape":this.close();break;case"ArrowLeft":this.prev();break;case"ArrowRight":this.next();break}},document.addEventListener("keydown",this._handleKeydown)}_unbindEvents(){this._handleKeydown&&(document.removeEventListener("keydown",this._handleKeydown),this._handleKeydown=null)}};window.ImageViewerComponent=H;let U=class{constructor(e){this.container=e,this.videoElement=null,this.controlsElement=null,this.isPlaying=!1,this.currentTime=0,this.duration=0,this.volume=1,this.updateInterval=null}loadVideo(e){if(!this.container){console.error("视频播放器容器不存在");return}this._createPlayer(e),this._bindEvents(),console.log("视频已加载:",e)}play(){this.videoElement&&this.videoElement.play().then(()=>{this.isPlaying=!0,this._updatePlayButton(),this._startProgressUpdate()}).catch(e=>{console.error("视频播放失败:",e)})}pause(){this.videoElement&&(this.videoElement.pause(),this.isPlaying=!1,this._updatePlayButton(),this._stopProgressUpdate())}togglePlay(){this.isPlaying?this.pause():this.play()}setVolume(e){this.videoElement&&(this.volume=Math.max(0,Math.min(1,e)),this.videoElement.volume=this.volume,this._updateVolumeIcon())}toggleMute(){this.videoElement&&(this.videoElement.muted=!this.videoElement.muted,this._updateVolumeIcon())}async toggleFullscreen(){console.log("toggleFullscreen被调用");const e=this.videoElement;if(!e){console.error("找不到视频元素");return}console.log("找到视频元素:",e);try{const t=document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement;console.log("当前全屏状态:",t),t?(console.log("尝试退出全屏"),document.exitFullscreen?await document.exitFullscreen():document.webkitExitFullscreen?document.webkitExitFullscreen():document.mozCancelFullScreen?document.mozCancelFullScreen():document.msExitFullscreen&&document.msExitFullscreen()):(console.log("尝试进入全屏"),e.requestFullscreen?(await e.requestFullscreen(),console.log("使用requestFullscreen")):e.webkitRequestFullscreen?(e.webkitRequestFullscreen(),console.log("使用webkitRequestFullscreen")):e.mozRequestFullScreen?(e.mozRequestFullScreen(),console.log("使用mozRequestFullScreen")):e.msRequestFullscreen?(e.msRequestFullscreen(),console.log("使用msRequestFullscreen")):console.error("浏览器不支持全屏API"))}catch(t){console.error("全屏切换失败:",t)}}seekTo(e){this.videoElement&&(this.videoElement.currentTime=e)}destroy(){this.videoElement&&(this.pause(),this.videoElement.src="",this.videoElement=null),this._stopProgressUpdate(),this.container&&(this.container.innerHTML=""),console.log("视频播放器已销毁")}_createPlayer(e){this.container.innerHTML=`
            <div class="video-player">
                <video class="video-element" preload="metadata" controlslist="nodownload nofullscreen" disablepictureinpicture>
                    <source src="${e}" type="video/mp4">
                    你的浏览器不支持视频播放。
                </video>
                <div class="video-overlay">
                    <button class="video-play-overlay" aria-label="播放">
                        <span class="play-icon">▶</span>
                    </button>
                </div>
                <div class="video-controls">
                    <button class="control-btn play-btn" aria-label="播放/暂停">
                        <span class="icon-play">▶</span>
                        <span class="icon-pause" style="display: none;">⏸</span>
                    </button>
                    <div class="time-display">
                        <span class="current-time">0:00</span>
                        <span class="separator">/</span>
                        <span class="total-time">0:00</span>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar">
                            <div class="progress-filled"></div>
                            <div class="progress-handle"></div>
                        </div>
                    </div>
                    <button class="control-btn volume-btn" aria-label="音量">
                        <span class="icon-volume">🔊</span>
                    </button>
                    <div class="volume-slider" style="display: none;">
                        <input type="range" min="0" max="100" value="100" class="volume-input">
                    </div>
                    <button class="control-btn fullscreen-btn" aria-label="全屏">
                        <span class="icon-fullscreen">⛶</span>
                    </button>
                </div>
            </div>
        `,this.videoElement=this.container.querySelector(".video-element"),this.controlsElement=this.container.querySelector(".video-controls")}_bindEvents(){if(!this.videoElement)return;this.videoElement.addEventListener("loadedmetadata",()=>{this.duration=this.videoElement.duration,this._updateTimeDisplay()}),this.videoElement.addEventListener("ended",()=>{this.isPlaying=!1,this._updatePlayButton(),this._stopProgressUpdate()});const e=this.container.querySelector(".play-btn"),t=this.container.querySelector(".video-play-overlay");e.addEventListener("click",()=>this.togglePlay()),t.addEventListener("click",()=>this.togglePlay()),this.videoElement.addEventListener("click",()=>this.togglePlay());const s=this.container.querySelector(".progress-bar");s.addEventListener("click",n=>{const c=s.getBoundingClientRect(),g=(n.clientX-c.left)/c.width*this.duration;this.seekTo(g)});const i=this.container.querySelector(".volume-btn"),a=this.container.querySelector(".volume-slider");i.addEventListener("click",()=>{a.style.display=a.style.display==="none"?"flex":"none"}),this.container.querySelector(".volume-input").addEventListener("input",n=>{const c=n.target.value/100;this.setVolume(c)});const r=this.container.querySelector(".fullscreen-btn");r?(r.addEventListener("click",n=>{n.preventDefault(),n.stopPropagation(),console.log("全屏按钮被点击"),this.toggleFullscreen()}),console.log("全屏按钮已绑定")):console.error("找不到全屏按钮"),document.addEventListener("fullscreenchange",()=>this._updateFullscreenButton()),document.addEventListener("webkitfullscreenchange",()=>this._updateFullscreenButton()),document.addEventListener("mozfullscreenchange",()=>this._updateFullscreenButton()),document.addEventListener("msfullscreenchange",()=>this._updateFullscreenButton()),this.container.addEventListener("keydown",n=>{switch(n.key){case" ":n.preventDefault(),this.togglePlay();break;case"f":case"F":this.toggleFullscreen();break;case"m":case"M":this.toggleMute();break}})}_updatePlayButton(){const e=this.container.querySelector(".icon-play"),t=this.container.querySelector(".icon-pause"),s=this.container.querySelector(".video-overlay");this.isPlaying?(e.style.display="none",t.style.display="inline",s&&(s.style.display="none")):(e.style.display="inline",t.style.display="none",s&&(s.style.display="flex"))}_updateVolumeIcon(){const e=this.container.querySelector(".icon-volume");this.videoElement.muted||this.volume===0?e.textContent="🔇":this.volume<.5?e.textContent="🔉":e.textContent="🔊"}_updateFullscreenButton(){const e=this.container.querySelector(".icon-fullscreen");if(!e)return;const t=document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement;e.textContent="⛶"}_startProgressUpdate(){this._stopProgressUpdate(),this.updateInterval=setInterval(()=>{this.videoElement&&(this.currentTime=this.videoElement.currentTime,this._updateProgress(),this._updateTimeDisplay())},100)}_stopProgressUpdate(){this.updateInterval&&(clearInterval(this.updateInterval),this.updateInterval=null)}_updateProgress(){const e=this.container.querySelector(".progress-filled"),t=this.container.querySelector(".progress-handle");if(this.duration>0){const s=this.currentTime/this.duration*100;e.style.width=`${s}%`,t.style.left=`${s}%`}}_updateTimeDisplay(){const e=this.container.querySelector(".current-time"),t=this.container.querySelector(".total-time");e.textContent=this._formatTime(this.currentTime),t.textContent=this._formatTime(this.duration)}_formatTime(e){if(isNaN(e))return"0:00";const t=Math.floor(e/60),s=Math.floor(e%60);return`${t}:${s.toString().padStart(2,"0")}`}};window.VideoPlayerComponent=U;let W=class{constructor(e,t){this.container=e,this.drawingService=t,this.canvas=null,this.resizeObserver=null,this.animationFrameId=null,this.pendingDraw=null,this.isDrawingScheduled=!1}init(){if(!this.container){console.error("画布容器不存在");return}this.canvas=document.createElement("canvas"),this.canvas.className="drawing-canvas",this.resize(),this.container.appendChild(this.canvas),this.drawingService&&(this.drawingService.canvas=this.canvas,this.drawingService.ctx=this.canvas.getContext("2d"),this.drawingService.ctx.lineCap="round",this.drawingService.ctx.lineJoin="round",this.drawingService.saveState()),this.setupEventListeners(),this.setupResizeObserver(),console.log("画布组件已初始化")}setupEventListeners(){this.canvas&&(this.canvas.addEventListener("mousedown",this.handlePointerDown.bind(this)),this.canvas.addEventListener("mousemove",this.handlePointerMove.bind(this)),this.canvas.addEventListener("mouseup",this.handlePointerUp.bind(this)),this.canvas.addEventListener("mouseleave",this.handlePointerUp.bind(this)),this.canvas.addEventListener("touchstart",this.handleTouchStart.bind(this),{passive:!1}),this.canvas.addEventListener("touchmove",this.handleTouchMove.bind(this),{passive:!1}),this.canvas.addEventListener("touchend",this.handleTouchEnd.bind(this),{passive:!1}),this.canvas.addEventListener("touchcancel",this.handleTouchEnd.bind(this),{passive:!1}))}setupResizeObserver(){"ResizeObserver"in window?(this.resizeObserver=new ResizeObserver(()=>{this.resize()}),this.resizeObserver.observe(this.container)):window.addEventListener("resize",()=>{this.resize()})}handlePointerDown(e){e.preventDefault();const t=this.canvas.getBoundingClientRect(),s=e.clientX-t.left,i=e.clientY-t.top;this.drawingService&&this.drawingService.startDrawing(s,i)}handlePointerMove(e){if(e.preventDefault(),!this.drawingService||!this.drawingService.isDrawing)return;const t=this.canvas.getBoundingClientRect(),s=e.clientX-t.left,i=e.clientY-t.top;this.pendingDraw={x:s,y:i},this.isDrawingScheduled||(this.isDrawingScheduled=!0,this.animationFrameId=requestAnimationFrame(()=>{this.pendingDraw&&this.drawingService&&this.drawingService.draw(this.pendingDraw.x,this.pendingDraw.y),this.isDrawingScheduled=!1,this.pendingDraw=null}))}handlePointerUp(e){e.preventDefault(),this.drawingService&&this.drawingService.stopDrawing()}handleTouchStart(e){if(e.preventDefault(),e.touches.length===0)return;const t=this.canvas.getBoundingClientRect(),s=e.touches[0],i=s.clientX-t.left,a=s.clientY-t.top;this.drawingService&&this.drawingService.startDrawing(i,a)}handleTouchMove(e){if(e.preventDefault(),!this.drawingService||!this.drawingService.isDrawing||e.touches.length===0)return;const t=this.canvas.getBoundingClientRect(),s=e.touches[0],i=s.clientX-t.left,a=s.clientY-t.top;this.pendingDraw={x:i,y:a},this.isDrawingScheduled||(this.isDrawingScheduled=!0,this.animationFrameId=requestAnimationFrame(()=>{this.pendingDraw&&this.drawingService&&this.drawingService.draw(this.pendingDraw.x,this.pendingDraw.y),this.isDrawingScheduled=!1,this.pendingDraw=null}))}handleTouchEnd(e){e.preventDefault(),this.drawingService&&this.drawingService.stopDrawing()}resize(){if(!this.canvas||!this.container)return;const e=this.drawingService&&this.drawingService.canvas?this.drawingService.exportAsImage():null,t=this.container.clientWidth,s=this.container.clientHeight,i=4/3;let a=t,o=t/i;o>s&&(o=s,a=s*i),this.canvas.width=a,this.canvas.height=o,this.canvas.style.width=`${a}px`,this.canvas.style.height=`${o}px`,this.drawingService&&this.drawingService.ctx&&(this.drawingService.ctx.lineCap="round",this.drawingService.ctx.lineJoin="round"),e&&this.drawingService&&this.drawingService.loadImageData(e),console.log(`画布尺寸已调整: ${a}x${o}`)}render(){}destroy(){this.animationFrameId&&(cancelAnimationFrame(this.animationFrameId),this.animationFrameId=null),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null),this.canvas&&this.canvas.parentNode&&this.canvas.parentNode.removeChild(this.canvas),this.canvas=null,this.drawingService=null,console.log("画布组件已销毁")}};window.CanvasComponent=W;let Y=class{constructor(e,t,s,i){this.container=e,this.drawingService=t,this.resourceLoader=s,this.storageService=i,this.currentTool="brush",this.currentColor="#000000",this.currentSize=5,this.stickers=[],this.stamps=[],this.templates=[],this.currentAudioData=null,this.audioRecorderComponent=null,this.toolbarElement=null,this.stickerPanel=null,this.stampPanel=null,this.templatePanel=null,this.audioRecorderModal=null}async init(){if(!this.container){console.error("工具栏容器不存在");return}await this.loadResources(),this.render(),this.setupEventListeners(),console.log("工具栏组件已初始化")}async loadResources(){try{this.resourceLoader&&(this.stickers=await this.resourceLoader.loadStickers(),this.stamps=await this.resourceLoader.loadStamps(),this.templates=await this.resourceLoader.loadTemplates(),console.log(`已加载 ${this.stickers.length} 个贴纸, ${this.stamps.length} 个印章, ${this.templates.length} 个模板`))}catch(e){console.error("加载资源失败:",e)}}render(){if(!this.container)return;const e=[{name:"黑色",value:"#000000"},{name:"红色",value:"#FF6B6B"},{name:"橙色",value:"#FFA500"},{name:"黄色",value:"#FFD93D"},{name:"绿色",value:"#6BCF7F"},{name:"蓝色",value:"#4ECDC4"},{name:"紫色",value:"#A78BFA"},{name:"粉色",value:"#FF8DC7"},{name:"棕色",value:"#A0826D"},{name:"白色",value:"#FFFFFF"}],t=[{name:"细",value:2},{name:"中",value:5},{name:"粗",value:10},{name:"特粗",value:15}];this.container.innerHTML=`
            <div class="toolbar">
                <!-- 工具选择区 -->
                <div class="toolbar-section">
                    <button class="tool-btn active" data-tool="brush" title="画笔">
                        <span class="tool-icon">🖌️</span>
                        <span class="tool-label">画笔</span>
                    </button>
                    <button class="tool-btn" data-tool="eraser" title="橡皮擦">
                        <span class="tool-icon">🧹</span>
                        <span class="tool-label">橡皮擦</span>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 颜色选择区 -->
                <div class="toolbar-section color-section">
                    <label class="section-label">颜色:</label>
                    <div class="color-picker">
                        ${e.map(s=>`
                            <button 
                                class="color-option ${s.value===this.currentColor?"active":""}" 
                                data-color="${s.value}"
                                style="background-color: ${s.value}; ${s.value==="#FFFFFF"?"border: 2px solid #ddd;":""}"
                                title="${s.name}"
                            ></button>
                        `).join("")}
                        <!-- 自定义颜色选择器 -->
                        <div class="custom-color-picker">
                            <input 
                                type="color" 
                                id="custom-color-input" 
                                class="color-input" 
                                value="${this.currentColor}"
                                title="选择自定义颜色"
                            />
                            <label for="custom-color-input" class="color-input-label" title="调色盘">
                                <span class="palette-icon">🎨</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 粗细选择区 -->
                <div class="toolbar-section size-section">
                    <label class="section-label">粗细:</label>
                    <div class="size-picker">
                        ${t.map(s=>`
                            <button 
                                class="size-option ${s.value===this.currentSize?"active":""}" 
                                data-size="${s.value}"
                                title="${s.name}"
                            >
                                <span class="size-dot" style="width: ${s.value*2}px; height: ${s.value*2}px;"></span>
                            </button>
                        `).join("")}
                    </div>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 装饰工具区 -->
                <div class="toolbar-section">
                    <button class="tool-btn" data-action="stickers" title="贴纸">
                        <span class="tool-icon">⭐</span>
                        <span class="tool-label">贴纸</span>
                    </button>
                    <button class="tool-btn" data-action="stamps" title="印章">
                        <span class="tool-icon">🎨</span>
                        <span class="tool-label">印章</span>
                    </button>
                    <button class="tool-btn" data-action="templates" title="模板">
                        <span class="tool-icon">📋</span>
                        <span class="tool-label">模板</span>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 操作按钮区 -->
                <div class="toolbar-section">
                    <button class="action-btn" data-action="undo" title="撤销">
                        <span class="action-icon">↶</span>
                        <span class="action-label">撤销</span>
                    </button>
                    <button class="action-btn" data-action="redo" title="重做">
                        <span class="action-icon">↷</span>
                        <span class="action-label">重做</span>
                    </button>
                    <button class="action-btn" data-action="clear" title="清空">
                        <span class="action-icon">🗑️</span>
                        <span class="action-label">清空</span>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <!-- 保存和导出区 -->
                <div class="toolbar-section">
                    <button class="action-btn primary" data-action="save" title="保存作品">
                        <span class="action-icon">💾</span>
                        <span class="action-label">保存</span>
                    </button>
                    <button class="action-btn" data-action="export" title="导出图片">
                        <span class="action-icon">📥</span>
                        <span class="action-label">导出</span>
                    </button>
                    <button class="action-btn" data-action="record-story" title="录制语音故事">
                        <span class="action-icon">🎤</span>
                        <span class="action-label">录音</span>
                    </button>
                    <button class="action-btn" data-action="portfolio" title="查看作品集">
                        <span class="action-icon">🖼️</span>
                        <span class="action-label">作品集</span>
                    </button>
                </div>
            </div>

            <!-- 贴纸选择面板 -->
            <div class="resource-panel sticker-panel" style="display: none;">
                <div class="panel-header">
                    <h3>选择贴纸</h3>
                    <button class="panel-close">✕</button>
                </div>
                <div class="panel-content">
                    ${this.stickers.length>0?this.stickers.map(s=>`
                        <div class="resource-item" data-sticker-id="${s.id}">
                            <img src="${s.path}" alt="贴纸" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2250%22 height=%2250%22%3E%3Crect fill=%22%23FFE5E5%22 width=%2250%22 height=%2250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2220%22%3E⭐%3C/text%3E%3C/svg%3E'">
                        </div>
                    `).join(""):'<p class="empty-message">暂无贴纸</p>'}
                </div>
            </div>

            <!-- 印章选择面板 -->
            <div class="resource-panel stamp-panel" style="display: none;">
                <div class="panel-header">
                    <h3>选择印章</h3>
                    <button class="panel-close">✕</button>
                </div>
                <div class="panel-content">
                    ${this.stamps.length>0?this.stamps.map(s=>`
                        <div class="resource-item" data-stamp-id="${s.id}">
                            <img src="${s.path}" alt="印章" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect fill=%22%23E5F0FF%22 width=%2260%22 height=%2260%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2224%22%3E🎨%3C/text%3E%3C/svg%3E'">
                        </div>
                    `).join(""):'<p class="empty-message">暂无印章</p>'}
                </div>
            </div>

            <!-- 模板选择面板 -->
            <div class="resource-panel template-panel" style="display: none;">
                <div class="panel-header">
                    <h3>选择描边模板</h3>
                    <button class="panel-close">✕</button>
                </div>
                <div class="panel-content">
                    ${this.templates.length>0?this.templates.map(s=>`
                        <div class="resource-item" data-template-id="${s.id}">
                            <img src="${s.thumbnail}" alt="${s.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23F0F0F0%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2230%22%3E📋%3C/text%3E%3C/svg%3E'">
                        </div>
                    `).join(""):'<p class="empty-message">暂无模板</p>'}
                </div>
            </div>

            <!-- 语音故事录制弹窗 -->
            <div class="modal-overlay audio-recorder-modal" style="display: none;">
                <div class="modal audio-recorder-modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">🎤 录制语音故事</h2>
                        <button class="modal-close-btn" title="关闭">✕</button>
                    </div>
                    <div id="audio-recorder-container" class="audio-recorder-container"></div>
                </div>
            </div>
        `,this.stickerPanel=this.container.querySelector(".sticker-panel"),this.stampPanel=this.container.querySelector(".stamp-panel"),this.templatePanel=this.container.querySelector(".template-panel"),this.audioRecorderModal=this.container.querySelector(".audio-recorder-modal"),this.audioRecorderComponent=null}setupEventListeners(){if(!this.container)return;this.container.querySelectorAll("[data-tool]").forEach(s=>{s.addEventListener("click",i=>{const a=i.currentTarget.dataset.tool;this.handleToolSelect(a)})}),this.container.querySelectorAll("[data-color]").forEach(s=>{s.addEventListener("click",i=>{const a=i.currentTarget.dataset.color;this.handleColorSelect(a)})}),this.container.querySelectorAll("[data-size]").forEach(s=>{s.addEventListener("click",i=>{const a=parseInt(i.currentTarget.dataset.size);this.handleSizeChange(a)})});const e=this.container.querySelector("#custom-color-input");e&&e.addEventListener("input",s=>{const i=s.target.value;this.handleColorSelect(i)}),this.container.querySelectorAll("[data-action]").forEach(s=>{s.addEventListener("click",i=>{const a=i.currentTarget.dataset.action;this.handleAction(a)})}),this.container.querySelectorAll("[data-sticker-id]").forEach(s=>{s.addEventListener("click",i=>{const a=i.currentTarget.dataset.stickerId;this.handleStickerSelect(a)})}),this.container.querySelectorAll("[data-stamp-id]").forEach(s=>{s.addEventListener("click",i=>{const a=i.currentTarget.dataset.stampId;this.handleStampSelect(a)})}),this.container.querySelectorAll("[data-template-id]").forEach(s=>{s.addEventListener("click",i=>{const a=i.currentTarget.dataset.templateId;this.handleTemplateSelect(a)})}),this.container.querySelectorAll(".panel-close").forEach(s=>{s.addEventListener("click",()=>{this.closeAllPanels()})});const t=this.container.querySelector(".modal-close-btn");t&&t.addEventListener("click",()=>{this.closeAudioRecorderModal()}),this.audioRecorderModal&&this.audioRecorderModal.addEventListener("click",s=>{s.target===this.audioRecorderModal&&this.closeAudioRecorderModal()})}handleToolSelect(e){this.currentTool=e,this.drawingService&&this.drawingService.setTool(e),this.container.querySelectorAll("[data-tool]").forEach(t=>{t.classList.toggle("active",t.dataset.tool===e)}),console.log("工具已切换:",e)}handleColorSelect(e){this.currentColor=e,this.drawingService&&this.drawingService.setColor(e),this.container.querySelectorAll("[data-color]").forEach(s=>{s.classList.toggle("active",s.dataset.color===e)});const t=this.container.querySelector("#custom-color-input");t&&(t.value=e),console.log("颜色已切换:",e)}handleSizeChange(e){this.currentSize=e,this.drawingService&&this.drawingService.setSize(e),this.container.querySelectorAll("[data-size]").forEach(t=>{t.classList.toggle("active",parseInt(t.dataset.size)===e)}),console.log("粗细已调整:",e)}handleAction(e){switch(e){case"stickers":this.showStickerPanel();break;case"stamps":this.showStampPanel();break;case"templates":this.showTemplatePanel();break;case"undo":this.handleUndo();break;case"redo":this.handleRedo();break;case"clear":this.handleClear();break;case"save":this.handleSave();break;case"export":this.handleExport();break;case"record-story":this.handleRecordStory();break;case"portfolio":this.handlePortfolio();break}}showStickerPanel(){this.closeAllPanels(),this.stickerPanel&&(this.stickerPanel.style.display="block")}showStampPanel(){this.closeAllPanels(),this.stampPanel&&(this.stampPanel.style.display="block")}showTemplatePanel(){this.closeAllPanels(),this.templatePanel&&(this.templatePanel.style.display="block")}closeAllPanels(){this.stickerPanel&&(this.stickerPanel.style.display="none"),this.stampPanel&&(this.stampPanel.style.display="none"),this.templatePanel&&(this.templatePanel.style.display="none")}handleStickerSelect(e){console.log("选择了贴纸:",e),this.handleToolSelect("sticker"),this.selectedStickerId=e,this.closeAllPanels(),this.showToast("请在画布上点击放置贴纸 ⭐"),this.setupStickerPlacement()}setupStickerPlacement(){if(!this.drawingService||!this.drawingService.canvas)return;const e=this.drawingService.canvas,t=async s=>{const i=e.getBoundingClientRect(),a=s.clientX-i.left,o=s.clientY-i.top;await this.drawingService.addSticker(this.selectedStickerId,a,o)?this.showToast("贴纸已添加! 🎉"):this.showToast("贴纸添加失败,请重试 😢"),e.removeEventListener("click",t),this.handleToolSelect("brush")};e.addEventListener("click",t,{once:!0})}handleStampSelect(e){console.log("选择了印章:",e),this.handleToolSelect("stamp"),this.selectedStampId=e,this.closeAllPanels(),this.showToast("请在画布上点击放置印章 🎨"),this.setupStampPlacement()}setupStampPlacement(){if(!this.drawingService||!this.drawingService.canvas)return;const e=this.drawingService.canvas,t=async s=>{const i=e.getBoundingClientRect(),a=s.clientX-i.left,o=s.clientY-i.top;await this.drawingService.addStamp(this.selectedStampId,a,o)?this.showToast("印章已添加! 🎉"):this.showToast("印章添加失败,请重试 😢"),e.removeEventListener("click",t),this.handleToolSelect("brush")};e.addEventListener("click",t,{once:!0})}async handleTemplateSelect(e){console.log("选择了模板:",e),this.drawingService&&(this.showToast("正在加载描边模板... ⏳"),await this.drawingService.loadTemplate(e)?this.showToast("模板已加载!开始涂色吧 🎨"):this.showToast("模板加载失败,请重试 😢")),this.closeAllPanels()}handleUndo(){this.drawingService&&(this.drawingService.undo()||this.showToast("没有可撤销的操作了 🤷"))}handleRedo(){this.drawingService&&(this.drawingService.redo()||this.showToast("没有可重做的操作了 🤷"))}handleClear(){confirm("确定要清空画布吗? 这个操作不能撤销哦! 🤔")&&this.drawingService&&(this.drawingService.clear(!0),this.showToast("画布已清空! ✨"))}handleSave(){typeof EventBus<"u"&&EventBus.emit("toolbar:save")}handleExport(){typeof EventBus<"u"&&EventBus.emit("toolbar:export")}handleRecordStory(){this.showAudioRecorderModal()}showAudioRecorderModal(){if(!this.audioRecorderModal)return;this.audioRecorderModal.style.display="flex";const e=this.container.querySelector("#audio-recorder-container");e&&!this.audioRecorderComponent&&(this.audioRecorderComponent=new AudioRecorderComponent(e,audioService),this.audioRecorderComponent.init(),EventBus.on("recorder:completed",t=>{this.handleRecordingCompleted(t)})),this.audioRecorderComponent&&this.audioRecorderComponent.loadDrawingImage(),this.currentAudioData&&this.audioRecorderComponent.loadAudioData(this.currentAudioData)}closeAudioRecorderModal(){this.audioRecorderModal&&(this.audioRecorderComponent&&this.audioRecorderComponent.isRecording&&!this.audioRecorderComponent.isPaused&&!this.audioRecorderComponent.recordedAudio&&!confirm("正在录音中，确定要关闭吗？录音将被取消。")||(this.audioRecorderModal.style.display="none"))}handleRecordingCompleted(e){this.currentAudioData=e.audioData,this.showToast("语音故事录制完成！记得保存作品哦 🎉"),EventBus.emit("toolbar:audio-recorded",{audioData:e.audioData,duration:e.duration})}getAudioData(){return this.currentAudioData}setAudioData(e){this.currentAudioData=e,this.audioRecorderComponent&&this.audioRecorderComponent.loadAudioData(e)}handlePortfolio(){typeof router<"u"?router.navigate("/portfolio"):window.location.href="/portfolio"}showToast(e){const t=document.createElement("div");t.className="toast-message",t.textContent=e,document.body.appendChild(t),setTimeout(()=>{t.classList.add("show")},10),setTimeout(()=>{t.classList.remove("show"),setTimeout(()=>{document.body.removeChild(t)},300)},3e3)}destroy(){this.closeAllPanels(),this.audioRecorderComponent&&(this.audioRecorderComponent.destroy(),this.audioRecorderComponent=null),typeof EventBus<"u"&&(EventBus.off("recorder:completed"),EventBus.off("recorder:reset")),this.container&&(this.container.innerHTML=""),console.log("工具栏组件已销毁")}};window.ToolbarComponent=Y;class J{constructor(){this.questions=[{text:"故事的主人公是谁？",icon:"👤"},{text:"ta在哪里？周围有什么？",icon:"🏞️"},{text:"ta在做什么？开心吗？还是遇到了什么事？",icon:"🎭"},{text:"刚才发生了什么？ta是怎么来到这里的？",icon:"⏮️"},{text:"接下来呢？ta要去哪儿？会发生什么？",icon:"⏭️"},{text:"最想让人知道的一件事？",icon:"💭"}],this.currentQuestionIndex=0,this.isReading=!1,this.isRecording=!1,this.recordedSegments=[],this.currentRecorder=null,this.currentStream=null,this.dialog=null,this.drawingImage=null,this.recordingStartTime=0,this.currentSegmentDuration=0,this.totalRecordingDuration=0,this.recordingTimer=null}show(e){return new Promise(t=>{if(this.drawingImage=e,this.recordedSegments=[],this.currentQuestionIndex=0,this.totalRecordingDuration=0,this.currentSegmentDuration=0,this.createDialog(),this.drawingImage){const s=this.dialog.querySelector(".drawing-image");s&&(s.src=this.drawingImage,console.log("已设置画作图片"))}else console.log("没有画作图片数据");this.dialog.style.display="flex",this.showQuestion(0),this.onComplete=s=>{this.hide(),t(s)},this.onCancel=()=>{this.stopRecording(),this.hide(),t(null)}})}createDialog(){this.dialog&&(this.dialog.remove(),this.dialog=null);const e=document.createElement("div");e.className="story-guide-dialog",e.innerHTML=`
            <div class="story-guide-overlay"></div>
            <div class="story-guide-content">
                <div class="story-guide-header">
                    <h2>📖 讲故事时间</h2>
                    <p class="story-guide-subtitle">看着你的画，给我讲讲这个故事吧！</p>
                </div>
                
                <div class="story-guide-body">
                    <!-- 画作展示区 -->
                    <div class="drawing-preview">
                        <img src="" alt="你的画作" class="drawing-image">
                    </div>
                    
                    <!-- 问题显示区 -->
                    <div class="question-display">
                        <div class="question-icon"></div>
                        <div class="question-text"></div>
                    </div>
                    
                    <!-- 进度指示 -->
                    <div class="progress-indicator">
                        <div class="progress-dots"></div>
                        <div class="progress-text">问题 <span class="current">1</span> / <span class="total">6</span></div>
                    </div>
                    
                    <!-- 录音控制区 -->
                    <div class="recording-controls">
                        <button class="btn-listen-question">
                            <span class="icon">🔊</span>
                            <span class="text">听问题</span>
                        </button>
                        
                        <button class="btn-skip-question">
                            <span class="icon">⏭️</span>
                            <span class="text">跳过</span>
                        </button>
                        
                        <button class="btn-record-answer">
                            <span class="icon">🎙️</span>
                            <span class="text">开始回答</span>
                        </button>
                        
                        <button class="btn-stop-recording" style="display: none;">
                            <span class="icon">⏹️</span>
                            <span class="text">完成回答</span>
                        </button>
                    </div>
                    
                    <!-- 录音状态显示 -->
                    <div class="recording-status" style="display: none;">
                        <div class="recording-indicator">
                            <span class="recording-dot"></span>
                            <span class="recording-text">正在录音...</span>
                        </div>
                        <div class="recording-timer">00:00</div>
                    </div>
                    
                    <!-- 已录制片段列表 -->
                    <div class="recorded-segments" style="display: none;">
                        <div class="segments-header">
                            <span>📝 已录制的片段</span>
                            <span class="segments-count">0/6</span>
                        </div>
                        <div class="segments-list"></div>
                    </div>
                </div>
                
                <div class="story-guide-footer">
                    <button class="btn-cancel">取消</button>
                    <button class="btn-finish" disabled>
                        <span>✅</span> 完成故事
                    </button>
                </div>
            </div>
        `,document.body.appendChild(e),this.dialog=e,this.drawingImage&&(this.dialog.querySelector(".drawing-image").src=this.drawingImage),this.attachEventListeners()}attachEventListeners(){const e=this.dialog.querySelector(".btn-listen-question"),t=this.dialog.querySelector(".btn-skip-question"),s=this.dialog.querySelector(".btn-record-answer"),i=this.dialog.querySelector(".btn-stop-recording"),a=this.dialog.querySelector(".btn-cancel"),o=this.dialog.querySelector(".btn-finish");e.addEventListener("click",()=>this.listenQuestion()),t.addEventListener("click",()=>this.skipQuestion()),s.addEventListener("click",()=>this.startRecording()),i.addEventListener("click",()=>this.stopRecording()),a.addEventListener("click",()=>this.onCancel()),o.addEventListener("click",()=>this.finishStory()),this.dialog.querySelector(".story-guide-overlay").addEventListener("click",()=>{confirm("确定要退出吗？已录制的内容将会丢失。")&&this.onCancel()})}showQuestion(e,t=!1){if(e<0||e>=this.questions.length)return;this.currentQuestionIndex=e;const s=this.questions[e],i=this.dialog.querySelector(".question-icon"),a=this.dialog.querySelector(".question-text");i.textContent=s.icon,a.textContent=s.text,this.updateProgress(),this.dialog.querySelector(".btn-listen-question").disabled=!1,this.dialog.querySelector(".btn-record-answer").disabled=!1;const o=this.dialog.querySelector(".question-display");o.style.animation="none",setTimeout(()=>{o.style.animation="fadeInScale 0.3s ease-out"},10),t&&setTimeout(()=>{this.listenQuestion()},300)}skipQuestion(){if(this.isReading&&(window.speechSynthesis.cancel(),this.isReading=!1,this.updateListenButton(!1)),this.isRecording){alert("请先停止录音再跳过问题");return}if(this.currentQuestionIndex>=this.questions.length-1){this.recordedSegments.length>0?alert('已经是最后一个问题了!可以点击"完成故事"按钮保存你的故事'):alert("已经是最后一个问题了!至少要回答一个问题才能完成故事哦");return}this.showQuestion(this.currentQuestionIndex+1,!1)}updateProgress(){this.dialog.querySelector(".progress-text .current").textContent=this.currentQuestionIndex+1,this.dialog.querySelector(".progress-text .total").textContent=this.questions.length;const e=new Set(this.recordedSegments.map(i=>i.questionIndex)),t=this.dialog.querySelector(".progress-dots");t.innerHTML="",this.questions.forEach((i,a)=>{const o=document.createElement("span");o.className="dot",e.has(a)?(o.classList.add("completed"),o.textContent="✓"):a===this.currentQuestionIndex&&o.classList.add("active"),t.appendChild(o)}),this.updateSegmentsList();const s=this.dialog.querySelector(".btn-finish");s.disabled=this.recordedSegments.length===0}async listenQuestion(){if(this.isReading){window.speechSynthesis.cancel(),this.isReading=!1,this.updateListenButton(!1);return}if(!("speechSynthesis"in window)){alert("抱歉，你的浏览器不支持语音朗读功能");return}const e=this.questions[this.currentQuestionIndex],t=new SpeechSynthesisUtterance(e.text);t.lang="zh-CN",t.rate=.85,t.pitch=1.2,t.volume=1,t.onend=()=>{this.isReading=!1,this.updateListenButton(!1)},t.onerror=()=>{this.isReading=!1,this.updateListenButton(!1)},this.isReading=!0,this.updateListenButton(!0),window.speechSynthesis.speak(t)}updateListenButton(e){const t=this.dialog.querySelector(".btn-listen-question"),s=t.querySelector(".icon"),i=t.querySelector(".text");e?(s.textContent="⏸️",i.textContent="停止",t.classList.add("reading")):(s.textContent="🔊",i.textContent="听问题",t.classList.remove("reading"))}async startRecording(){try{this.currentStream=await navigator.mediaDevices.getUserMedia({audio:!0}),this.currentRecorder=new MediaRecorder(this.currentStream);const e=[];this.currentRecorder.ondataavailable=t=>{t.data.size>0&&e.push(t.data)},this.currentRecorder.onstop=async()=>{const t=new Blob(e,{type:"audio/webm"}),s=new FileReader;s.onloadend=()=>{const i=s.result;this.recordedSegments.push({questionIndex:this.currentQuestionIndex,question:this.questions[this.currentQuestionIndex].text,audio:i,duration:this.currentSegmentDuration,blob:t}),console.log(`录制完成第 ${this.recordedSegments.length} 段，时长: ${this.currentSegmentDuration}秒`),this.updateProgress(),console.log(`第 ${this.recordedSegments.length} 段录制完成`)},s.readAsDataURL(t)},this.currentRecorder.start(),this.isRecording=!0,this.recordingStartTime=Date.now(),this.startRecordingTimer(),this.updateRecordingUI(!0)}catch(e){console.error("录音失败:",e),alert("无法访问麦克风，请检查权限设置")}}stopRecording(){this.currentRecorder&&this.isRecording&&(this.currentRecorder.stop(),this.isRecording=!1,this.currentStream&&(this.currentStream.getTracks().forEach(e=>e.stop()),this.currentStream=null),this.stopRecordingTimer(),this.updateRecordingUI(!1))}updateRecordingUI(e){const t=this.dialog.querySelector(".recording-status"),s=this.dialog.querySelector(".btn-record-answer"),i=this.dialog.querySelector(".btn-stop-recording"),a=this.dialog.querySelector(".btn-listen-question"),o=this.dialog.querySelector(".btn-skip-question");e?(t.style.display="flex",s.style.display="none",i.style.display="flex",a.disabled=!0,o.disabled=!0):(t.style.display="none",s.style.display="flex",i.style.display="none",a.disabled=!1,o.disabled=!1)}startRecordingTimer(){this.currentSegmentDuration=0,this.recordingTimer=setInterval(()=>{this.currentSegmentDuration++,this.totalRecordingDuration++;const e=Math.floor(this.totalRecordingDuration/60),t=this.totalRecordingDuration%60,s=this.dialog.querySelector(".recording-timer");s.textContent=`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`},1e3)}stopRecordingTimer(){this.recordingTimer&&(clearInterval(this.recordingTimer),this.recordingTimer=null)}updateSegmentsList(){const e=this.dialog.querySelector(".recorded-segments"),t=this.dialog.querySelector(".segments-list"),s=this.dialog.querySelector(".segments-count");this.recordedSegments.length>0?(e.style.display="block",s.textContent=`${this.recordedSegments.length}/${this.questions.length}`,t.innerHTML=this.recordedSegments.map((i,a)=>`
                <div class="segment-item">
                    <span class="segment-number">${a+1}</span>
                    <span class="segment-question">${i.question}</span>
                    <button class="btn-replay-segment" data-index="${a}">
                        <span>▶️</span>
                    </button>
                    <button class="btn-delete-segment" data-index="${a}">
                        <span>🗑️</span>
                    </button>
                </div>
            `).join(""),t.querySelectorAll(".btn-replay-segment").forEach(i=>{i.addEventListener("click",a=>{const o=parseInt(a.currentTarget.dataset.index);this.playSegment(o)})}),t.querySelectorAll(".btn-delete-segment").forEach(i=>{i.addEventListener("click",a=>{const o=parseInt(a.currentTarget.dataset.index);this.deleteSegment(o)})})):e.style.display="none"}playSegment(e){const t=this.recordedSegments[e];t&&new Audio(t.audio).play()}deleteSegment(e){confirm("确定要删除这段录音吗？")&&(this.recordedSegments.splice(e,1),this.updateProgress())}showCompletionMessage(){const e=new SpeechSynthesisUtterance('太棒了！你已经完成了所有问题的回答。现在可以点击"完成故事"按钮保存你的故事啦！');e.lang="zh-CN",e.rate=.9,e.pitch=1.2,window.speechSynthesis.speak(e)}async finishStory(){if(this.recordedSegments.length===0){alert("还没有录制任何内容哦！至少要回答一个问题才能完成故事。");return}const e=this.questions.length,t=this.recordedSegments.length;if(t<e){const a=`你回答了 ${t} 个问题，还有 ${e-t} 个问题没有回答。确定要完成故事吗？`;if(!confirm(a))return}console.log("开始合并音频片段...");const s=await this.mergeAudioSegments(),i={segments:this.recordedSegments,totalDuration:this.totalRecordingDuration,mergedAudio:s};console.log(`故事完成！共 ${this.recordedSegments.length} 段，总时长: ${this.totalRecordingDuration}秒`),this.onComplete(i)}async mergeAudioSegments(){try{if(this.recordedSegments.length===1)return this.recordedSegments[0].audio;const e=new(window.AudioContext||window.webkitAudioContext),t=[];for(const r of this.recordedSegments){const c=await(await fetch(r.audio)).arrayBuffer(),d=await e.decodeAudioData(c);t.push(d)}const s=t.reduce((r,n)=>r+n.length,0),i=e.createBuffer(t[0].numberOfChannels,s,t[0].sampleRate);let a=0;for(const r of t){for(let n=0;n<r.numberOfChannels;n++){const c=r.getChannelData(n);i.getChannelData(n).set(c,a)}a+=r.length}const o=await this.audioBufferToBlob(i,e.sampleRate);return new Promise(r=>{const n=new FileReader;n.onloadend=()=>{r(n.result)},n.readAsDataURL(o)})}catch(e){return console.error("合并音频失败:",e),this.recordedSegments[0].audio}}async audioBufferToBlob(e,t){const s=new OfflineAudioContext(e.numberOfChannels,e.length,t),i=s.createBufferSource();i.buffer=e,i.connect(s.destination),i.start(0);const a=await s.startRendering(),o=this.audioBufferToWav(a);return new Blob([o],{type:"audio/wav"})}audioBufferToWav(e){const t=e.length*e.numberOfChannels*2,s=new ArrayBuffer(44+t),i=new DataView(s),a=[];let o=0,r=0;const n=d=>{i.setUint16(r,d,!0),r+=2},c=d=>{i.setUint32(r,d,!0),r+=4};c(1179011410),c(36+t),c(1163280727),c(544501094),c(16),n(1),n(e.numberOfChannels),c(e.sampleRate),c(e.sampleRate*2*e.numberOfChannels),n(e.numberOfChannels*2),n(16),c(1635017060),c(t);for(let d=0;d<e.numberOfChannels;d++)a.push(e.getChannelData(d));for(;r<s.byteLength;){for(let d=0;d<e.numberOfChannels;d++){let g=Math.max(-1,Math.min(1,a[d][o]));g=g<0?g*32768:g*32767,i.setInt16(r,g,!0),r+=2}o++}return s}hide(){this.dialog&&(this.dialog.style.display="none",this.isReading&&(window.speechSynthesis.cancel(),this.isReading=!1),this.isRecording&&this.stopRecording())}destroy(){this.hide(),this.dialog&&(this.dialog.remove(),this.dialog=null)}}let K=class{constructor(e,t){this.container=e,this.audioService=t,this.storyGuideDialog=new J,this.isRecording=!1,this.isPaused=!1,this.recordedAudio=null,this.recordedSegments=[],this.recordingStartTime=null,this.recordingTimer=null,this.recordingDuration=0,this.pausedDuration=0,this.pauseStartTime=null,this.maxRecordingTime=18e4,this.audioContext=null,this.analyser=null,this.dataArray=null,this.animationId=null,this.handleRecordClick=this.handleRecordClick.bind(this),this.handleStopClick=this.handleStopClick.bind(this),this.handlePauseClick=this.handlePauseClick.bind(this),this.handlePlayClick=this.handlePlayClick.bind(this),this.handleResetClick=this.handleResetClick.bind(this),this.handleSaveClick=this.handleSaveClick.bind(this),this.setupEventListeners()}setupEventListeners(){EventBus.on("audio:recording-started",()=>{this.onRecordingStarted()}),EventBus.on("audio:recording-stopped",()=>{this.onRecordingStopped()}),EventBus.on("audio:recording-completed",async e=>{await this.onRecordingCompleted(e.blob)}),EventBus.on("audio:playback-started",()=>{this.onPlaybackStarted()}),EventBus.on("audio:playback-ended",()=>{this.onPlaybackEnded()}),EventBus.on("audio:playback-stopped",()=>{this.onPlaybackStopped()}),EventBus.on("audio:error",e=>{this.onAudioError(e)})}init(){this.render(),this.attachEventListeners()}render(){this.container.innerHTML=`
            <div class="audio-recorder">
                <div class="recorder-header">
                    <h3>🎤 语音故事录制</h3>
                    <p class="recorder-hint">为你的作品录制一段精彩的语音故事吧！</p>
                </div>

                <!-- 画作展示区 -->
                <div class="drawing-preview-recorder">
                    <img src="" alt="你的画作" class="drawing-image-recorder">
                </div>

                <div class="recorder-status">
                    <div class="status-indicator" data-status="idle">
                        <span class="status-icon">⏸️</span>
                        <span class="status-text">准备录音</span>
                    </div>
                    <div class="recording-timer" style="display: none;">
                        <span class="timer-text">00:00</span>
                        <span class="timer-max"> / 03:00</span>
                    </div>
                </div>

                <!-- 音量可视化 -->
                <div class="volume-visualizer" style="display: none;">
                    <canvas id="volume-canvas" width="300" height="60"></canvas>
                </div>

                <div class="recorder-controls">
                    <!-- 录音按钮组 -->
                    <div class="recording-mode-buttons">
                        <button class="btn-record" data-action="record" title="直接开始录音">
                            <span class="btn-icon">🎙️</span>
                            <span class="btn-text">开始录音</span>
                        </button>
                        
                        <button class="btn-guided-record" data-action="guided-record" title="故事引导录音">
                            <span class="btn-icon">📖</span>
                            <span class="btn-text">故事引导</span>
                        </button>
                    </div>

                    <!-- 暂停按钮 -->
                    <button class="btn-pause" data-action="pause" style="display: none;" title="暂停录音">
                        <span class="btn-icon">⏸️</span>
                        <span class="btn-text">暂停</span>
                    </button>

                    <!-- 继续录音按钮 -->
                    <button class="btn-resume" data-action="resume" style="display: none;" title="继续录音">
                        <span class="btn-icon">▶️</span>
                        <span class="btn-text">继续</span>
                    </button>

                    <!-- 停止录音按钮 -->
                    <button class="btn-stop" data-action="stop" style="display: none;" title="停止录音">
                        <span class="btn-icon">⏹️</span>
                        <span class="btn-text">停止录音</span>
                    </button>

                    <!-- 播放预览按钮 -->
                    <button class="btn-play" data-action="play" style="display: none;" title="播放预览">
                        <span class="btn-icon">▶️</span>
                        <span class="btn-text">播放预览</span>
                    </button>

                    <!-- 重新录制按钮 -->
                    <button class="btn-reset" data-action="reset" style="display: none;" title="重新录制">
                        <span class="btn-icon">🔄</span>
                        <span class="btn-text">重新录制</span>
                    </button>

                    <!-- 保存按钮 -->
                    <button class="btn-save" data-action="save" style="display: none;" title="保存录音">
                        <span class="btn-icon">💾</span>
                        <span class="btn-text">保存录音</span>
                    </button>
                </div>

                <!-- 录音列表（显示历史录音） -->
                <div class="recording-history" style="display: none;">
                    <h4>📝 录音记录</h4>
                    <div class="history-list"></div>
                </div>
            </div>
        `}attachEventListeners(){const e=this.container.querySelector('[data-action="record"]'),t=this.container.querySelector('[data-action="guided-record"]'),s=this.container.querySelector('[data-action="stop"]'),i=this.container.querySelector('[data-action="pause"]'),a=this.container.querySelector('[data-action="resume"]'),o=this.container.querySelector('[data-action="play"]'),r=this.container.querySelector('[data-action="reset"]'),n=this.container.querySelector('[data-action="save"]');e&&e.addEventListener("click",()=>this.handleDirectRecord()),t&&t.addEventListener("click",()=>this.handleGuidedRecord()),s&&s.addEventListener("click",this.handleStopClick),i&&i.addEventListener("click",this.handlePauseClick),a&&a.addEventListener("click",this.handleRecordClick),o&&o.addEventListener("click",this.handlePlayClick),r&&r.addEventListener("click",this.handleResetClick),n&&n.addEventListener("click",this.handleSaveClick)}loadDrawingImage(){console.log("录音器：开始加载画作图片...");try{if(window.drawingService&&typeof window.drawingService.exportAsImage=="function"){const e=window.drawingService.exportAsImage();if(console.log("录音器：获取到的画作数据:",e?`有数据(长度: ${e.length})`:"无数据"),e){const t=this.container.querySelector(".drawing-image-recorder");t?(t.src=e,console.log("录音器：成功设置画作图片到img元素")):console.log("录音器：找不到.drawing-image-recorder元素")}else console.log("录音器：画作图片为空")}else console.log("录音器：画布服务不可用",{hasDrawingService:!!window.drawingService,hasExportMethod:window.drawingService?typeof window.drawingService.exportAsImage:"N/A"})}catch(e){console.error("录音器：加载画作图片失败:",e)}}handlePauseClick(){!this.isRecording||this.isPaused||(this.isPaused=!0,this.pauseStartTime=Date.now(),this.updateStatus("paused","已暂停"),this.hideButton("pause"),this.showButton("resume"),this.showButton("stop"),this.updateInfo('⏸️ 录音已暂停，点击"继续"恢复录音'),this.stopVolumeVisualization())}handleSaveClick(){if(!this.recordedAudio){this.updateInfo("❌ 没有可保存的录音");return}EventBus.emit("recorder:save-requested",{audioData:this.recordedAudio,duration:this.recordingDuration}),this.updateInfo("✅ 录音已保存！"),this.showButton("save")}async handleDirectRecord(){if(this.isPaused){this.isPaused=!1,this.pausedDuration+=Date.now()-this.pauseStartTime,this.pauseStartTime=null,this.updateStatus("recording","正在录音..."),this.hideButton("resume"),this.showButton("pause"),this.showButton("stop"),this.updateInfo("🎙️ 继续录音中，说出你的故事吧！"),this.startVolumeVisualization();return}this.hideButton("guided-record"),await this.audioService.startRecording()||(this.updateStatus("error","无法开始录音"),this.showButton("guided-record"))}async handleGuidedRecord(){let e=null;try{window.drawingService&&typeof window.drawingService.exportAsImage=="function"?(e=window.drawingService.exportAsImage(),console.log("成功获取画作图片:",e?"有数据":"无数据")):console.log("画布服务不可用")}catch(s){console.error("获取画作图片失败:",s)}const t=await this.storyGuideDialog.show(e);if(!t){console.log("用户取消了故事引导录音");return}t.segments&&t.segments.length>0&&(console.log("故事引导录音完成，共",t.segments.length,"个片段"),this.recordedAudio=t.mergedAudio||t.segments[0].audio,this.recordedSegments=t.segments,this.isRecording=!1,this.recordingDuration=t.totalDuration*1e3,console.log("使用合并后的音频，总时长:",t.totalDuration,"秒"),this.updateStatus("completed","录音完成"),this.updateInfo(`🎉 故事录制完成！共回答了 ${t.segments.length} 个问题，总时长 ${t.totalDuration} 秒，可以播放预览或保存`),this.hideButton("record"),this.hideButton("guided-record"),this.hideButton("pause"),this.hideButton("stop"),this.hideButton("resume"),this.showButton("play"),this.showButton("reset"),this.showButton("save"),this.hideVolumeVisualizer(),EventBus.emit("recorder:completed",{audioData:this.recordedAudio,segments:t.segments,duration:this.recordingDuration}))}async handleRecordClick(){if(this.isPaused){this.isPaused=!1,this.pausedDuration+=Date.now()-this.pauseStartTime,this.pauseStartTime=null,this.updateStatus("recording","正在录音..."),this.hideButton("resume"),this.showButton("pause"),this.showButton("stop"),this.updateInfo("🎙️ 继续录音中，说出你的故事吧！"),this.startVolumeVisualization();return}}async handleStopClick(){try{await this.audioService.stopRecording()}catch(e){console.error("停止录音失败:",e),this.updateStatus("error","停止录音失败")}}async handlePlayClick(){if(!this.recordedAudio){console.warn("没有可播放的音频");return}const e=this.container.querySelector('[data-action="play"]');this.audioService.isCurrentlyPlaying()?(this.audioService.stopAudio(),e&&(e.querySelector(".btn-icon").textContent="▶️",e.querySelector(".btn-text").textContent="播放预览")):await this.audioService.playAudio(this.recordedAudio)}handleResetClick(){this.recordedAudio&&!confirm("确定要重新录制吗?当前的录音将被删除。")||this.reset()}onRecordingStarted(){this.isRecording=!0,this.isPaused=!1,this.recordingStartTime=Date.now(),this.recordingDuration=0,this.pausedDuration=0,this.updateStatus("recording","正在录音..."),this.showButton("pause"),this.showButton("stop"),this.hideButton("record"),this.hideButton("guided-record"),this.hideButton("resume"),this.hideButton("play"),this.hideButton("reset"),this.hideButton("save"),this.showTimer(),this.startTimer(),this.showVolumeVisualizer(),this.startVolumeVisualization(),this.updateInfo("🎙️ 正在录音中，说出你的故事吧！可以随时暂停")}onRecordingStopped(){this.isRecording=!1,this.stopTimer(),this.updateStatus("processing","处理中...")}async onRecordingCompleted(e){try{this.recordedAudio=await this.audioService.blobToBase64(e),this.updateStatus("completed","录音完成"),this.hideButton("stop"),this.hideButton("pause"),this.hideButton("resume"),this.showButton("play"),this.showButton("reset"),this.showButton("save"),this.hideTimer(),this.hideVolumeVisualizer();const t=Math.floor(this.recordingDuration/1e3);this.updateInfo(`✅ 录音完成！时长: ${t}秒。可以播放预览或保存`),EventBus.emit("recorder:completed",{audioData:this.recordedAudio,duration:this.recordingDuration})}catch(t){console.error("处理录音数据失败:",t),this.updateStatus("error","处理录音失败"),this.reset()}}onPlaybackStarted(){const e=this.container.querySelector('[data-action="play"]');e&&(e.querySelector(".btn-icon").textContent="⏸️",e.querySelector(".btn-text").textContent="停止播放"),this.updateStatus("playing","正在播放...")}onPlaybackEnded(){const e=this.container.querySelector('[data-action="play"]');e&&(e.querySelector(".btn-icon").textContent="▶️",e.querySelector(".btn-text").textContent="播放预览"),this.updateStatus("completed","录音完成")}onPlaybackStopped(){const e=this.container.querySelector('[data-action="play"]');e&&(e.querySelector(".btn-icon").textContent="▶️",e.querySelector(".btn-text").textContent="播放预览")}onAudioError(e){console.error("音频错误:",e),this.updateStatus("error",e.message||"发生错误"),this.isRecording&&(this.isRecording=!1,this.stopTimer(),this.hideButton("stop"),this.showButton("record"),this.hideTimer()),this.updateInfo(`❌ ${e.message||"发生错误,请重试"}`)}updateStatus(e,t){const s=this.container.querySelector(".status-indicator"),i=this.container.querySelector(".status-text");s&&s.setAttribute("data-status",e),i&&(i.textContent=t);const a=this.container.querySelector(".status-icon");if(a){const o={idle:"⏸️",recording:"🔴",paused:"⏸️",processing:"⏳",completed:"✅",playing:"▶️",error:"❌"};a.textContent=o[e]||"⏸️"}}showVolumeVisualizer(){const e=this.container.querySelector(".volume-visualizer");e&&(e.style.display="block")}hideVolumeVisualizer(){const e=this.container.querySelector(".volume-visualizer");e&&(e.style.display="none")}async startVolumeVisualization(){try{if(this.audioContext||(this.audioContext=new(window.AudioContext||window.webkitAudioContext)),!this.analyser){this.analyser=this.audioContext.createAnalyser(),this.analyser.fftSize=256;const e=this.analyser.frequencyBinCount;this.dataArray=new Uint8Array(e),this.audioService.stream&&this.audioContext.createMediaStreamSource(this.audioService.stream).connect(this.analyser)}this.drawVolumeVisualization()}catch(e){console.error("启动音量可视化失败:",e)}}stopVolumeVisualization(){this.animationId&&(cancelAnimationFrame(this.animationId),this.animationId=null)}drawVolumeVisualization(){if(!this.analyser||!this.dataArray)return;this.animationId=requestAnimationFrame(()=>this.drawVolumeVisualization());const e=this.container.querySelector("#volume-canvas");if(!e)return;const t=e.getContext("2d"),s=e.width,i=e.height;this.analyser.getByteFrequencyData(this.dataArray),t.fillStyle="#f0f0f0",t.fillRect(0,0,s,i);const a=s/this.dataArray.length*2.5;let o,r=0;for(let n=0;n<this.dataArray.length;n++){o=this.dataArray[n]/255*i;const c=t.createLinearGradient(0,i-o,0,i);c.addColorStop(0,"#FF6B6B"),c.addColorStop(.5,"#FFA500"),c.addColorStop(1,"#FFD93D"),t.fillStyle=c,t.fillRect(r,i-o,a,o),r+=a+1}}showButton(e){const t=this.container.querySelector(`[data-action="${e}"]`);t&&(t.style.display="inline-flex")}hideButton(e){const t=this.container.querySelector(`[data-action="${e}"]`);t&&(t.style.display="none")}showTimer(){const e=this.container.querySelector(".recording-timer");e&&(e.style.display="block")}hideTimer(){const e=this.container.querySelector(".recording-timer");e&&(e.style.display="none")}startTimer(){this.recordingTimer=setInterval(()=>{this.isPaused||(this.recordingDuration=Date.now()-this.recordingStartTime-this.pausedDuration,this.updateTimerDisplay(),this.recordingDuration>=this.maxRecordingTime&&(this.handleStopClick(),this.updateInfo("⏰ 已达到最大录音时长（3分钟），录音自动停止")))},100)}stopTimer(){this.recordingTimer&&(clearInterval(this.recordingTimer),this.recordingTimer=null)}updateTimerDisplay(){const e=this.container.querySelector(".timer-text");if(!e)return;const t=Math.floor(this.recordingDuration/1e3),s=Math.floor(t/60),i=t%60,a=`${String(s).padStart(2,"0")}:${String(i).padStart(2,"0")}`;e.textContent=a}updateInfo(e){const t=this.container.querySelector(".info-text");t&&(t.textContent=e)}reset(){this.audioService.isCurrentlyPlaying()&&this.audioService.stopAudio(),this.stopVolumeVisualization(),this.recordedAudio=null,this.recordingDuration=0,this.recordingStartTime=null,this.pausedDuration=0,this.pauseStartTime=null,this.isPaused=!1,this.stopTimer(),this.updateStatus("idle","准备录音"),this.showButton("record"),this.showButton("guided-record"),this.hideButton("stop"),this.hideButton("pause"),this.hideButton("resume"),this.hideButton("play"),this.hideButton("reset"),this.hideButton("save"),this.hideTimer(),this.hideVolumeVisualizer(),EventBus.emit("recorder:reset")}getAudioData(){return{audioData:this.recordedAudio,segments:this.recordedSegments,hasRecording:this.recordedAudio!==null}}loadAudioData(e){e&&(this.recordedAudio=e,this.updateStatus("completed","已有录音"),this.showButton("play"),this.showButton("reset"),this.showButton("save"),this.hideButton("record"),this.hideButton("stop"),this.hideButton("pause"),this.hideButton("resume"),this.updateInfo("✅ 已有语音故事，可以播放预览、保存或重新录制"))}hasRecording(){return!!this.recordedAudio}destroy(){this.stopTimer(),this.stopVolumeVisualization(),this.audioContext&&(this.audioContext.close(),this.audioContext=null);const e=this.container.querySelector('[data-action="record"]'),t=this.container.querySelector('[data-action="stop"]'),s=this.container.querySelector('[data-action="pause"]'),i=this.container.querySelector('[data-action="resume"]'),a=this.container.querySelector('[data-action="play"]'),o=this.container.querySelector('[data-action="reset"]'),r=this.container.querySelector('[data-action="save"]');e&&e.removeEventListener("click",this.handleRecordClick),t&&t.removeEventListener("click",this.handleStopClick),s&&s.removeEventListener("click",this.handlePauseClick),i&&i.removeEventListener("click",this.handleRecordClick),a&&a.removeEventListener("click",this.handlePlayClick),o&&o.removeEventListener("click",this.handleResetClick),r&&r.removeEventListener("click",this.handleSaveClick),this.container.innerHTML="",console.log("录音器组件已销毁")}};window.AudioRecorderComponent=K;let G=class{constructor(e,t={}){this.container=e,this.params=t,this.name="home"}render(){if(!this.container){console.error("首页容器不存在");return}if(this.container.querySelector(".home-page")){console.log("首页内容已存在,跳过渲染");return}this.container.innerHTML=`
            <div class="page home-page">
                <!-- 欢迎区域 -->
                <div class="welcome-section">
                    <div class="welcome-icon">🌈✨</div>
                    <h1 class="welcome-title">欢迎来到童心陪诊</h1>
                    <p class="welcome-subtitle">让我们一起用画笔和故事,记录美好的时光!</p>
                    <p class="welcome-description">在这里,你可以浏览精美的童话画册、创作属于自己的艺术作品、保存珍贵的回忆 💖</p>
                </div>
                
                <!-- 今日心情 -->
                <div class="mood-section">
                    <h2 class="section-title">今日心情 😊</h2>
                    <p class="mood-subtitle">点击选择你今天的心情吧!</p>
                    <div class="mood-grid" id="mood-grid">
                        <button class="mood-item" data-mood="happy" title="开心">
                            <div class="mood-emoji">😊</div>
                            <div class="mood-label">开心</div>
                        </button>
                        <button class="mood-item" data-mood="excited" title="兴奋">
                            <div class="mood-emoji">🤩</div>
                            <div class="mood-label">兴奋</div>
                        </button>
                        <button class="mood-item" data-mood="calm" title="平静">
                            <div class="mood-emoji">😌</div>
                            <div class="mood-label">平静</div>
                        </button>
                        <button class="mood-item" data-mood="sad" title="难过">
                            <div class="mood-emoji">😢</div>
                            <div class="mood-label">难过</div>
                        </button>
                        <button class="mood-item" data-mood="angry" title="生气">
                            <div class="mood-emoji">😠</div>
                            <div class="mood-label">生气</div>
                        </button>
                        <button class="mood-item" data-mood="tired" title="疲惫">
                            <div class="mood-emoji">😴</div>
                            <div class="mood-label">疲惫</div>
                        </button>
                    </div>
                    <div class="mood-history" id="mood-history"></div>
                </div>
                
                <!-- 功能快捷入口 -->
                <div class="quick-links-section">
                    <h2 class="section-title">开始探索吧 🎈</h2>
                    <div class="quick-links">
                        <a href="/gallery" data-route="/gallery" class="quick-link-card card-gallery">
                            <div class="card-icon">📚</div>
                            <h3 class="card-title">画册导读</h3>
                            <p class="card-description">浏览精美的童话故事画册和医疗场景视频</p>
                            <div class="card-arrow">→</div>
                        </a>
                        
                        <a href="/drawing-board" data-route="/drawing-board" class="quick-link-card card-drawing">
                            <div class="card-icon">🎨</div>
                            <h3 class="card-title">绘画板</h3>
                            <p class="card-description">开始创作你的艺术作品,使用画笔、贴纸和印章</p>
                            <div class="card-arrow">→</div>
                        </a>
                        
                        <a href="/portfolio" data-route="/portfolio" class="quick-link-card card-portfolio">
                            <div class="card-icon">🖼️</div>
                            <h3 class="card-title">作品集</h3>
                            <p class="card-description">保存和查看你在绘画板创作的所有艺术作品</p>
                            <div class="card-arrow">→</div>
                        </a>
                    </div>
                </div>
                
                <!-- 特色功能介绍 -->
                <div class="features-section">
                    <h2 class="section-title">你可以做什么 🌟</h2>
                    <div class="features-grid">
                        <div class="feature-item">
                            <div class="feature-icon">�</div>
                            <h4 class="feature-title">观看童话画册</h4>
                            <p class="feature-text">21张精美画册图片等你来探索</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">🎬</div>
                            <h4 class="feature-title">学习医疗知识</h4>
                            <p class="feature-text">通过视频了解各种医疗过程</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">🖌️</div>
                            <h4 class="feature-title">自由创作</h4>
                            <p class="feature-text">使用多种颜色和工具绘画</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">🎤</div>
                            <h4 class="feature-title">录制故事</h4>
                            <p class="feature-text">为你的作品添加语音叙事</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">�</div>
                            <h4 class="feature-title">保存作品</h4>
                            <p class="feature-text">所有数据安全存储在本地</p>
                        </div>
                        
                        <div class="feature-item">
                            <div class="feature-icon">📱</div>
                            <h4 class="feature-title">随时随地</h4>
                            <p class="feature-text">支持手机、平板和电脑</p>
                        </div>
                    </div>
                </div>
                
                <!-- 温馨提示 -->
                <div class="tips-section">
                    <div class="tips-card">
                        <div class="tips-icon">💡</div>
                        <div class="tips-content">
                            <h4 class="tips-title">温馨提示</h4>
                            <p class="tips-text">你的所有作品和数据都安全地保存在你的设备上,不会上传到任何服务器哦!</p>
                        </div>
                    </div>
                </div>
            </div>
        `,this.initMoodTracker(),console.log("首页已渲染")}initMoodTracker(){const e=this.container.querySelector("#mood-grid"),t=this.container.querySelector("#mood-history");!e||!t||(this.loadTodayMood(),e.addEventListener("click",s=>{const i=s.target.closest(".mood-item");if(!i)return;const a=i.dataset.mood;this.saveMood(a)}))}saveMood(e){const t=new Date().toLocaleDateString("zh-CN"),s=new Date,i={mood:e,date:t,timestamp:Date.now()};typeof storageService<"u"?storageService.setSetting("today_mood",i):localStorage.setItem("today_mood",JSON.stringify(i));const a={happy:"😊",excited:"🤩",calm:"😌",sad:"😢",angry:"😠",tired:"😴"},o={happy:"开心",excited:"兴奋",calm:"平静",sad:"难过",angry:"生气",tired:"疲惫"},n=JSON.parse(localStorage.getItem("emotion_records")||"[]").filter(d=>!(d.date===t&&d.note==="来自首页今日心情")),c={id:Date.now().toString(),emotion:o[e],emoji:a[e],intensity:3,note:"来自首页今日心情",date:t,time:s.toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}),timestamp:s.getTime()};n.unshift(c),localStorage.setItem("emotion_records",JSON.stringify(n)),this.loadTodayMood(),typeof Notification<"u"&&Notification.show&&Notification.show("心情已记录! 🎉","success")}loadTodayMood(){const e=this.container.querySelector("#mood-history");if(!e)return;let t;if(typeof storageService<"u")t=storageService.getSetting("today_mood");else{const a=localStorage.getItem("today_mood");t=a?JSON.parse(a):null}const s=new Date().toLocaleDateString("zh-CN");if(this.container.querySelectorAll(".mood-item").forEach(a=>a.classList.remove("selected")),t&&t.date===s){const a={happy:"😊",excited:"🤩",calm:"😌",sad:"😢",angry:"😠",tired:"😴"},o={happy:"开心",excited:"兴奋",calm:"平静",sad:"难过",angry:"生气",tired:"疲惫"};e.innerHTML=`
                <div class="mood-today">
                    <span class="mood-today-emoji">${a[t.mood]}</span>
                    <span class="mood-today-text">今天你的心情是: <strong>${o[t.mood]}</strong></span>
                </div>
            `;const r=this.container.querySelector(`[data-mood="${t.mood}"]`);r&&r.classList.add("selected")}else e.innerHTML=`
                <div class="mood-prompt">
                    <span class="mood-prompt-icon">👆</span>
                    <span class="mood-prompt-text">还没有记录今天的心情哦,快来选择一个吧!</span>
                </div>
            `}destroy(){console.log("首页已销毁")}};window.HomePage=G;let Q=class{constructor(e,t={}){this.container=e,this.params=t,this.name="gallery",this.images=[],this.videos=[],this.imageViewer=null,this.videoPlayers=new Map}async render(){if(!this.container){console.error("画册导读页面容器不存在");return}this.container.innerHTML=`
            <div class="page gallery-page">
                <div class="loading-indicator">
                    <div class="spinner"></div>
                    <p>正在加载画册内容...</p>
                </div>
            </div>
        `;try{this.videos=await resourceLoader.loadVideos(),this._renderContent(),this._initLazyLoad(),console.log("画册导读页面已渲染")}catch(e){console.error("加载画册内容失败:",e),this._renderError()}}_renderContent(){this.container.innerHTML=`
            <div class="page gallery-page">
                <h1 class="page-title">📚 童心话语 - 童话里的安心岛</h1>
                
                <!-- 画册故事卡片 -->
                <section class="gallery-section">
                    <h2 class="section-title">🎨 画册故事</h2>
                    <div class="story-cards">
                        <div class="story-card" data-story="checkup">
                            <div class="story-card-cover">
                                <img src="画册图片/03.jpg" alt="检查不可怕" />
                                <div class="story-card-overlay">
                                    <h3 class="story-card-title">检查不可怕</h3>
                                    <p class="story-card-subtitle">点击翻开故事书 📖</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="story-card" data-story="treatment">
                            <div class="story-card-cover">
                                <img src="画册图片/13.jpg" alt="治疗小勇士" />
                                <div class="story-card-overlay">
                                    <h3 class="story-card-title">治疗小勇士</h3>
                                    <p class="story-card-subtitle">点击翻开故事书 📖</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 医疗场景视频 -->
                <section class="video-section">
                    <h2 class="section-title">🎬 医疗场景视频</h2>
                    <div class="video-grid" id="video-grid">
                        ${this._renderVideoGrid()}
                    </div>
                </section>
            </div>
        `,this._bindEvents()}_renderImageGrid(){return this.images.map((e,t)=>`
            <div class="gallery-item" data-index="${t}">
                <div class="gallery-item-wrapper">
                    <img 
                        class="gallery-image lazy-image" 
                        data-src="${e.path}" 
                        alt="画册图片 ${e.id}"
                        loading="lazy"
                    />
                    <div class="gallery-item-overlay">
                        <span class="gallery-item-number">${e.id}</span>
                    </div>
                    <div class="image-loading-placeholder">
                        <div class="spinner-small"></div>
                    </div>
                </div>
            </div>
        `).join("")}_renderVideoGrid(){return this.videos.map((e,t)=>`
            <div class="video-item" data-video-id="${e.id}" data-index="${t}">
                <div class="video-cover">
                    <video class="video-thumbnail-preview" preload="metadata" muted>
                        <source src="${e.path}#t=0.1" type="video/mp4">
                    </video>
                    <div class="video-cover-overlay"></div>
                    <div class="video-play-button">
                        <svg class="play-icon-svg" viewBox="0 0 24 24" fill="white">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </div>
                    <div class="video-duration">--:--</div>
                </div>
                <div class="video-info">
                    <h3 class="video-title">${e.name}</h3>
                    <div class="video-meta">
                        <span class="video-author">童心陪诊</span>
                    </div>
                </div>
            </div>
        `).join("")}_initLazyLoad(){this._loadVideoDurations()}_loadVideoDurations(){this.container.querySelectorAll(".video-item").forEach(t=>{const s=t.querySelector(".video-thumbnail-preview"),i=t.querySelector(".video-duration");s&&i&&s.addEventListener("loadedmetadata",()=>{const a=s.duration;i.textContent=this._formatDuration(a)})})}_formatDuration(e){if(isNaN(e))return"--:--";const t=Math.floor(e/3600),s=Math.floor(e%3600/60),i=Math.floor(e%60);return t>0?`${t}:${s.toString().padStart(2,"0")}:${i.toString().padStart(2,"0")}`:`${s}:${i.toString().padStart(2,"0")}`}_bindEvents(){this.container.querySelectorAll(".story-card").forEach(s=>{s.addEventListener("click",()=>{const i=s.dataset.story;this._openStoryBook(i)})}),this.container.querySelectorAll(".video-item").forEach(s=>{s.addEventListener("click",()=>{const i=parseInt(s.dataset.index);this._openVideoPlayer(i)})})}_openStoryBook(e){let t=[];if(e==="checkup"?t=[{src:"画册图片/04.jpg",alt:"画册图片 04"},{src:"画册图片/05.jpg",alt:"画册图片 05"},{src:"画册图片/06.jpg",alt:"画册图片 06"},{src:"画册图片/07.jpg",alt:"画册图片 07"},{src:"画册图片/08.jpg",alt:"画册图片 08"},{src:"画册图片/09.jpg",alt:"画册图片 09"},{src:"画册图片/10.jpg",alt:"画册图片 10"},{src:"画册图片/11.jpg",alt:"画册图片 11"},{src:"画册图片/12.jpg",alt:"画册图片 12"},{src:"画册图片/21.jpg",alt:"画册图片 21"}]:e==="treatment"&&(t=[{src:"画册图片/14.jpg",alt:"画册图片 14"},{src:"画册图片/15.jpg",alt:"画册图片 15"},{src:"画册图片/16.jpg",alt:"画册图片 16"},{src:"画册图片/17.jpg",alt:"画册图片 17"},{src:"画册图片/18.jpg",alt:"画册图片 18"},{src:"画册图片/19.jpg",alt:"画册图片 19"},{src:"画册图片/20.jpg",alt:"画册图片 20"},{src:"画册图片/糖尿病1.jpg",alt:"糖尿病知识 1"},{src:"画册图片/糖尿病2.jpg",alt:"糖尿病知识 2"},{src:"画册图片/糖尿病3.jpg",alt:"糖尿病知识 3"},{src:"画册图片/糖尿病4.jpg",alt:"糖尿病知识 4"},{src:"画册图片/糖尿病5.jpg",alt:"糖尿病知识 5"},{src:"画册图片/糖尿病6.jpg",alt:"糖尿病知识 6"},{src:"画册图片/糖尿病7.jpg",alt:"糖尿病知识 7"},{src:"画册图片/21.jpg",alt:"画册图片 21"}]),!window.ImageViewerComponent){console.error("ImageViewerComponent未加载");return}this.imageViewer=new ImageViewerComponent,this.imageViewer.open(t,0)}_openVideoPlayer(e){if(!window.VideoPlayerComponent){console.error("VideoPlayerComponent未加载");return}const t=this.videos[e];if(!t)return;const s=document.createElement("div");s.className="video-modal",s.innerHTML=`
            <div class="video-modal-overlay"></div>
            <div class="video-modal-content">
                <button class="video-modal-close">✕</button>
                <h3 class="video-modal-title">${t.name}</h3>
                <div class="video-player-container" id="video-player-${t.id}"></div>
            </div>
        `,document.body.appendChild(s);const i=s.querySelector(`#video-player-${t.id}`),a=new VideoPlayerComponent(i);a.loadVideo(t.path),this.videoPlayers.set(t.id,a);const o=s.querySelector(".video-modal-close"),r=s.querySelector(".video-modal-overlay"),n=()=>{a.destroy(),this.videoPlayers.delete(t.id),s.remove()};o.addEventListener("click",n),r.addEventListener("click",n);const c=d=>{d.key==="Escape"&&(n(),document.removeEventListener("keydown",c))};document.addEventListener("keydown",c)}_renderError(){this.container.innerHTML=`
            <div class="page gallery-page">
                <div class="error-container">
                    <div class="error-icon">😢</div>
                    <h2>哎呀,加载失败了!</h2>
                    <p>画册内容加载遇到了问题,要不要再试一次?</p>
                    <button class="btn btn-primary" id="retry-btn">
                        🔄 重新加载
                    </button>
                </div>
            </div>
        `;const e=this.container.querySelector("#retry-btn");e&&e.addEventListener("click",()=>{this.render()})}destroy(){this.imageViewer&&(this.imageViewer.close(),this.imageViewer=null),this.videoPlayers.forEach(e=>{e.destroy()}),this.videoPlayers.clear(),resourceLoader.cleanup(),console.log("画册导读页面已销毁")}};window.GalleryPage=Q;let X=class{constructor(e,t={}){this.container=e,this.params=t,this.name="drawing-board",this.drawingService=null,this.canvasComponent=null,this.toolbarComponent=null,this.artworkId=t.artworkId||null}async render(){if(!this.container){console.error("绘画板页面容器不存在");return}this.container.innerHTML=`
            <div class="page drawing-board-page">
                <div class="page-header">
                    <h1 class="page-title">🎨 数字绘画板</h1>
                    <p class="page-subtitle">发挥你的创意,画出心中的故事!</p>
                </div>

                <!-- 工具栏容器 -->
                <div id="toolbar-container" class="toolbar-container"></div>

                <!-- 画布容器 -->
                <div id="canvas-wrapper" class="canvas-wrapper">
                    <div id="canvas-container" class="canvas-container"></div>
                </div>
            </div>
        `,await this.initComponents(),this.artworkId&&await this.loadArtwork(this.artworkId),this.setupEventListeners(),console.log("绘画板页面已渲染")}async initComponents(){const e=document.getElementById("canvas-container"),t=document.getElementById("toolbar-container");if(!e||!t){console.error("找不到画布或工具栏容器");return}this.drawingService=new DrawingService(null),window.drawingService=this.drawingService,this.canvasComponent=new CanvasComponent(e,this.drawingService),this.canvasComponent.init(),await new Promise(s=>setTimeout(s,100)),this.toolbarComponent=new ToolbarComponent(t,this.drawingService,resourceLoader,storageService),await this.toolbarComponent.init()}setupEventListeners(){typeof EventBus<"u"&&(EventBus.on("toolbar:save",this.handleSave.bind(this)),EventBus.on("toolbar:export",this.handleExport.bind(this)),EventBus.on("toolbar:audio-recorded",this.handleAudioRecorded.bind(this)))}handleAudioRecorded(e){console.log("收到录音数据:",e)}async loadArtwork(e){try{const t=storageService.getArtwork(e);if(!t){this.showToast("作品不存在 😢");return}t.imageData&&this.drawingService&&(await this.drawingService.loadImageData(t.imageData)?this.showToast("作品已加载! 🎉"):this.showToast("作品加载失败 😢")),t.audioData&&this.toolbarComponent&&(this.toolbarComponent.setAudioData(t.audioData),console.log("录音数据已加载"))}catch(t){console.error("加载作品失败:",t),this.showToast("加载作品时出错了 😢")}}async handleSave(){try{if(!storageService.hasEnoughSpace(1024*1024)){alert("存储空间不够了! 请清理浏览器缓存或删除一些数据。");return}if(!this.drawingService){this.showToast("绘画服务未初始化 😢");return}const e=this.drawingService.exportAsImage();if(!e){this.showToast("导出画布数据失败 😢");return}this.showToast("正在保存作品... ⏳");let t=null;this.toolbarComponent&&this.toolbarComponent.getAudioData&&(t=this.toolbarComponent.getAudioData());const s={id:this.artworkId||this.generateId(),title:"我的作品",imageData:e,audioData:t,timestamp:this.artworkId?void 0:Date.now(),lastModified:Date.now(),templateId:null};await storageService.saveArtwork(s)?(this.showToast("作品保存成功! 🎉"),this.artworkId=s.id):this.showToast("作品保存失败,请重试 😢")}catch(e){console.error("保存作品失败:",e),this.showToast("保存时出错了 😢")}}async handleExport(){try{if(!this.drawingService){this.showToast("绘画服务未初始化 😢");return}const e=this.drawingService.exportAsImage();if(!e){this.showToast("导出画布数据失败 😢");return}const t=document.createElement("a");t.download=`我的作品_${this.formatDate(new Date)}.png`,t.href=e,document.body.appendChild(t),t.click(),document.body.removeChild(t),this.showToast("作品已导出! 📥")}catch(e){console.error("导出作品失败:",e),this.showToast("导出时出错了 😢")}}generateId(){return"artwork_"+Date.now()+"_"+Math.random().toString(36).substr(2,9)}formatDate(e){const t=e.getFullYear(),s=String(e.getMonth()+1).padStart(2,"0"),i=String(e.getDate()).padStart(2,"0"),a=String(e.getHours()).padStart(2,"0"),o=String(e.getMinutes()).padStart(2,"0"),r=String(e.getSeconds()).padStart(2,"0");return`${t}${s}${i}_${a}${o}${r}`}showToast(e){const t=document.createElement("div");t.className="toast-message",t.textContent=e,document.body.appendChild(t),setTimeout(()=>{t.classList.add("show")},10),setTimeout(()=>{t.classList.remove("show"),setTimeout(()=>{t.parentNode&&document.body.removeChild(t)},300)},3e3)}destroy(){typeof EventBus<"u"&&(EventBus.off("toolbar:save",this.handleSave.bind(this)),EventBus.off("toolbar:export",this.handleExport.bind(this)),EventBus.off("toolbar:audio-recorded",this.handleAudioRecorded.bind(this))),this.canvasComponent&&(this.canvasComponent.destroy(),this.canvasComponent=null),this.toolbarComponent&&(this.toolbarComponent.destroy(),this.toolbarComponent=null),this.drawingService=null,console.log("绘画板页面已销毁")}};window.DrawingBoardPage=X;let Z=class{constructor(e,t={}){this.container=e,this.params=t,this.artworks=[]}render(){console.log("渲染作品集页面..."),this.loadArtworks();const e=`
            <div class="page portfolio-page">
                <!-- 页面标题 -->
                <div class="page-header">
                    <h1 class="page-title">🖼️ 我的作品集</h1>
                    <p class="page-subtitle">这里保存了你所有的艺术创作</p>
                </div>
                
                <!-- 作品网格 -->
                <div class="artworks-section">
                    ${this.artworks.length>0?this.renderArtworksGrid():this.renderEmptyState()}
                </div>
            </div>
        `;this.container.innerHTML=e,this.bindEvents(),console.log("作品集页面渲染完成!")}loadArtworks(){try{typeof storageService<"u"?(this.artworks=storageService.getAllArtworks(),console.log(`加载了 ${this.artworks.length} 件作品`)):(console.error("storageService 未定义"),this.artworks=[])}catch(e){console.error("加载作品失败:",e),this.artworks=[]}}renderArtworksGrid(){return`
            <div class="artworks-grid">
                ${this.artworks.map((e,t)=>this.renderArtworkCard(e,t)).join("")}
            </div>
        `}renderArtworkCard(e,t){const s=e.timestamp?new Date(e.timestamp).toLocaleDateString("zh-CN"):"未知日期",i=e.title||`作品 ${t+1}`,o=e.audioData&&(typeof e.audioData=="string"&&e.audioData.length>0||typeof e.audioData=="object"&&e.audioData.audioData)?`
            <div class="audio-indicator">
                <span class="audio-badge">🎤</span>
            </div>
        `:"";return`
            <div class="artwork-card" data-index="${t}" data-id="${e.id}">
                <div class="artwork-image">
                    <img src="${e.imageData}" alt="${i}">
                    ${o}
                </div>
                <div class="artwork-info">
                    <h3 class="artwork-title">${i}</h3>
                    <p class="artwork-date">${s}</p>
                </div>
                <div class="artwork-actions">
                    <button class="btn-view" data-index="${t}">查看</button>
                    <button class="btn-edit" data-id="${e.id}">编辑</button>
                    <button class="btn-delete" data-id="${e.id}">删除</button>
                </div>
            </div>
        `}renderEmptyState(){return`
            <div class="empty-state">
                <div class="empty-icon">🎨</div>
                <h3 class="empty-title">还没有作品哦</h3>
                <p class="empty-text">快去绘画板创作你的第一件艺术作品吧!</p>
                <a href="/drawing-board" data-route="/drawing-board" class="btn-primary">开始创作</a>
            </div>
        `}bindEvents(){this.container.querySelectorAll(".btn-view").forEach(i=>{i.addEventListener("click",a=>{const o=parseInt(a.target.dataset.index);this.viewArtwork(o)})}),this.container.querySelectorAll(".btn-edit").forEach(i=>{i.addEventListener("click",a=>{const o=a.target.dataset.id;this.editArtwork(o)})}),this.container.querySelectorAll(".btn-delete").forEach(i=>{i.addEventListener("click",a=>{const o=a.target.dataset.id;this.deleteArtwork(o)})})}viewArtwork(e){const t=this.artworks[e];if(!t)return;const s=t.audioData&&(typeof t.audioData=="string"&&t.audioData.length>0||typeof t.audioData=="object"&&t.audioData.audioData),i=document.createElement("div");i.className="artwork-modal",i.innerHTML=`
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close">×</button>
                <img src="${t.imageData}" alt="${t.title||"作品"}">
                <div class="modal-audio-controls">
                    <button class="btn-play-modal-audio" data-index="${e}" ${s?"":"disabled"}>
                        <span class="audio-icon">${s?"🎤":"🔇"}</span>
                        <span class="audio-text">${s?"播放语音故事":"暂无语音故事"}</span>
                    </button>
                </div>
                <div class="modal-info">
                    <h3>${t.title||`作品 ${e+1}`}</h3>
                    <p>${t.timestamp?new Date(t.timestamp).toLocaleString("zh-CN"):""}</p>
                </div>
            </div>
        `,document.body.appendChild(i);const a=()=>{i.remove()};i.querySelector(".modal-close").addEventListener("click",a),i.querySelector(".modal-overlay").addEventListener("click",a),s&&i.querySelector(".btn-play-modal-audio").addEventListener("click",()=>{this.playArtworkAudio(e)})}editArtwork(e){typeof router<"u"?router.navigate("/drawing-board",{artworkId:e}):window.location.href=`/drawing-board?artworkId=${e}`}deleteArtwork(e){if(confirm("确定要删除这件作品吗?"))try{typeof storageService<"u"?storageService.deleteArtwork(e)?(console.log("作品已删除"),this.render(),this.showToast("作品已删除 🗑️")):(console.error("删除作品失败"),this.showToast("删除失败,请重试 😢")):(console.error("storageService 未定义"),this.showToast("删除失败 😢"))}catch(t){console.error("删除作品失败:",t),this.showToast("删除时出错了 😢")}}showToast(e){const t=document.createElement("div");t.className="toast-message",t.textContent=e,document.body.appendChild(t),setTimeout(()=>{t.classList.add("show")},10),setTimeout(()=>{t.classList.remove("show"),setTimeout(()=>{t.parentNode&&document.body.removeChild(t)},300)},3e3)}playArtworkAudio(e){const t=this.artworks[e];if(!t||!t.audioData){alert("该作品没有录音故事");return}let s=null;if(typeof t.audioData=="string"?s=t.audioData:typeof t.audioData=="object"&&(t.audioData.segments&&t.audioData.segments.length>0?s=t.audioData.audioData||t.audioData.segments[0].audio:s=t.audioData.audioData),!s){alert("音频数据格式错误");return}new Audio(s).play().catch(a=>{console.error("播放失败:",a),alert("播放失败，请重试")}),this.showToast("🎵 正在播放故事...")}showAudioPlayerDialog(e,t,s){const i=document.createElement("div");i.className="audio-player-modal";const a=s.length>0?`
            <div class="audio-segments">
                <h4>故事片段 (${s.length}个)</h4>
                <div class="segments-list">
                    ${s.map((g,p)=>`
                        <div class="segment-item" data-index="${p}">
                            <span class="segment-number">${p+1}</span>
                            <span class="segment-question">${g.question}</span>
                            <button class="btn-play-segment" data-audio="${g.audio}">
                                <span>▶️</span>
                            </button>
                        </div>
                    `).join("")}
                </div>
            </div>
        `:"";i.innerHTML=`
            <div class="modal-overlay"></div>
            <div class="modal-content audio-player-content">
                <button class="modal-close">×</button>
                <h2>🎙️ ${e.title||"作品故事"}</h2>
                <div class="artwork-preview">
                    <img src="${e.imageData}" alt="${e.title||"作品"}">
                </div>
                <div class="audio-player">
                    <button class="btn-play-all" data-audio="${t}">
                        <span class="icon">▶️</span>
                        <span class="text">播放完整故事</span>
                    </button>
                </div>
                ${a}
            </div>
        `,document.body.appendChild(i);const o=i.querySelector(".modal-close"),r=i.querySelector(".modal-overlay"),n=()=>{document.querySelectorAll("audio").forEach(p=>{p.pause(),p.remove()}),i.remove()};o.addEventListener("click",n),r.addEventListener("click",n);const c=i.querySelector(".btn-play-all");c&&c.addEventListener("click",g=>{new Audio(g.currentTarget.dataset.audio).play()}),i.querySelectorAll(".btn-play-segment").forEach(g=>{g.addEventListener("click",p=>{new Audio(p.currentTarget.dataset.audio).play()})})}destroy(){console.log("销毁作品集页面...")}};window.PortfolioPage=Z;let ee=class{constructor(e,t={}){this.container=e,this.params=t,this.currentAssessment=null,this.chartViewMode="today"}render(){this.currentDate=new Date,this.container.innerHTML=`
      <div class="clinical-page">
        <div class="page-header">
          <h1>🏥 临床支持</h1>
          <p class="page-subtitle">帮助小朋友更好地了解和应对医疗过程</p>
        </div>

        <!-- 快捷操作区 -->
        <section class="quick-actions-section">
          <button class="quick-action-btn" id="add-emotion-btn">
            <span class="action-icon">😊</span>
            <span class="action-text">记录情绪</span>
          </button>
          <button class="quick-action-btn" id="start-assessment-btn">
            <span class="action-icon">📋</span>
            <span class="action-text">开始评估</span>
          </button>
        </section>

        <!-- 情绪日历 -->
        <section class="emotion-calendar-section">
          <div class="calendar-header">
            <h2>📅 情绪日历</h2>
            <div class="calendar-controls">
              <button class="calendar-nav-btn" id="prev-week" title="上一周">◀</button>
              <div class="calendar-date-picker">
                <input type="number" id="year-input" class="year-input" min="2020" max="2099" placeholder="年" title="输入年份">
                <span class="date-separator">年</span>
                <input type="number" id="month-input" class="month-input" min="1" max="12" placeholder="月" title="输入月份">
                <span class="date-separator">月</span>
                <input type="number" id="day-input" class="day-input" min="1" max="31" placeholder="日" title="输入日期">
                <span class="date-separator">日</span>
              </div>
              <button class="calendar-nav-btn" id="next-week" title="下一周">▶</button>
              <button class="calendar-today-btn" id="today-btn" title="回到本周">📍</button>
            </div>
          </div>
          <div id="emotion-calendar" class="emotion-calendar-grid"></div>
        </section>

        <!-- 患儿情绪档案部分 -->
        <section class="emotion-profile-section">
          <h2>💝 情绪档案</h2>
          <p class="section-description">记录和追踪患儿的情绪变化</p>
          
          <div class="emotion-cards-grid" id="emotion-cards-grid">
            ${this.renderEmotionCards()}
          </div>
          
          <!-- 情绪趋势图 -->
          <div class="emotion-chart-container">
            <div class="chart-header">
              <h3 class="chart-title">📈 情绪趋势</h3>
              <div class="chart-toggle-buttons">
                <button class="chart-toggle-btn active" data-mode="today">当天</button>
                <button class="chart-toggle-btn" data-mode="week">本周</button>
              </div>
            </div>
            <canvas id="emotion-chart" style="width: 100%; height: 450px;"></canvas>
          </div>
        </section>

        <!-- 儿童抑郁障碍自评量表 -->
        <section class="depression-scale-section">
          <h2>📝 儿童抑郁障碍自评量表</h2>
          <p class="section-description">Depression Self-rating Scale for Children (DSRSC)</p>
          <p class="scale-instruction">填表说明：由儿童自我评判，在合适的地方打"√"。注：*为反向计分。</p>
          
          <div class="depression-scale-form" id="depression-scale-form">
            ${this.renderDepressionScale()}
          </div>
          
          <div class="scale-result" id="scale-result" style="display: none;">
            <div class="result-card">
              <h3>评估结果</h3>
              <div class="result-score">
                <span class="score-label">总分：</span>
                <span class="score-value" id="total-score">0</span>
                <span class="score-unit">分</span>
              </div>
              <div class="result-interpretation" id="result-interpretation"></div>
            </div>
          </div>
        </section>

        <!-- 儿童焦虑性情绪障碍筛查表 -->
        <section class="anxiety-scale-section">
          <h2>📋 儿童焦虑性情绪障碍筛查表</h2>
          <p class="section-description">Screen for Child Anxiety Related Emotional Disorders (SCARED)</p>
          <p class="scale-instruction">填表说明：请根据孩子最近3个月的情况，选择最符合的选项。</p>
          
          <div class="anxiety-scale-form" id="anxiety-scale-form">
            ${this.renderAnxietyScale()}
          </div>
          
          <div class="scale-result" id="anxiety-scale-result" style="display: none;">
            <div class="result-card">
              <h3>评估结果</h3>
              <div class="result-score">
                <span class="score-label">总分：</span>
                <span class="score-value" id="anxiety-total-score">0</span>
                <span class="score-unit">分</span>
              </div>
              <div class="result-interpretation" id="anxiety-result-interpretation"></div>
            </div>
          </div>
        </section>

        <!-- Wong-Baker 面部表情疼痛量表 -->
        <section class="pain-scale-section">
          <h2>😊 Wong-Baker 面部表情疼痛量表</h2>
          <p class="section-description">Wong-Baker FACES™ Pain Rating Scale</p>
          <p class="scale-instruction">评分说明：0分为无疼痛与不适；15分为疼痛与不适最严重。用于评估0~5岁儿童发热舒适度，以及疼痛等不适的评估。</p>
          
          <div class="pain-scale-form" id="pain-scale-form">
            ${this.renderPainScale()}
          </div>
          
          <div class="scale-result" id="pain-scale-result" style="display: none;">
            <div class="result-card">
              <h3>评估结果</h3>
              <div class="result-score">
                <span class="score-label">疼痛评分：</span>
                <span class="score-value" id="pain-total-score">0</span>
                <span class="score-unit">分</span>
              </div>
              <div class="result-interpretation" id="pain-result-interpretation"></div>
            </div>
          </div>
        </section>
      </div>
    `,this.bindEvents(),this.renderEmotionCalendar(),this.renderEmotionChart()}renderPainScale(){return`
      <form class="pain-scale-selector" id="pain-scale-selector">
        <div class="pain-faces-grid">
          ${[{score:0,emoji:"😊",label:"No Hurt",description:"无痛"},{score:2,emoji:"🙂",label:"Hurts Little Bit",description:"有点痛"},{score:4,emoji:"😐",label:"Hurts Little More",description:"轻微疼痛"},{score:6,emoji:"😟",label:"Hurts Even More",description:"疼痛明显"},{score:8,emoji:"😣",label:"Hurts Whole Lot",description:"疼痛严重"},{score:10,emoji:"😭",label:"Hurts Worst",description:"疼痛剧烈"}].map(t=>`
            <label class="pain-face-item">
              <input type="radio" name="pain-level" value="${t.score}" data-score="${t.score}" required>
              <div class="pain-face-card">
                <div class="pain-face-image-container">
                  <img src="assets/pain-faces/face-${t.score}.png" 
                       alt="${t.description}" 
                       class="pain-face-image"
                       onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                  <div class="pain-face-emoji-fallback" style="display:none;">${t.emoji}</div>
                </div>
                <div class="pain-face-score">${t.score}</div>
                <div class="pain-face-label">${t.description}</div>
              </div>
            </label>
          `).join("")}
        </div>
        
        <div class="pain-scale-legend">
          <p><strong>评分标准：</strong></p>
          <ul>
            <li>0分：无痛 (No Hurt)</li>
            <li>2分：有点痛 (Hurts Little Bit)</li>
            <li>4分：轻微疼痛 (Hurts Little More)</li>
            <li>6分：疼痛明显 (Hurts Even More)</li>
            <li>8分：疼痛严重 (Hurts Whole Lot)</li>
            <li>10分：疼痛剧烈 (Hurts Worst)</li>
          </ul>
        </div>
        
        <div class="pain-scale-actions">
          <button type="button" class="btn btn-primary" id="submit-pain-score-btn">
            提交评分 📊
          </button>
          <button type="button" class="btn btn-secondary" id="reset-pain-scale-btn">
            重新选择
          </button>
        </div>
      </form>
    `}getPainFaceSVG(e){switch(e){case 0:return`
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <path d="M 30 60 Q 50 75 70 60" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;case 2:return`
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <path d="M 30 65 Q 50 72 70 65" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;case 4:return`
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <line x1="30" y1="65" x2="70" y2="65" stroke="#4A5568" stroke-width="3" stroke-linecap="round"/>
        `;case 6:return`
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <circle cx="32" cy="37" r="2" fill="#4A5568"/>
          <circle cx="38" cy="37" r="2" fill="#4A5568"/>
          <circle cx="62" cy="37" r="2" fill="#4A5568"/>
          <circle cx="68" cy="37" r="2" fill="#4A5568"/>
          <path d="M 30 70 Q 50 60 70 70" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;case 8:return`
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <path d="M 28 32 L 32 36 L 38 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 62 32 L 68 36 L 72 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 30 72 Q 50 58 70 72" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;case 10:return`
          <circle cx="35" cy="40" r="4" fill="#4A5568"/>
          <circle cx="65" cy="40" r="4" fill="#4A5568"/>
          <path d="M 28 32 L 32 36 L 38 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 62 32 L 68 36 L 72 32" stroke="#4A5568" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 30 75 Q 50 60 70 75" stroke="#4A5568" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="30" cy="50" r="2" fill="#4A90E2"/>
          <circle cx="70" cy="50" r="2" fill="#4A90E2"/>
          <path d="M 30 52 L 28 60" stroke="#4A90E2" stroke-width="2" stroke-linecap="round"/>
          <path d="M 70 52 L 72 60" stroke="#4A90E2" stroke-width="2" stroke-linecap="round"/>
        `;default:return""}}renderAnxietyScale(){return`
      <form class="anxiety-scale-table" id="anxiety-scale-table">
        <table class="scale-table">
          <thead>
            <tr>
              <th class="item-column">条目</th>
              <th class="option-column">没有或几乎没有</th>
              <th class="option-column">部分存在</th>
              <th class="option-column">有或经常有</th>
            </tr>
          </thead>
          <tbody>
            ${[{id:1,text:"当害怕时会感到呼吸困难"},{id:2,text:"在学校里感到头痛"},{id:3,text:"不喜欢与自己不太熟的人在一起"},{id:4,text:"不敢在外面过夜"},{id:5,text:"害怕喜欢自己的人"},{id:6,text:"受惊吓时有一种窒息感"},{id:7,text:"易紧张"},{id:8,text:"爸爸妈妈走到哪会跟到哪"},{id:9,text:"别人说我有点紧张"},{id:10,text:"与自己不太熟的人在一起感到紧张"},{id:11,text:"在学校里胃疼"},{id:12,text:"受惊吓时觉得自己要发疯"},{id:13,text:"害怕独自睡觉"},{id:14,text:"为成为一个好孩子而担心"},{id:15,text:"受惊吓时觉得周围事物不真实"},{id:16,text:"做关于父母都到不幸的噩梦"},{id:17,text:"担心去上学"},{id:18,text:"受惊吓时心跳厉害"},{id:19,text:"经常发抖"},{id:20,text:"做关于自己碰到不幸的噩梦"},{id:21,text:"担心某些事情会使自己崩溃/尽"},{id:22,text:"受惊吓时大汗淋漓"},{id:23,text:'是个"担心虫"'},{id:24,text:"无缘无故地害怕"},{id:25,text:"害怕自己单独呆在家里"},{id:26,text:"很难与自己不太熟悉的人交谈"},{id:27,text:"害怕时会有呕吐或恶心感"},{id:28,text:"别人说我担心太多"},{id:29,text:"不喜欢离开家"},{id:30,text:"害怕出现焦虑或惊恐发作"},{id:31,text:"担心不幸的事情会发生在父母身上"},{id:32,text:"与不太熟悉的人在一起会感到紧张"},{id:33,text:"对即将发生的事情担心"},{id:34,text:"受惊吓时有一种上吐的感觉"},{id:35,text:"对自己做事的能力担心"},{id:36,text:"害怕上学"},{id:37,text:"对已经发生的事情担心"},{id:38,text:"受惊吓时头晕目眩"},{id:39,text:"黑暗的儿童或成人在一起时感到紧张，当他们看我时，我总是想做点什么<br/>（如：大声朗读、讲话、游戏或体育活动）"},{id:40,text:"对参加有许多不熟悉的人在场的聚会、舞会或其他场合感到紧张"},{id:41,text:"害羞"}].map(t=>`
              <tr>
                <td class="item-text">
                  ${t.id}.${t.text}
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="aq${t.id}" value="0" data-score="0" required>
                    <span class="radio-custom"></span>
                    <span class="score-text">0分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="aq${t.id}" value="1" data-score="1">
                    <span class="radio-custom"></span>
                    <span class="score-text">1分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="aq${t.id}" value="2" data-score="2">
                    <span class="radio-custom"></span>
                    <span class="score-text">2分</span>
                  </label>
                </td>
              </tr>
            `).join("")}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="total-row">
                <button type="button" class="btn btn-primary" id="calculate-anxiety-score-btn">
                  计算总分 📊
                </button>
                <button type="button" class="btn btn-secondary" id="reset-anxiety-scale-btn">
                  重新填写
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
        
        <div class="scale-factors">
          <h4>因子分类</h4>
          <div class="factors-grid">
            <div class="factor-item">
              <span class="factor-label">躯体化/惊恐因子分：</span>
              <span class="factor-value" id="factor-panic">-</span>
              <span class="factor-items">（题目：1,6,9,12,15,18,19,22,24,27,30,34,38）</span>
            </div>
            <div class="factor-item">
              <span class="factor-label">广泛性焦虑因子分：</span>
              <span class="factor-value" id="factor-general">-</span>
              <span class="factor-items">（题目：5,7,14,21,23,28,33,35,37）</span>
            </div>
            <div class="factor-item">
              <span class="factor-label">分离性焦虑因子分：</span>
              <span class="factor-value" id="factor-separation">-</span>
              <span class="factor-items">（题目：4,8,13,16,20,25,29,31）</span>
            </div>
            <div class="factor-item">
              <span class="factor-label">社交恐怖因子分：</span>
              <span class="factor-value" id="factor-social">-</span>
              <span class="factor-items">（题目：3,10,26,32,39,40,41）</span>
            </div>
            <div class="factor-item">
              <span class="factor-label">学校恐怖因子分：</span>
              <span class="factor-value" id="factor-school">-</span>
              <span class="factor-items">（题目：2,11,17,36）</span>
            </div>
          </div>
        </div>
      </form>
    `}renderDepressionScale(){return`
      <form class="depression-scale-table" id="depression-scale-table">
        <table class="scale-table">
          <thead>
            <tr>
              <th class="item-column">条目</th>
              <th class="option-column">没有</th>
              <th class="option-column">有时有</th>
              <th class="option-column">经常有</th>
            </tr>
          </thead>
          <tbody>
            ${[{id:1,text:"盼望美好事物",reverse:!0,scores:[2,1,0]},{id:2,text:"睡得很香",reverse:!0,scores:[2,1,0]},{id:3,text:"总是想哭",reverse:!1,scores:[0,1,2]},{id:4,text:"喜欢出去玩",reverse:!0,scores:[2,1,0]},{id:5,text:"想离家出走",reverse:!1,scores:[0,1,2]},{id:6,text:"肚子痛",reverse:!1,scores:[0,1,2]},{id:7,text:"精力充沛",reverse:!0,scores:[2,1,0]},{id:8,text:"吃东西香",reverse:!0,scores:[2,1,0]},{id:9,text:"对自己有信心",reverse:!0,scores:[2,1,0]},{id:10,text:"生活没意思",reverse:!1,scores:[0,1,2]},{id:11,text:"做事令人满意",reverse:!0,scores:[2,1,0]},{id:12,text:"喜欢各种事物",reverse:!0,scores:[2,1,0]},{id:13,text:"爱与家人交谈",reverse:!0,scores:[2,1,0]},{id:14,text:"做噩梦",reverse:!1,scores:[0,1,2]},{id:15,text:"感到孤独",reverse:!1,scores:[0,1,2]},{id:16,text:"容易高兴起来",reverse:!0,scores:[2,1,0]},{id:17,text:"感到愉快",reverse:!1,scores:[0,1,2]},{id:18,text:"感到烦恼",reverse:!1,scores:[0,1,2]}].map(t=>`
              <tr>
                <td class="item-text">
                  ${t.reverse?"*":""}${t.id}.${t.text}
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="q${t.id}" value="0" data-score="${t.scores[0]}" required>
                    <span class="radio-custom"></span>
                    <span class="score-text">${t.scores[0]}分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="q${t.id}" value="1" data-score="${t.scores[1]}">
                    <span class="radio-custom"></span>
                    <span class="score-text">${t.scores[1]}分</span>
                  </label>
                </td>
                <td class="option-cell">
                  <label class="radio-label">
                    <input type="radio" name="q${t.id}" value="2" data-score="${t.scores[2]}">
                    <span class="radio-custom"></span>
                    <span class="score-text">${t.scores[2]}分</span>
                  </label>
                </td>
              </tr>
            `).join("")}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="total-row">
                <button type="button" class="btn btn-primary" id="calculate-score-btn">
                  计算总分 📊
                </button>
                <button type="button" class="btn btn-secondary" id="reset-scale-btn">
                  重新填写
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </form>
    `}renderEmotionCards(){const e=this.getEmotionRecords();return e.length===0?`
        <div class="empty-state">
          <span class="empty-icon">📝</span>
          <p class="empty-text">还没有情绪记录哦</p>
          <button class="btn-primary" onclick="document.getElementById('add-emotion-btn').click()">
            添加第一条记录
          </button>
        </div>
      `:e.map(t=>`
      <div class="emotion-card" data-id="${t.id}">
        <div class="emotion-header">
          <span class="emotion-emoji">${t.emoji}</span>
          <span class="emotion-name">${t.emotion}</span>
          <button class="delete-emotion-btn" data-id="${t.id}" title="删除">×</button>
        </div>
        <div class="emotion-datetime">
          <span class="emotion-date">${t.date}</span>
          <span class="emotion-time">${t.time}</span>
        </div>
        <div class="emotion-intensity">
          <span class="intensity-label">情绪强度:</span>
          <div class="intensity-bar">
            ${this.renderIntensityStars(t.intensity)}
          </div>
        </div>
        <p class="emotion-note">${t.note||"无备注"}</p>
      </div>
    `).join("")}renderIntensityStars(e){let t="";for(let s=0;s<5;s++)t+=s<e?"⭐":"☆";return t}renderAssessmentForm(){return`
      <form class="assessment-questionnaire" id="assessment-questionnaire">
        ${[{id:1,question:"你今天感觉怎么样?",type:"radio",options:["很好 😊","还不错 🙂","一般般 😐","不太好 😟","很难过 😢"]},{id:2,question:"你对即将进行的治疗感到害怕吗?",type:"radio",options:["一点也不怕 💪","有一点点怕 😌","比较怕 😰","非常害怕 😱"]},{id:3,question:"你最喜欢做什么来让自己开心?",type:"checkbox",options:["画画 🎨","看故事 📚","听音乐 🎵","玩游戏 🎮","和家人聊天 💬"]},{id:4,question:"你想对医生说些什么吗?",type:"textarea",placeholder:"在这里写下你想说的话..."}].map(t=>this.renderQuestion(t)).join("")}
        
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            提交评估 ✨
          </button>
          <button type="button" class="btn btn-secondary" id="clear-assessment-btn">
            清空表单
          </button>
        </div>
      </form>
    `}renderQuestion(e){switch(e.type){case"radio":return`
          <div class="form-question">
            <label class="question-label">${e.id}. ${e.question}</label>
            <div class="question-options">
              ${e.options.map((t,s)=>`
                <label class="radio-option">
                  <input type="radio" name="q${e.id}" value="${t}">
                  <span class="option-text">${t}</span>
                </label>
              `).join("")}
            </div>
          </div>
        `;case"checkbox":return`
          <div class="form-question">
            <label class="question-label">${e.id}. ${e.question}</label>
            <div class="question-options">
              ${e.options.map((t,s)=>`
                <label class="checkbox-option">
                  <input type="checkbox" name="q${e.id}" value="${t}">
                  <span class="option-text">${t}</span>
                </label>
              `).join("")}
            </div>
          </div>
        `;case"textarea":return`
          <div class="form-question">
            <label class="question-label">${e.id}. ${e.question}</label>
            <textarea 
              class="question-textarea" 
              name="q${e.id}"
              placeholder="${e.placeholder}"
              rows="4"
            ></textarea>
          </div>
        `;default:return""}}bindEvents(){const e=this.container.querySelector("#add-emotion-btn");e&&e.addEventListener("click",()=>this.showAddEmotionDialog());const t=this.container.querySelector("#start-assessment-btn");t&&t.addEventListener("click",()=>{const l=this.container.querySelector(".depression-scale-section");l&&l.scrollIntoView({behavior:"smooth"})});const s=this.container.querySelector("#prev-week"),i=this.container.querySelector("#next-week"),a=this.container.querySelector("#today-btn"),o=this.container.querySelector("#year-input"),r=this.container.querySelector("#month-input"),n=this.container.querySelector("#day-input");s&&s.addEventListener("click",()=>{this.currentDate.setDate(this.currentDate.getDate()-7),this.renderEmotionCalendar()}),i&&i.addEventListener("click",()=>{this.currentDate.setDate(this.currentDate.getDate()+7),this.renderEmotionCalendar()}),a&&a.addEventListener("click",()=>{this.currentDate=new Date,this.renderEmotionCalendar()}),o&&(o.addEventListener("change",()=>{const l=parseInt(o.value);l>=2020&&l<=2099?(this.currentDate.setFullYear(l),this.renderEmotionCalendar()):o.value=this.currentDate.getFullYear()}),o.addEventListener("keypress",l=>{l.key==="Enter"&&o.blur()})),r&&(r.addEventListener("change",()=>{const l=parseInt(r.value);l>=1&&l<=12?(this.currentDate.setMonth(l-1),this.renderEmotionCalendar()):r.value=this.currentDate.getMonth()+1}),r.addEventListener("keypress",l=>{l.key==="Enter"&&r.blur()})),n&&(n.addEventListener("change",()=>{const l=parseInt(n.value),h=new Date(this.currentDate.getFullYear(),this.currentDate.getMonth()+1,0).getDate();l>=1&&l<=h?(this.currentDate.setDate(l),this.renderEmotionCalendar()):n.value=this.currentDate.getDate()}),n.addEventListener("keypress",l=>{l.key==="Enter"&&n.blur()}));const c=this.container.querySelector("#assessment-questionnaire");c&&c.addEventListener("submit",l=>{l.preventDefault(),this.submitAssessment(c)});const d=this.container.querySelector("#clear-assessment-btn");d&&d.addEventListener("click",()=>{const l=this.container.querySelector("#assessment-questionnaire");l&&l.reset()});const g=this.container.querySelectorAll(".chart-toggle-btn");g.forEach(l=>{l.addEventListener("click",()=>{const h=l.dataset.mode;this.chartViewMode=h,g.forEach(v=>v.classList.remove("active")),l.classList.add("active"),this.renderEmotionChart()})}),this.container.addEventListener("click",l=>{if(l.target.classList.contains("delete-emotion-btn")){const h=l.target.dataset.id;this.deleteEmotionRecord(h)}});const p=this.container.querySelector("#calculate-score-btn");p&&p.addEventListener("click",()=>{this.calculateDepressionScore()});const f=this.container.querySelector("#reset-scale-btn");f&&f.addEventListener("click",()=>{const l=this.container.querySelector("#depression-scale-table");if(l){l.reset();const h=this.container.querySelector("#scale-result");h&&(h.style.display="none")}});const m=this.container.querySelector("#calculate-anxiety-score-btn");m&&m.addEventListener("click",()=>{this.calculateAnxietyScore()});const y=this.container.querySelector("#reset-anxiety-scale-btn");y&&y.addEventListener("click",()=>{const l=this.container.querySelector("#anxiety-scale-table");if(l){l.reset();const h=this.container.querySelector("#anxiety-scale-result");h&&(h.style.display="none")}});const b=this.container.querySelector("#submit-pain-score-btn");b&&b.addEventListener("click",()=>{this.submitPainScore()});const S=this.container.querySelector("#reset-pain-scale-btn");S&&S.addEventListener("click",()=>{const l=this.container.querySelector("#pain-scale-selector");if(l){l.reset();const h=this.container.querySelector("#pain-scale-result");h&&(h.style.display="none")}})}submitPainScore(){const e=this.container.querySelector("#pain-scale-selector");if(!e)return;const t=e.querySelector('input[name="pain-level"]:checked');if(!t){typeof Notification<"u"&&Notification.show?Notification.show("请选择一个疼痛等级 😊","warning"):alert("请选择一个疼痛等级");return}const s=parseInt(t.dataset.score),i=this.container.querySelector("#pain-scale-result"),a=this.container.querySelector("#pain-total-score"),o=this.container.querySelector("#pain-result-interpretation");if(i&&a&&o){a.textContent=s;let r="",n="";s===0?(r="✅ 无痛：孩子目前没有疼痛感，状态良好。",n="normal"):s<=2?(r="😊 有点痛：孩子感到轻微不适，可以通过安抚缓解。",n="normal"):s<=4?(r="⚠️ 轻微疼痛：孩子有明显的不适感，建议给予关注和安慰。",n="mild"):s<=6?(r="⚠️ 疼痛明显：孩子疼痛较为明显，建议采取适当的缓解措施。",n="moderate"):s<=8?(r="🚨 疼痛严重：孩子疼痛严重，建议立即采取止痛措施或就医。",n="severe"):(r="🚨 疼痛剧烈：孩子疼痛剧烈，请立即就医处理！",n="severe"),o.innerHTML=`<p class="interpretation-text ${n}">${r}</p>`,i.style.display="block",i.scrollIntoView({behavior:"smooth",block:"nearest"}),this.savePainScaleResult(s,r)}}savePainScaleResult(e,t){const s={id:Date.now().toString(),timestamp:Date.now(),date:new Date().toLocaleDateString("zh-CN"),time:new Date().toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}),score:e,interpretation:t},i=JSON.parse(localStorage.getItem("pain_scale_results")||"[]");i.unshift(s),localStorage.setItem("pain_scale_results",JSON.stringify(i))}calculateAnxietyScore(){const e=this.container.querySelector("#anxiety-scale-table");if(!e)return;const t=e.querySelectorAll('input[type="radio"]:checked');if(t.length<41){typeof Notification<"u"&&Notification.show?Notification.show("请完成所有题目后再计算得分 📝","warning"):alert("请完成所有题目后再计算得分");return}let s=0;const i={};t.forEach(l=>{const h=parseInt(l.name.replace("aq","")),v=parseInt(l.dataset.score);i[h]=v,s+=v});const a=[1,6,9,12,15,18,19,22,24,27,30,34,38].reduce((l,h)=>l+(i[h]||0),0),o=[5,7,14,21,23,28,33,35,37].reduce((l,h)=>l+(i[h]||0),0),r=[4,8,13,16,20,25,29,31].reduce((l,h)=>l+(i[h]||0),0),n=[3,10,26,32,39,40,41].reduce((l,h)=>l+(i[h]||0),0),c=[2,11,17,36].reduce((l,h)=>l+(i[h]||0),0),d=this.container.querySelector("#factor-panic"),g=this.container.querySelector("#factor-general"),p=this.container.querySelector("#factor-separation"),f=this.container.querySelector("#factor-social"),m=this.container.querySelector("#factor-school");d&&(d.textContent=a),g&&(g.textContent=o),p&&(p.textContent=r),f&&(f.textContent=n),m&&(m.textContent=c);const y=this.container.querySelector("#anxiety-scale-result"),b=this.container.querySelector("#anxiety-total-score"),S=this.container.querySelector("#anxiety-result-interpretation");if(y&&b&&S){b.textContent=s;let l="",h="";s<23?(l="✅ 正常范围：孩子的焦虑水平在正常范围内，没有明显的焦虑问题。",h="normal"):s<30?(l="⚠️ 轻度焦虑：孩子可能存在轻度焦虑倾向，建议关注并给予更多情感支持。",h="mild"):s<40?(l="⚠️ 中度焦虑：孩子的焦虑水平较高，建议寻求专业心理咨询师的帮助。",h="moderate"):(l="🚨 重度焦虑：孩子的焦虑问题严重，强烈建议立即寻求专业医生或心理治疗师的帮助。",h="severe");let v='<div class="factor-analysis"><h4>因子分析：</h4><ul>';a>=7&&(v+="<li>⚠️ 躯体化/惊恐因子分较高，可能存在惊恐障碍倾向</li>"),o>=9&&(v+="<li>⚠️ 广泛性焦虑因子分较高，可能存在广泛性焦虑倾向</li>"),r>=5&&(v+="<li>⚠️ 分离性焦虑因子分较高，可能存在分离焦虑倾向</li>"),n>=8&&(v+="<li>⚠️ 社交恐怖因子分较高，可能存在社交焦虑倾向</li>"),c>=3&&(v+="<li>⚠️ 学校恐怖因子分较高，可能存在学校焦虑倾向</li>"),a<7&&o<9&&r<5&&n<8&&c<3&&(v+="<li>✅ 各因子分均在正常范围内</li>"),v+="</ul></div>",S.innerHTML=`
        <p class="interpretation-text ${h}">${l}</p>
        ${v}
      `,y.style.display="block",y.scrollIntoView({behavior:"smooth",block:"nearest"}),this.saveAnxietyScaleResult(s,l,{panic:a,general:o,separation:r,social:n,school:c})}}saveAnxietyScaleResult(e,t,s){const i={id:Date.now().toString(),timestamp:Date.now(),date:new Date().toLocaleDateString("zh-CN"),time:new Date().toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}),score:e,interpretation:t,factors:s},a=JSON.parse(localStorage.getItem("anxiety_scale_results")||"[]");a.unshift(i),localStorage.setItem("anxiety_scale_results",JSON.stringify(a))}calculateDepressionScore(){const e=this.container.querySelector("#depression-scale-table");if(!e)return;e.querySelectorAll('input[type="radio"]');const t=e.querySelectorAll('input[type="radio"]:checked');if(t.length<18){typeof Notification<"u"&&Notification.show?Notification.show("请完成所有题目后再计算得分 📝","warning"):alert("请完成所有题目后再计算得分");return}let s=0;t.forEach(r=>{s+=parseInt(r.dataset.score)});const i=this.container.querySelector("#scale-result"),a=this.container.querySelector("#total-score"),o=this.container.querySelector("#result-interpretation");if(i&&a&&o){a.textContent=s;let r="",n="";s<=15?(r="✅ 正常范围：孩子的情绪状态良好，没有明显的抑郁倾向。",n="normal"):s<=20?(r="⚠️ 轻度抑郁：孩子可能存在轻度的情绪问题，建议关注并给予更多陪伴和支持。",n="mild"):s<=25?(r="⚠️ 中度抑郁：孩子的情绪问题较为明显，建议寻求专业心理咨询师的帮助。",n="moderate"):(r="🚨 重度抑郁：孩子的情绪问题严重，强烈建议立即寻求专业医生或心理治疗师的帮助。",n="severe"),o.innerHTML=`<p class="interpretation-text ${n}">${r}</p>`,i.style.display="block",i.scrollIntoView({behavior:"smooth",block:"nearest"}),this.saveDepressionScaleResult(s,r)}}saveDepressionScaleResult(e,t){const s={id:Date.now().toString(),timestamp:Date.now(),date:new Date().toLocaleDateString("zh-CN"),time:new Date().toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}),score:e,interpretation:t},i=JSON.parse(localStorage.getItem("depression_scale_results")||"[]");i.unshift(s),localStorage.setItem("depression_scale_results",JSON.stringify(i))}showAddEmotionDialog(){const e=document.createElement("div");e.className="modal-overlay",e.innerHTML=`
      <div class="modal emotion-dialog">
        <h3>记录今天的情绪</h3>
        <form id="emotion-form">
          <div class="form-group">
            <label>选择情绪:</label>
            <div class="emotion-options">
              <label class="emotion-option">
                <input type="radio" name="emotion" value="开心|😊" required>
                <span>😊 开心</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="兴奋|🤩">
                <span>🤩 兴奋</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="平静|😌">
                <span>😌 平静</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="难过|😢">
                <span>😢 难过</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="生气|😠">
                <span>😠 生气</span>
              </label>
              <label class="emotion-option">
                <input type="radio" name="emotion" value="害怕|😰">
                <span>😰 害怕</span>
              </label>
            </div>
          </div>
          <div class="form-group">
            <label>情绪强度:</label>
            <div class="star-rating">
              <span class="star" data-value="1">⭐</span>
              <span class="star" data-value="2">⭐</span>
              <span class="star" data-value="3">⭐</span>
              <span class="star" data-value="4">⭐</span>
              <span class="star" data-value="5">⭐</span>
            </div>
            <input type="hidden" name="intensity" value="3">
          </div>
          <div class="form-group">
            <label>备注 (可选):</label>
            <textarea name="note" rows="3" placeholder="今天发生了什么呢?"></textarea>
          </div>
          <div class="dialog-actions">
            <button type="submit" class="btn btn-primary">💾 保存</button>
            <button type="button" class="btn btn-secondary" id="cancel-emotion">❌ 取消</button>
          </div>
        </form>
      </div>
    `,document.body.appendChild(e);const t=e.querySelectorAll(".star"),s=e.querySelector('input[name="intensity"]');a(3),t.forEach(n=>{n.addEventListener("click",()=>{const c=parseInt(n.dataset.value);s.value=c,a(c),n.style.animation="none",setTimeout(()=>{n.style.animation=""},10)}),n.addEventListener("mouseenter",()=>{const c=parseInt(n.dataset.value);o(c)})}),e.querySelector(".star-rating").addEventListener("mouseleave",()=>{a(parseInt(s.value))});function a(n){t.forEach((c,d)=>{c.classList.remove("active","inactive","hover"),d<n?c.classList.add("active"):c.classList.add("inactive")})}function o(n){t.forEach((c,d)=>{c.classList.remove("hover"),d<n&&c.classList.add("hover")})}const r=e.querySelector("#emotion-form");r.addEventListener("submit",n=>{n.preventDefault();const c=new FormData(r),[d,g]=c.get("emotion").split("|"),p=parseInt(c.get("intensity")),f=c.get("note");this.saveEmotionRecord({emotion:d,emoji:g,intensity:p,note:f});const m=e.querySelector(".modal");m.style.animation="bounceOut 0.3s ease",setTimeout(()=>{document.body.removeChild(e)},300)}),e.querySelector("#cancel-emotion").addEventListener("click",()=>{const n=e.querySelector(".modal");n.style.animation="bounceOut 0.3s ease",setTimeout(()=>{document.body.removeChild(e)},300)}),e.addEventListener("click",n=>{if(n.target===e){const c=e.querySelector(".modal");c.style.animation="bounceOut 0.3s ease",setTimeout(()=>{document.body.removeChild(e)},300)}})}getEmotionRecords(){const e=localStorage.getItem("emotion_records");return e?JSON.parse(e):[]}saveEmotionRecord(e){const t=this.getEmotionRecords(),s=new Date,i={id:Date.now().toString(),...e,date:s.toLocaleDateString("zh-CN"),time:s.toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}),timestamp:s.getTime()};t.unshift(i),localStorage.setItem("emotion_records",JSON.stringify(t));const a=this.container.querySelector("#emotion-cards-grid");a&&(a.innerHTML=this.renderEmotionCards()),this.renderEmotionCalendar(),this.renderEmotionChart(),typeof Notification<"u"&&Notification.show&&Notification.show("情绪记录已保存! 💝","success")}deleteEmotionRecord(e){if(!confirm("确定要删除这条情绪记录吗?"))return;const s=this.getEmotionRecords().filter(a=>a.id!==e);localStorage.setItem("emotion_records",JSON.stringify(s));const i=this.container.querySelector("#emotion-cards-grid");i&&(i.innerHTML=this.renderEmotionCards()),this.renderEmotionCalendar(),this.renderEmotionChart()}renderEmotionChart(){const e=this.container.querySelector("#emotion-chart");if(!e)return;const t=window.devicePixelRatio||1,s=e.getBoundingClientRect();e.width=s.width*t,e.height=s.height*t;const i=e.getContext("2d");i.scale(t,t);const a=s.width,o=s.height,r=this.getEmotionRecords();let n=[];if(this.chartViewMode==="today"){const l=new Date().toLocaleDateString("zh-CN");n=r.filter(h=>h.date===l)}else{const l=new Date,h=new Date(l),v=l.getDay(),w=v===0?-6:1-v;h.setDate(l.getDate()+w),h.setHours(0,0,0,0);const k=new Date(h);k.setDate(h.getDate()+6),k.setHours(23,59,59,999),n=r.filter(E=>{if(E.note!=="来自首页今日心情")return!1;const x=new Date(E.timestamp);return x>=h&&x<=k})}if(n.length===0){i.fillStyle="#999",i.font='bold 18px "Microsoft YaHei", sans-serif',i.textAlign="center";const l=this.chartViewMode==="today"?"今天还没有情绪记录哦":"本周还没有情绪记录哦";i.fillText(l,a/2,o/2);return}const c={开心:5,兴奋:4.5,平静:3,害怕:2,生气:1.5,难过:1},g=[...n].sort((l,h)=>l.timestamp-h.timestamp).map(l=>({time:l.time,date:l.date,value:c[l.emotion]||3,emotion:l.emotion,emoji:l.emoji})),p={top:50,right:50,bottom:80,left:80},f=a-p.left-p.right,m=o-p.top-p.bottom;i.clearRect(0,0,a,o),i.fillStyle="#FFFFFF",i.fillRect(0,0,a,o),i.fillStyle="#5D4E6D",i.font='bold 20px "Microsoft YaHei", sans-serif',i.textAlign="center";const y=this.chartViewMode==="today"?"今日情绪变化":"本周情绪变化";i.fillText(y,a/2,30),i.strokeStyle="#E0E0E0",i.lineWidth=1,i.fillStyle="#666",i.font='bold 14px "Microsoft YaHei", sans-serif',i.textAlign="right",i.textBaseline="middle";const b=["难过","生气","害怕","平静","兴奋","开心"];[1,1.5,2,3,4.5,5].forEach((l,h)=>{const v=p.top+m-(l-1)/4*m;i.beginPath(),i.moveTo(p.left,v),i.lineTo(p.left+f,v),i.stroke(),i.fillText(b[h],p.left-15,v)}),i.strokeStyle="#333",i.lineWidth=2,i.beginPath(),i.moveTo(p.left,p.top+m),i.lineTo(p.left+f,p.top+m),i.stroke(),i.beginPath(),i.moveTo(p.left,p.top),i.lineTo(p.left,p.top+m),i.stroke(),i.fillStyle="#333",i.font='bold 14px "Microsoft YaHei", sans-serif',i.textAlign="center",i.textBaseline="top",i.fillText("时间",a/2,p.top+m+55),i.save(),i.translate(15,o/2),i.rotate(-Math.PI/2),i.textAlign="center",i.fillText("情绪",0,0),i.restore(),g.length>0&&(i.fillStyle="rgba(255, 105, 180, 0.1)",i.beginPath(),g.forEach((l,h)=>{const v=p.left+h/(g.length-1||1)*f,w=p.top+m-(l.value-1)/4*m;h===0&&i.moveTo(v,p.top+m),i.lineTo(v,w)}),i.lineTo(p.left+f,p.top+m),i.closePath(),i.fill(),i.strokeStyle="#FF69B4",i.lineWidth=3,i.lineCap="round",i.lineJoin="round",i.beginPath(),g.forEach((l,h)=>{const v=p.left+h/(g.length-1||1)*f,w=p.top+m-(l.value-1)/4*m;h===0?i.moveTo(v,w):i.lineTo(v,w)}),i.stroke(),g.forEach((l,h)=>{const v=p.left+h/(g.length-1||1)*f,w=p.top+m-(l.value-1)/4*m;i.fillStyle="#FFFFFF",i.beginPath(),i.arc(v,w,8,0,Math.PI*2),i.fill(),i.fillStyle="#FF69B4",i.beginPath(),i.arc(v,w,6,0,Math.PI*2),i.fill(),i.font="24px sans-serif",i.textAlign="center",i.textBaseline="bottom",i.fillText(l.emoji,v,w-12),i.font='11px "Microsoft YaHei", sans-serif',i.fillStyle="#666",i.textBaseline="top",i.save(),i.translate(v,p.top+m+10),i.rotate(-Math.PI/4),i.textAlign="right";let k;this.chartViewMode==="today"?k=l.time:k=l.date.split("/").slice(1).join("/"),i.fillText(k,0,0),i.restore()}))}renderEmotionCalendar(){const e=this.container.querySelector("#emotion-calendar"),t=this.container.querySelector("#year-input"),s=this.container.querySelector("#month-input"),i=this.container.querySelector("#day-input");if(!e)return;const a=this.getEmotionRecords(),o=this.currentDate.getFullYear(),r=this.currentDate.getMonth(),n=this.currentDate.getDate();t&&(t.value=o),s&&(s.value=r+1),i&&(i.value=n);const c=this.currentDate.getDay(),d=c===0?-6:1-c,g=[],f=new Date().toLocaleDateString("zh-CN");for(let m=0;m<7;m++){const y=new Date(this.currentDate);y.setDate(this.currentDate.getDate()+d+m);const b=y.toLocaleDateString("zh-CN"),S=a.filter(v=>v.date===b),l=S.find(v=>v.note==="来自首页今日心情"),h=l?[l]:[];g.push({day:y.getDate(),date:b,weekday:["日","一","二","三","四","五","六"][y.getDay()],isToday:b===f,displayRecords:h,allRecords:S})}e.innerHTML=`
      <div class="week-calendar">
        ${g.map(m=>`
          <div class="week-day ${m.isToday?"today":""} ${m.allRecords.length>0?"has-records":""}" 
               data-date="${m.date}"
               title="${m.date}${m.allRecords.length>0?`
点击查看 `+m.allRecords.length+" 条情绪记录":""}">
            <div class="week-day-header">
              <div class="weekday-label">周${m.weekday}</div>
              <div class="day-number">${m.day}</div>
            </div>
            <div class="day-emotions">
              ${m.displayRecords.length>0?`<span class="day-emoji">${m.displayRecords[0].emoji}</span>`:'<span class="no-emotion">-</span>'}
            </div>
          </div>
        `).join("")}
      </div>
    `,e.querySelectorAll(".week-day.has-records").forEach(m=>{m.addEventListener("click",()=>{const y=m.dataset.date;this.showDayEmotions(y)})})}showDayEmotions(e){const t=this.getEmotionRecords().filter(i=>i.date===e);if(t.length===0)return;const s=document.createElement("div");s.className="modal-overlay",s.innerHTML=`
      <div class="modal day-emotions-modal">
        <h3>${e} 的情绪记录</h3>
        <div class="day-emotions-list">
          ${t.map(i=>`
            <div class="emotion-detail-card">
              <div class="emotion-header">
                <span class="emotion-emoji-large">${i.emoji}</span>
                <div class="emotion-info">
                  <span class="emotion-name">${i.emotion}</span>
                  <span class="emotion-time">${i.time}</span>
                </div>
              </div>
              <div class="emotion-intensity">
                ${this.renderIntensityStars(i.intensity)}
              </div>
              ${i.note?`<p class="emotion-note">${i.note}</p>`:""}
            </div>
          `).join("")}
        </div>
        <div class="dialog-actions">
          <button class="btn btn-secondary" id="close-day-emotions">关闭</button>
        </div>
      </div>
    `,document.body.appendChild(s),s.querySelector("#close-day-emotions").addEventListener("click",()=>{document.body.removeChild(s)}),s.addEventListener("click",i=>{i.target===s&&document.body.removeChild(s)})}submitAssessment(e){const t=new FormData(e),s={id:Date.now().toString(),timestamp:Date.now(),date:new Date().toLocaleDateString("zh-CN"),answers:{}};for(let[a,o]of t.entries())s.answers[a]||(s.answers[a]=[]),s.answers[a].push(o);const i=JSON.parse(localStorage.getItem("assessments")||"[]");i.unshift(s),localStorage.setItem("assessments",JSON.stringify(i)),typeof Notification<"u"&&Notification.show&&Notification.show("评估已提交! 感谢你的配合 🎉","success"),e.reset()}destroy(){this.container&&(this.container.innerHTML="")}};window.ClinicalPage=ee;let te=class{constructor(e,t={}){this.container=e,this.params=t,this.completedTasks=this.loadCompletedTasks(),this.messages=this.loadMessages()}loadCompletedTasks(){try{const e=localStorage.getItem("family_completed_tasks");return e?JSON.parse(e):[]}catch(e){return console.error("加载任务数据失败:",e),[]}}saveCompletedTasks(){try{localStorage.setItem("family_completed_tasks",JSON.stringify(this.completedTasks))}catch(e){console.error("保存任务数据失败:",e)}}loadMessages(){try{const e=localStorage.getItem("family_messages");return e?JSON.parse(e):this.getDefaultMessages()}catch(e){return console.error("加载消息失败:",e),this.getDefaultMessages()}}saveMessages(){try{localStorage.setItem("family_messages",JSON.stringify(this.messages))}catch(e){console.error("保存消息失败:",e)}}getDefaultMessages(){return[{id:1,from:"李医生",subject:"关于孩子的情绪变化",preview:"您好,根据您的描述,孩子最近的情绪波动是正常的...",content:`您好,根据您的描述,孩子最近的情绪波动是正常的。在医疗环境中,儿童出现焦虑、恐惧等情绪是很常见的反应。建议您:

1. 保持耐心和理解,给予孩子足够的安全感
2. 通过绘画、游戏等方式帮助孩子表达情绪
3. 建立规律的作息,保持日常活动的稳定性
4. 如有需要,可以预约心理咨询

祝孩子早日康复!`,date:"2024-02-10 14:30",unread:!0,avatar:"👨‍⚕️"},{id:2,from:"王护士",subject:"明天的检查安排",preview:"明天上午9点需要做常规检查,请提前做好准备...",content:`明天上午9点需要做常规检查,请提前做好准备:

1. 早上空腹,不要进食
2. 穿着宽松舒适的衣服
3. 提前15分钟到达
4. 带上孩子喜欢的玩具或绘本

如有任何问题,请随时联系我们。`,date:"2024-02-09 16:45",unread:!1,avatar:"👩‍⚕️"},{id:3,from:"心理咨询师",subject:"绘画作品分析反馈",preview:"孩子的画作显示出积极的情绪变化,这是很好的信号...",content:`孩子的画作显示出积极的情绪变化,这是很好的信号!

从最近的作品中可以看到:
- 色彩运用更加丰富明亮
- 画面构图更加完整
- 出现了更多积极的元素(太阳、花朵、笑脸等)

这说明艺术疗法对孩子产生了积极影响。建议继续保持每天的创作习惯,让孩子通过艺术自由表达内心感受。`,date:"2024-02-08 10:20",unread:!1,avatar:"👨‍🏫"}]}render(){this.container.innerHTML=`
      <div class="family-page">
        <div class="page-header">
          <h1>👨‍👩‍👧 家庭延伸</h1>
          <p class="page-subtitle">在家中继续情绪疗愈之旅</p>
        </div>

        <!-- 家庭疗愈任务部分 -->
        <section class="healing-tasks-section">
          <h2>家庭疗愈任务</h2>
          <p class="section-description">每天完成一个小任务,帮助孩子在家中继续情绪疗愈</p>
          <div class="tasks-progress">
            <span class="progress-text">已完成: ${this.completedTasks.length} 个任务</span>
          </div>
          
          <div class="tasks-list" id="tasks-list">
            ${this.renderHealingTasks()}
          </div>
        </section>

        <!-- 育儿指南部分 -->
        <section class="parenting-guide-section">
          <h2>育儿指南</h2>
          <p class="section-description">专业的育儿知识和心理支持建议</p>
          
          <div class="guide-content">
            <div class="guide-articles">
              <h3>精选文章</h3>
              ${this.renderArticles()}
            </div>
            
            <div class="guide-videos">
              <h3>视频教程</h3>
              ${this.renderGuideVideos()}
            </div>
          </div>
        </section>

        <!-- 安全沟通区部分 -->
        <section class="communication-section">
          <h2>安全沟通区</h2>
          <p class="section-description">与医护人员安全私密地交流,获得专业指导</p>
          
          <div class="communication-area">
            ${this.renderMessageForm()}
            ${this.renderMessages()}
          </div>
        </section>
      </div>
    `,this.bindEvents()}bindEvents(){this.container.querySelectorAll(".task-action-btn").forEach(o=>{o.addEventListener("click",r=>{const n=parseInt(r.target.dataset.taskId);this.handleTaskAction(n)})}),this.container.querySelectorAll(".article-read-btn").forEach(o=>{o.addEventListener("click",r=>{const n=parseInt(r.target.dataset.articleId);this.showArticleModal(n)})}),this.container.querySelectorAll(".video-play-btn").forEach(o=>{o.addEventListener("click",r=>{const n=parseInt(r.target.dataset.videoId);this.showVideoModal(n)})});const i=this.container.querySelector(".message-form");i&&i.addEventListener("submit",o=>{o.preventDefault(),this.handleSendMessage()}),this.container.querySelectorAll(".message-item").forEach(o=>{o.addEventListener("click",r=>{const n=parseInt(r.currentTarget.dataset.messageId);this.showMessageModal(n)})})}renderHealingTasks(){return[{id:1,title:'画一幅"我的家"',description:"用画笔画出你心中温暖的家,可以加上家人、宠物和你喜欢的东西",difficulty:"简单",duration:"20分钟",icon:"🎨",status:"available"},{id:2,title:"讲一个勇敢的故事",description:"给爸爸妈妈讲一个关于勇敢的故事,可以是你自己的经历",difficulty:"简单",duration:"15分钟",icon:"📖",status:"available"},{id:3,title:"制作感恩卡片",description:"为医生护士或家人制作一张感恩卡片,表达你的感谢",difficulty:"中等",duration:"30分钟",icon:"💌",status:this.completedTasks.length>=2?"available":"locked"},{id:4,title:"情绪日记",description:"记录今天的心情,可以用画画或文字的方式",difficulty:"简单",duration:"10分钟",icon:"📝",status:"available"},{id:5,title:"放松小练习",description:"跟着视频学习深呼吸和放松技巧",difficulty:"简单",duration:"10分钟",icon:"🧘",status:"available"}].map(t=>{const s=this.completedTasks.includes(t.id),i=t.status==="locked";return`
        <div class="task-card ${s?"completed":""} ${i?"locked":""}">
          <div class="task-icon">${t.icon}</div>
          <div class="task-content">
            <h3 class="task-title">${t.title}</h3>
            <p class="task-description">${t.description}</p>
            <div class="task-meta">
              <span class="task-difficulty">
                <span class="meta-icon">📊</span>
                ${t.difficulty}
              </span>
              <span class="task-duration">
                <span class="meta-icon">⏱️</span>
                ${t.duration}
              </span>
            </div>
          </div>
          <button 
            class="task-action-btn" 
            data-task-id="${t.id}"
            ${i?"disabled":""}
          >
            ${i?"🔒 未解锁":s?"✅ 已完成":"开始任务"}
          </button>
        </div>
      `}).join("")}handleTaskAction(e){this.completedTasks.includes(e)?(this.completedTasks=this.completedTasks.filter(t=>t!==e),this.showNotification("任务已标记为未完成","info")):(this.completedTasks.push(e),this.showNotification("恭喜完成任务! 🎉","success")),this.saveCompletedTasks(),this.render()}renderArticles(){return`
      <div class="articles-list">
        ${[{id:1,title:"如何帮助孩子克服就医恐惧",author:"儿童心理专家 李医生",date:"2024-02-10",cover:"📚",excerpt:"了解孩子恐惧的根源,用正确的方法引导和安抚...",content:`
          <h3>如何帮助孩子克服就医恐惧</h3>
          <p class="article-meta">作者: 儿童心理专家 李医生 | 发布时间: 2024-02-10</p>
          
          <h4>一、理解孩子的恐惧</h4>
          <p>儿童对医疗环境的恐惧是正常的心理反应。主要原因包括:</p>
          <ul>
            <li>陌生的环境和设备</li>
            <li>对疼痛的担忧</li>
            <li>与父母分离的焦虑</li>
            <li>失去控制感</li>
          </ul>

          <h4>二、有效的应对策略</h4>
          <p><strong>1. 提前准备</strong></p>
          <ul>
            <li>用简单的语言解释即将发生的事情</li>
            <li>通过绘本、视频等方式让孩子熟悉医疗场景</li>
            <li>进行角色扮演游戏,让孩子当"小医生"</li>
          </ul>

          <p><strong>2. 情绪支持</strong></p>
          <ul>
            <li>认可孩子的感受,不要否定或忽视</li>
            <li>保持冷静,给予安全感</li>
            <li>允许孩子带上喜欢的玩具或物品</li>
          </ul>

          <p><strong>3. 积极强化</strong></p>
          <ul>
            <li>表扬孩子的勇敢行为</li>
            <li>就医后给予适当的奖励</li>
            <li>分享积极的就医经历</li>
          </ul>

          <h4>三、艺术疗法的应用</h4>
          <p>绘画和手工活动可以帮助孩子:</p>
          <ul>
            <li>表达内心的恐惧和焦虑</li>
            <li>建立对医疗过程的掌控感</li>
            <li>转移注意力,减轻紧张情绪</li>
          </ul>

          <p class="article-conclusion">记住,每个孩子都是独特的,需要根据孩子的年龄和性格特点选择合适的方法。如果孩子的恐惧持续严重,建议寻求专业心理咨询师的帮助。</p>
        `},{id:2,title:"艺术疗法在儿童情绪管理中的应用",author:"艺术治疗师 王老师",date:"2024-02-08",cover:"🎨",excerpt:"通过绘画、手工等艺术活动,帮助孩子表达情绪...",content:`
          <h3>艺术疗法在儿童情绪管理中的应用</h3>
          <p class="article-meta">作者: 艺术治疗师 王老师 | 发布时间: 2024-02-08</p>
          
          <h4>什么是艺术疗法?</h4>
          <p>艺术疗法是一种通过创作艺术作品来表达情感、探索内心世界的心理治疗方法。对于儿童来说,艺术创作是一种自然而有效的情绪表达方式。</p>

          <h4>艺术疗法的优势</h4>
          <ul>
            <li><strong>非语言表达:</strong> 适合语言表达能力有限的儿童</li>
            <li><strong>安全的宣泄:</strong> 提供安全的情绪释放渠道</li>
            <li><strong>增强自信:</strong> 完成作品带来成就感</li>
            <li><strong>促进沟通:</strong> 作品成为与他人交流的桥梁</li>
          </ul>

          <h4>常用的艺术疗法技巧</h4>
          <p><strong>1. 自由绘画</strong></p>
          <p>让孩子随意画出心中所想,不加任何限制和评判。</p>

          <p><strong>2. 情绪色彩</strong></p>
          <p>用不同颜色代表不同情绪,帮助孩子识别和表达感受。</p>

          <p><strong>3. 故事创作</strong></p>
          <p>通过画面讲述故事,表达内心的想法和经历。</p>

          <p><strong>4. 拼贴艺术</strong></p>
          <p>使用各种材料进行拼贴,培养创造力和专注力。</p>

          <h4>家长如何支持</h4>
          <ul>
            <li>提供丰富的艺术材料</li>
            <li>创造安静舒适的创作环境</li>
            <li>不要过度解读或评判作品</li>
            <li>鼓励孩子分享创作过程和感受</li>
            <li>保存孩子的作品,建立成长档案</li>
          </ul>

          <p class="article-conclusion">艺术疗法不需要专业的绘画技巧,重要的是创作过程本身。让我们用艺术的力量,帮助孩子建立健康的情绪管理能力!</p>
        `},{id:3,title:"住院期间如何陪伴孩子",author:"护理专家 张护士",date:"2024-02-05",cover:"❤️",excerpt:"给家长的实用建议,让孩子在医院也能感到安心...",content:`
          <h3>住院期间如何陪伴孩子</h3>
          <p class="article-meta">作者: 护理专家 张护士 | 发布时间: 2024-02-05</p>
          
          <h4>建立安全感</h4>
          <p><strong>1. 保持陪伴</strong></p>
          <ul>
            <li>尽可能多地陪在孩子身边</li>
            <li>如需离开,提前告知并说明返回时间</li>
            <li>保持承诺,建立信任</li>
          </ul>

          <p><strong>2. 维持日常习惯</strong></p>
          <ul>
            <li>保持规律的作息时间</li>
            <li>继续睡前故事等日常仪式</li>
            <li>带上孩子熟悉的物品</li>
          </ul>

          <h4>情绪支持技巧</h4>
          <p><strong>1. 倾听和理解</strong></p>
          <ul>
            <li>认真倾听孩子的感受</li>
            <li>用简单的语言确认情绪</li>
            <li>避免说"不要哭"等否定性话语</li>
          </ul>

          <p><strong>2. 提供选择</strong></p>
          <ul>
            <li>在可能的范围内给予选择权</li>
            <li>例如:选择打针的手臂、选择餐食等</li>
            <li>增强孩子的控制感</li>
          </ul>

          <h4>丰富住院生活</h4>
          <p><strong>1. 娱乐活动</strong></p>
          <ul>
            <li>准备绘本、玩具、平板电脑等</li>
            <li>进行简单的手工活动</li>
            <li>观看适合的动画片或视频</li>
          </ul>

          <p><strong>2. 社交互动</strong></p>
          <ul>
            <li>与病房其他小朋友交流</li>
            <li>通过视频与家人朋友联系</li>
            <li>参与医院组织的活动</li>
          </ul>

          <h4>照顾好自己</h4>
          <p>家长也需要关注自己的身心健康:</p>
          <ul>
            <li>保证充足的休息</li>
            <li>寻求家人朋友的支持</li>
            <li>必要时寻求专业心理咨询</li>
            <li>保持积极乐观的态度</li>
          </ul>

          <p class="article-conclusion">记住,您的情绪状态会直接影响孩子。保持冷静和乐观,是给孩子最好的支持!</p>
        `}].map(t=>`
          <div class="article-card">
            <div class="article-cover">${t.cover}</div>
            <div class="article-info">
              <h4 class="article-title">${t.title}</h4>
              <p class="article-excerpt">${t.excerpt}</p>
              <div class="article-meta">
                <span class="article-author">${t.author}</span>
                <span class="article-date">${t.date}</span>
              </div>
              <button class="article-read-btn" data-article-id="${t.id}">阅读全文</button>
            </div>
          </div>
        `).join("")}
      </div>
    `}showArticleModal(e){const s=[{id:1,title:"如何帮助孩子克服就医恐惧",author:"儿童心理专家 李医生",date:"2024-02-10",cover:"📚",excerpt:"了解孩子恐惧的根源,用正确的方法引导和安抚...",content:`
          <h3>如何帮助孩子克服就医恐惧</h3>
          <p class="article-meta">作者: 儿童心理专家 李医生 | 发布时间: 2024-02-10</p>
          
          <h4>一、理解孩子的恐惧</h4>
          <p>儿童对医疗环境的恐惧是正常的心理反应。主要原因包括:</p>
          <ul>
            <li>陌生的环境和设备</li>
            <li>对疼痛的担忧</li>
            <li>与父母分离的焦虑</li>
            <li>失去控制感</li>
          </ul>

          <h4>二、有效的应对策略</h4>
          <p><strong>1. 提前准备</strong></p>
          <ul>
            <li>用简单的语言解释即将发生的事情</li>
            <li>通过绘本、视频等方式让孩子熟悉医疗场景</li>
            <li>进行角色扮演游戏,让孩子当"小医生"</li>
          </ul>

          <p><strong>2. 情绪支持</strong></p>
          <ul>
            <li>认可孩子的感受,不要否定或忽视</li>
            <li>保持冷静,给予安全感</li>
            <li>允许孩子带上喜欢的玩具或物品</li>
          </ul>

          <p><strong>3. 积极强化</strong></p>
          <ul>
            <li>表扬孩子的勇敢行为</li>
            <li>就医后给予适当的奖励</li>
            <li>分享积极的就医经历</li>
          </ul>

          <h4>三、艺术疗法的应用</h4>
          <p>绘画和手工活动可以帮助孩子:</p>
          <ul>
            <li>表达内心的恐惧和焦虑</li>
            <li>建立对医疗过程的掌控感</li>
            <li>转移注意力,减轻紧张情绪</li>
          </ul>

          <p class="article-conclusion">记住,每个孩子都是独特的,需要根据孩子的年龄和性格特点选择合适的方法。如果孩子的恐惧持续严重,建议寻求专业心理咨询师的帮助。</p>
        `},{id:2,title:"艺术疗法在儿童情绪管理中的应用",author:"艺术治疗师 王老师",date:"2024-02-08",cover:"🎨",excerpt:"通过绘画、手工等艺术活动,帮助孩子表达情绪...",content:`
          <h3>艺术疗法在儿童情绪管理中的应用</h3>
          <p class="article-meta">作者: 艺术治疗师 王老师 | 发布时间: 2024-02-08</p>
          
          <h4>什么是艺术疗法?</h4>
          <p>艺术疗法是一种通过创作艺术作品来表达情感、探索内心世界的心理治疗方法。对于儿童来说,艺术创作是一种自然而有效的情绪表达方式。</p>

          <h4>艺术疗法的优势</h4>
          <ul>
            <li><strong>非语言表达:</strong> 适合语言表达能力有限的儿童</li>
            <li><strong>安全的宣泄:</strong> 提供安全的情绪释放渠道</li>
            <li><strong>增强自信:</strong> 完成作品带来成就感</li>
            <li><strong>促进沟通:</strong> 作品成为与他人交流的桥梁</li>
          </ul>

          <h4>常用的艺术疗法技巧</h4>
          <p><strong>1. 自由绘画</strong></p>
          <p>让孩子随意画出心中所想,不加任何限制和评判。</p>

          <p><strong>2. 情绪色彩</strong></p>
          <p>用不同颜色代表不同情绪,帮助孩子识别和表达感受。</p>

          <p><strong>3. 故事创作</strong></p>
          <p>通过画面讲述故事,表达内心的想法和经历。</p>

          <p><strong>4. 拼贴艺术</strong></p>
          <p>使用各种材料进行拼贴,培养创造力和专注力。</p>

          <h4>家长如何支持</h4>
          <ul>
            <li>提供丰富的艺术材料</li>
            <li>创造安静舒适的创作环境</li>
            <li>不要过度解读或评判作品</li>
            <li>鼓励孩子分享创作过程和感受</li>
            <li>保存孩子的作品,建立成长档案</li>
          </ul>

          <p class="article-conclusion">艺术疗法不需要专业的绘画技巧,重要的是创作过程本身。让我们用艺术的力量,帮助孩子建立健康的情绪管理能力!</p>
        `},{id:3,title:"住院期间如何陪伴孩子",author:"护理专家 张护士",date:"2024-02-05",cover:"❤️",excerpt:"给家长的实用建议,让孩子在医院也能感到安心...",content:`
          <h3>住院期间如何陪伴孩子</h3>
          <p class="article-meta">作者: 护理专家 张护士 | 发布时间: 2024-02-05</p>
          
          <h4>建立安全感</h4>
          <p><strong>1. 保持陪伴</strong></p>
          <ul>
            <li>尽可能多地陪在孩子身边</li>
            <li>如需离开,提前告知并说明返回时间</li>
            <li>保持承诺,建立信任</li>
          </ul>

          <p><strong>2. 维持日常习惯</strong></p>
          <ul>
            <li>保持规律的作息时间</li>
            <li>继续睡前故事等日常仪式</li>
            <li>带上孩子熟悉的物品</li>
          </ul>

          <h4>情绪支持技巧</h4>
          <p><strong>1. 倾听和理解</strong></p>
          <ul>
            <li>认真倾听孩子的感受</li>
            <li>用简单的语言确认情绪</li>
            <li>避免说"不要哭"等否定性话语</li>
          </ul>

          <p><strong>2. 提供选择</strong></p>
          <ul>
            <li>在可能的范围内给予选择权</li>
            <li>例如:选择打针的手臂、选择餐食等</li>
            <li>增强孩子的控制感</li>
          </ul>

          <h4>丰富住院生活</h4>
          <p><strong>1. 娱乐活动</strong></p>
          <ul>
            <li>准备绘本、玩具、平板电脑等</li>
            <li>进行简单的手工活动</li>
            <li>观看适合的动画片或视频</li>
          </ul>

          <p><strong>2. 社交互动</strong></p>
          <ul>
            <li>与病房其他小朋友交流</li>
            <li>通过视频与家人朋友联系</li>
            <li>参与医院组织的活动</li>
          </ul>

          <h4>照顾好自己</h4>
          <p>家长也需要关注自己的身心健康:</p>
          <ul>
            <li>保证充足的休息</li>
            <li>寻求家人朋友的支持</li>
            <li>必要时寻求专业心理咨询</li>
            <li>保持积极乐观的态度</li>
          </ul>

          <p class="article-conclusion">记住,您的情绪状态会直接影响孩子。保持冷静和乐观,是给孩子最好的支持!</p>
        `}].find(i=>i.id===e);s&&this.showModal(`
      <div class="article-modal-content">
        ${s.content}
      </div>
    `,"关闭")}renderGuideVideos(){return`
      <div class="videos-list">
        ${[{id:1,title:"亲子沟通技巧",duration:"12:30",thumbnail:"🎬",views:"1.2k",description:"学习如何与孩子进行有效沟通,建立良好的亲子关系。"},{id:2,title:"儿童情绪识别指南",duration:"15:45",thumbnail:"🎬",views:"856",description:"帮助家长识别和理解孩子的各种情绪表现。"},{id:3,title:"如何建立安全感",duration:"10:20",thumbnail:"🎬",views:"2.1k",description:"通过日常互动帮助孩子建立稳定的安全感。"}].map(t=>`
          <div class="video-card">
            <div class="video-thumbnail">${t.thumbnail}</div>
            <div class="video-info">
              <h4 class="video-title">${t.title}</h4>
              <p class="video-description">${t.description}</p>
              <div class="video-meta">
                <span class="video-duration">⏱️ ${t.duration}</span>
                <span class="video-views">👁️ ${t.views}</span>
              </div>
              <button class="video-play-btn" data-video-id="${t.id}">播放视频</button>
            </div>
          </div>
        `).join("")}
      </div>
    `}showVideoModal(e){const s=[{id:1,title:"亲子沟通技巧",description:"学习如何与孩子进行有效沟通,建立良好的亲子关系。"},{id:2,title:"儿童情绪识别指南",description:"帮助家长识别和理解孩子的各种情绪表现。"},{id:3,title:"如何建立安全感",description:"通过日常互动帮助孩子建立稳定的安全感。"}].find(i=>i.id===e);s&&this.showModal(`
      <div class="video-modal-content">
        <h3>${s.title}</h3>
        <p>${s.description}</p>
        <div class="video-placeholder">
          <div class="video-icon">🎬</div>
          <p>视频播放功能即将推出</p>
          <p class="video-tip">未来将集成真实的教学视频内容</p>
        </div>
      </div>
    `,"关闭")}renderMessageForm(){return`
      <div class="message-form-container">
        <h3>发送消息</h3>
        <form class="message-form">
          <div class="form-group">
            <label for="message-subject">主题</label>
            <input 
              type="text" 
              id="message-subject" 
              class="form-input"
              placeholder="请输入消息主题"
              required
            >
          </div>
          <div class="form-group">
            <label for="message-content">内容</label>
            <textarea 
              id="message-content" 
              class="form-textarea"
              rows="5"
              placeholder="在这里写下你想咨询的问题或想说的话..."
              required
            ></textarea>
          </div>
          <button type="submit" class="btn btn-primary">
            发送消息
          </button>
        </form>
      </div>
    `}handleSendMessage(){const e=this.container.querySelector("#message-subject"),t=this.container.querySelector("#message-content"),s=e.value.trim(),i=t.value.trim();if(!s||!i){this.showNotification("请填写完整的消息内容","warning");return}const a={id:Date.now(),from:"我",subject:s,preview:i.substring(0,50)+(i.length>50?"...":""),content:i,date:new Date().toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}),unread:!1,avatar:"👤",isSent:!0};this.messages.unshift(a),this.saveMessages(),e.value="",t.value="",this.showNotification("消息发送成功! 医护人员会尽快回复 📨","success"),this.render()}renderMessages(){return`
      <div class="messages-container">
        <h3>消息记录</h3>
        <div class="messages-list">
          ${this.messages.map(e=>`
            <div class="message-item ${e.unread?"unread":""} ${e.isSent?"sent":""}" data-message-id="${e.id}">
              <div class="message-avatar">${e.avatar}</div>
              <div class="message-content">
                <div class="message-header">
                  <span class="message-from">${e.from}</span>
                  <span class="message-date">${e.date}</span>
                </div>
                <h4 class="message-subject">${e.subject}</h4>
                <p class="message-preview">${e.preview}</p>
              </div>
              ${e.unread?'<span class="unread-badge">新</span>':""}
            </div>
          `).join("")}
        </div>
      </div>
    `}showMessageModal(e){const t=this.messages.find(i=>i.id===e);if(!t)return;t.unread&&(t.unread=!1,this.saveMessages()),this.showModal(`
      <div class="message-detail">
        <div class="message-detail-header">
          <div class="message-detail-avatar">${t.avatar}</div>
          <div class="message-detail-info">
            <h3>${t.subject}</h3>
            <p class="message-detail-meta">
              <span>来自: ${t.from}</span>
              <span>${t.date}</span>
            </p>
          </div>
        </div>
        <div class="message-detail-content">
          ${t.content.split(`
`).map(i=>`<p>${i}</p>`).join("")}
        </div>
      </div>
    `,"关闭");const s=this.container.querySelector(".messages-list");s&&(s.innerHTML=this.messages.map(a=>`
        <div class="message-item ${a.unread?"unread":""} ${a.isSent?"sent":""}" data-message-id="${a.id}">
          <div class="message-avatar">${a.avatar}</div>
          <div class="message-content">
            <div class="message-header">
              <span class="message-from">${a.from}</span>
              <span class="message-date">${a.date}</span>
            </div>
            <h4 class="message-subject">${a.subject}</h4>
            <p class="message-preview">${a.preview}</p>
          </div>
          ${a.unread?'<span class="unread-badge">新</span>':""}
        </div>
      `).join(""),s.querySelectorAll(".message-item").forEach(a=>{a.addEventListener("click",o=>{const r=parseInt(o.currentTarget.dataset.messageId);this.showMessageModal(r)})}))}showModal(e,t="关闭"){const s=document.createElement("div");s.className="modal-overlay",s.innerHTML=`
      <div class="modal">
        <button class="modal-close" aria-label="关闭">&times;</button>
        <div class="modal-body">
          ${e}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary modal-close-btn">${t}</button>
        </div>
      </div>
    `,document.body.appendChild(s),s.querySelectorAll(".modal-close, .modal-close-btn").forEach(a=>{a.addEventListener("click",()=>{s.remove()})}),s.addEventListener("click",a=>{a.target===s&&s.remove()})}showNotification(e,t="info"){window.NotificationManager?window.NotificationManager.show(e,t):alert(e)}destroy(){this.container&&(this.container.innerHTML="")}};window.FamilyPage=te;class se{constructor(){this.routes=new Map,this.currentPage=null,this.currentPath=null,this.container=null}init(){if(console.log("路由器初始化中..."),this.container=document.getElementById("main-content"),!this.container){console.error("找不到主内容容器 #main-content");return}window.addEventListener("popstate",t=>{var a,o;const s=((a=t.state)==null?void 0:a.path)||"/",i=((o=t.state)==null?void 0:o.params)||{};this.navigate(s,i,!1)}),document.addEventListener("click",t=>{const s=t.target.closest("[data-route]");if(s){t.preventDefault();const i=s.getAttribute("data-route");this.navigate(i)}});const e=window.location.pathname==="/"||window.location.pathname==="/index.html"?"/":window.location.pathname;this.navigate(e,{},!1),console.log("路由器初始化完成!")}register(e,t){if(!e||typeof e!="string"){console.error("路由路径必须是字符串");return}if(!t){console.error("页面组件不能为空");return}this.routes.set(e,t),console.log(`路由已注册: ${e}`)}navigate(e,t={},s=!0){if(console.log(`导航到: ${e}`,t),!this.routes.has(e)&&(console.warn(`路由不存在: ${e}, 导航到首页`),e="/",!this.routes.has(e))){console.error("首页路由未注册!");return}if(this.currentPage&&typeof this.currentPage.destroy=="function"&&this.currentPage.destroy(),this.container){const a=e==="/"&&this.currentPath===null,o=this.container.querySelector(".home-page");(!a||!o)&&(this.container.innerHTML="")}const i=this.routes.get(e);try{if(typeof i=="function"&&(i.prototype&&i.prototype.constructor===i?(this.currentPage=new i(this.container,t),typeof this.currentPage.render=="function"&&this.currentPage.render()):this.currentPage=i(this.container,t)),this.currentPath=e,s){const a={path:e,params:t},o=this._getPageTitle(e);window.history.pushState(a,o,e),document.title=o}typeof EventBus<"u"&&EventBus.emit("route:changed",{path:e,params:t}),console.log(`页面已加载: ${e}`)}catch(a){console.error(`加载页面失败: ${e}`,a),e!=="/"&&this.navigate("/",{},s)}}back(){window.history.back()}forward(){window.history.forward()}getCurrentRoute(){var e;return{path:this.currentPath,params:((e=window.history.state)==null?void 0:e.params)||{}}}_getPageTitle(e){return{"/":"童心陪诊 - 首页","/gallery":"童心陪诊 - 画册导读","/drawing-board":"童心陪诊 - 绘画板","/portfolio":"童心陪诊 - 作品集","/clinical":"童心陪诊 - 临床支持","/family":"童心陪诊 - 家庭延伸"}[e]||"童心陪诊"}}const ie=new se;window.router=ie;function ae(){const u=CompatibilityCheck.checkAll();return CompatibilityCheck.logCompatibilityInfo(),CompatibilityCheck.showResults(u)}async function oe(){if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1"))try{const u=await navigator.serviceWorker.register("/service-worker.js");console.log("Service Worker 注册成功:",u.scope),u.addEventListener("updatefound",()=>{const e=u.installing;console.log("发现新的 Service Worker"),e.addEventListener("statechange",()=>{e.state==="activated"&&console.log("新的 Service Worker 已激活")})})}catch(u){console.error("Service Worker 注册失败:",u)}else console.log("当前环境不支持 Service Worker (需要 HTTPS 或 localhost)")}document.addEventListener("DOMContentLoaded",async()=>{if(console.log("童心陪诊应用启动中..."),oe(),!!ae()){try{await Privacy.checkAndShow()}catch(u){console.error("隐私说明显示失败:",u)}typeof router<"u"?(router.register("/",HomePage),router.register("/gallery",GalleryPage),router.register("/drawing-board",DrawingBoardPage),typeof PortfolioPage<"u"&&router.register("/portfolio",PortfolioPage),typeof ClinicalPage<"u"&&router.register("/clinical",ClinicalPage),typeof FamilyPage<"u"&&router.register("/family",FamilyPage),router.init()):console.error("路由器未定义!"),console.log("童心陪诊应用已启动!")}});
//# sourceMappingURL=index-BDlEDpR3.js.map
