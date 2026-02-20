import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import os from 'os';

// 获取主要的内网IP地址
function getPrimaryLocalIP() {
  const interfaces = os.networkInterfaces();
  let fallbackIP = null;
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // 跳过内部地址和非IPv4地址
      if (iface.family === 'IPv4' && !iface.internal) {
        // 优先返回192.168.0.x网段的地址(通常是主要家庭网络)
        if (iface.address.startsWith('192.168.0.')) {
          return iface.address;
        }
        // 其次是192.168.x.x或10.x.x.x作为备选
        if (!fallbackIP && (iface.address.startsWith('192.168.') || iface.address.startsWith('10.'))) {
          fallbackIP = iface.address;
        }
      }
    }
  }
  return fallbackIP;
}

// 自定义插件:高亮显示主要IP (HTTPS版本)
function highlightPrimaryIP() {
  return {
    name: 'highlight-primary-ip-https',
    configureServer(server) {
      const primaryIP = getPrimaryLocalIP();
      
      server.httpServer?.once('listening', () => {
        setTimeout(() => {
          const { port } = server.config.server;
          const base = server.config.base === '/' ? '' : server.config.base;
          console.log('\n  🌟 主要访问地址 (HTTPS - 支持麦克风):');
          console.log(`  ➜  本地:   https://localhost:${port}${base}`);
          if (primaryIP) {
            console.log(`  ➜  内网:   https://${primaryIP}:${port}${base} ⭐`);
          }
          console.log(`  💡 提示: 首次访问需要信任自签名证书\n`);
        }, 100);
      });
    }
  };
}

export default defineConfig(({ command }) => ({
  // 插件配置
  plugins: [
    basicSsl(), // 启用HTTPS
    highlightPrimaryIP() // 高亮显示主要IP
  ],
  
  // 根据环境设置base路径
  // 开发环境用根路径,生产环境用/child-care/
  base: command === 'serve' ? '/' : '/child-care/',
  
  // 开发服务器配置
  server: {
    https: true, // 启用HTTPS
    port: 8443, // 使用不同的端口避免冲突
    host: '0.0.0.0', // 允许通过本地IP访问
    open: false, // 不自动打开浏览器(避免和HTTP版本冲突)
    strictPort: true, // 固定端口,被占用时报错
    // 允许的域名白名单(用于内网穿透)
    allowedHosts: [
      '1201ex0rq0310.vicp.fun', // 花生壳域名
      '.vicp.fun' // 允许所有vicp.fun子域名
    ],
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
}));
