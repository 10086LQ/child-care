import { defineConfig } from 'vite';
import viteImagemin from 'vite-plugin-imagemin';

export default defineConfig({
  // 配置公共资源目录
  publicDir: 'public',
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
    // 分块策略，优化加载
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['./js/app.js'],
        },
        // 资源文件命名
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          let extType = info[info.length - 1];
          if (/\.(png|jpe?g|svg|gif|webp|ico)$/i.test(assetInfo.name)) {
            extType = 'images';
          }
          return `assets/${extType}/[name]-[hash][extname]`;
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
