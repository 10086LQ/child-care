/**
 * Service Worker - 生产环境版本
 * 极简缓存策略，主要依赖 HTTP 缓存头
 */

const CACHE_NAME = 'child-care-prod-v3';

// 安装事件 - 立即激活
self.addEventListener('install', (event) => {
    console.log('Service Worker 安装中...');
    self.skipWaiting();
});

// 激活事件 - 清理旧缓存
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
            .then(() => self.clients.claim())
    );
});

// 请求拦截 - 仅对静态资源使用缓存
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // 只处理同源 GET 请求
    if (url.origin !== location.origin || request.method !== 'GET') {
        return;
    }

    // API 请求不拦截，直接走网络
    if (url.pathname.startsWith('/api/')) {
        return;
    }

    // 导航请求（HTML页面）不拦截，直接走网络
    if (request.mode === 'navigate') {
        return;
    }

    // 静态资源：网络优先，失败时用缓存
    event.respondWith(
        fetch(request)
            .then((response) => {
                // 成功响应则缓存
                if (response && response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, responseClone);
                    });
                }
                return response;
            })
            .catch(async () => {
                // 网络失败时从缓存获取
                const cachedResponse = await caches.match(request);
                if (cachedResponse) {
                    return cachedResponse;
                }
                // 如果是图片等资源，返回空响应而不是503
                // 这样浏览器会显示默认的破图图标
                return new Response('', {
                    status: 404,
                    statusText: 'Not Found'
                });
            })
    );
});
