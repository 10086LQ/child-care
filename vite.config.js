import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages 部署配置
  // 如果部署到 https://username.github.io/repo-name/,则设置为 '/repo-name/'
  // 如果部署到自定义域名或根路径,则设置为 '/'
  base: '/',
  
  // 开发服务器配置
  server: {
    port: 8080,
    host: 'localhost',
    open: true, // 自动打开浏览器
    strictPort: false, // 端口被占用时自动尝试下一个
    // 热重载配置
    hmr: {
      overlay: true // 显示错误覆盖层
    },
    // 监听文件变化
    watch: {
      usePolling: true, // 使用轮询模式,确保文件变化被检测到
      interval: 100 // 轮询间隔(毫秒)
    }
  },
  
  // 构建配置
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // 生成 source map 便于调试
    sourcemap: true,
    // 代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['./js/utils/event-bus.js', './js/utils/base64.js'],
        }
      }
    }
  },
  
  // 开发环境禁用 Service Worker
  define: {
    __DEV__: JSON.stringify(true)
  }
});
