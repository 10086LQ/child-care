import { defineConfig } from 'vite';
import viteImagemin from 'vite-plugin-imagemin';

export default defineConfig({
  // 配置公共资源目录
  publicDir: 'public',

  // ========================================
  // 开发服务器配置
  // ========================================
  server: {
    // 监听所有网络接口（Docker 容器需要）
    host: '0.0.0.0',

    // 端口号
    port: 5173,

    // ========================================
    // 禁用缓存配置（开发环境）
    // ========================================
    // 解决浏览器缓存旧 JS 文件的问题
    headers: {
      // 禁用所有资源的缓存
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      // 禁用 ETag
      'ETag': '',
    },

    // ========================================
    // API 代理配置
    // ========================================
    // 将前端请求代理到后端 API
    proxy: {
      // 以 /api 开头的请求会被代理到后端
      '/api': {
        // 后端服务地址
        // Docker 中使用服务名 "backend"，本地开发使用 localhost
        // 优先使用环境变量 VITE_API_URL，否则根据环境自动判断
        target: process.env.VITE_API_URL || 'http://backend:8080',

        // 改变请求来源
        changeOrigin: true,

        // 重写路径（这里不需要重写，保持原样）
        // rewrite: (path) => path.replace(/^\/api/, '')
      },

      // 上传文件代理（头像等静态资源）
      '/uploads': {
        target: process.env.VITE_API_URL || 'http://backend:8080',
        changeOrigin: true,
      }
    }
  },

  plugins: [
    viteImagemin({
      // JPEG 压缩配置
      mozjpeg: {
        quality: 75, // 质量设置为75，平衡质量和大小
      },
      // PNG 压缩配置
      pngquant: {
        quality: [0.65, 0.8], // 质量范围
        speed: 4,
      },
      // SVG 压缩配置
      svgo: {
        plugins: [
          {
            name: 'removeViewBox',
            active: false,
          },
          {
            name: 'removeEmptyAttrs',
            active: true,
          },
        ],
      },
    }),
  ],
  build: {
    // 复制静态资源
    copyPublicDir: true,
    // 输出目录配置
    outDir: 'dist',
    // 分块策略，优化加载
    rollupOptions: {
      input: {
        main: './index.html',
      },
      output: {
        // JS文件命名
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        // 资源文件命名
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || '';
          // CSS文件放在css目录
          if (name.endsWith('.css')) {
            return 'css/[name]-[hash][extname]';
          }
          // 图片文件放在assets目录
          if (/\.(png|jpe?g|svg|gif|webp|ico)$/i.test(name)) {
            return 'assets/[name]-[hash][extname]';
          }
          // 其他资源
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
    // 压缩配置
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 移除 console
        drop_debugger: true,
      },
    },
    // 设置资源内联阈值（小于4kb的图片会被内联为base64）
    assetsInlineLimit: 4096,
  },
});
