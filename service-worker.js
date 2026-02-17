/**
 * Service Worker - 缓存静态资源以提高性能
 */

const CACHE_NAME = 'child-care-companion-v1';
const STATIC_CACHE_URLS = [
    '/',
    '/index.html',
    '/css/main.css',
    '/css/theme.css',
    '/css/components.css',
    '/css/responsive.css',
    '/js/app.js',
    '/js/router.js',
    '/js/services/storage.js',
    '/js/services/drawing.js',
    '/js/services/audio.js',
    '/js/services/resource.js',
    '/js/components/navigation.js',
    '/js/components/image-viewer.js',
    '/js/components/video-player.js',
    '/js/components/canvas.js',
    '/js/components/toolbar.js',
    '/js/components/audio-recorder.js',
    '/js/pages/home.js',
    '/js/pages/gallery.js',
    '/js/pages/drawing-board.js',
    '/js/pages/clinical.js',
    '/js/pages/family.js',
    '/js/utils/base64.js',
    '/js/utils/date.js',
    '/js/utils/event-bus.js',
    '/js/utils/compatibility.js',
    '/js/utils/privacy.js',
    '/js/utils/performance.js'
];

/**
 * 安装事件 - 缓存静态资源
 */
self.addEventListener('install', (event) => {
    console.log('Service Worker 安装中...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('缓存静态资源...');
                // 使用addAll批量添加,但忽略失败的资源
                return Promise.allSettled(
                    STATIC_CACHE_URLS.map(url => 
                        cache.add(url).catch(err => {
                            console.warn(`缓存失败: ${url}`, err);
                        })
                    )
                );
            })
            .then(() => {
                console.log('Service Worker 安装完成');
                // 立即激活新的Service Worker
                return self.skipWaiting();
            })
    );
});

/**
 * 激活事件 - 清理旧缓存
 */
self.addEventListener('activate', (event) => {
    console.log('Service Worker 激活中...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('删除旧缓存:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker 激活完成');
                // 立即控制所有页面
                return self.clients.claim();
            })
    );
});

/**
 * 请求拦截 - 缓存优先策略
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // 只处理同源请求
    if (url.origin !== location.origin) {
        return;
    }
    
    // 对于画册图片和视频,使用网络优先策略(因为文件较大)
    // 注意: 如果使用 OSS,视频会从 OSS 加载,不会被 Service Worker 缓存
    if (url.pathname.includes('画册图片') || url.pathname.includes('童心画语视频')) {
        event.respondWith(networkFirst(request));
        return;
    }
    
    // 对于其他资源,使用缓存优先策略
    event.respondWith(cacheFirst(request));
});

/**
 * 缓存优先策略
 * @param {Request} request - 请求对象
 * @returns {Promise<Response>} 响应对象
 */
async function cacheFirst(request) {
    try {
        // 先从缓存中查找
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // 缓存中没有,从网络获取
        const networkResponse = await fetch(request);
        
        // 如果是成功的响应,添加到缓存
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('请求失败:', request.url, error);
        
        // 返回离线页面或默认响应
        return new Response('离线模式 - 资源不可用', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
                'Content-Type': 'text/plain'
            })
        });
    }
}

/**
 * 网络优先策略
 * @param {Request} request - 请求对象
 * @returns {Promise<Response>} 响应对象
 */
async function networkFirst(request) {
    try {
        // 先尝试从网络获取
        const networkResponse = await fetch(request);
        
        // 如果成功,更新缓存
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // 网络失败,尝试从缓存获取
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // 缓存也没有,返回错误
        return new Response('资源不可用', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

/**
 * 消息处理 - 支持手动清除缓存
 */
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => caches.delete(cacheName))
                );
            }).then(() => {
                event.ports[0].postMessage({ success: true });
            })
        );
    }
});
