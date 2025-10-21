import { defineConfig } from '@vben/vite-config';
import { loadEnv } from 'vite';

import AutoImport from 'unplugin-auto-import/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import ElementPlus from 'unplugin-element-plus/vite';

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isDev = mode === 'development';
  
  return {
    application: {},
    vite: {
      plugins: [
        AutoImport({
          resolvers: [ElementPlusResolver()],
        }),
        Components({
          resolvers: [ElementPlusResolver()],
        }),
        ElementPlus({
          format: 'esm',
        }),
      ],
      // 优化缓存配置
      optimizeDeps: {
        include: [
          'vue',
          'vue-router',
          'pinia',
          'element-plus',
          '@element-plus/icons-vue',
          'dayjs',
          'echarts',
        ],
        force: false, // 不强制重新构建依赖
      },
      server: {
        // 启用文件系统缓存
        fs: {
          cachedChecks: true,
        },
        // 设置缓存头
        headers: isDev ? {
          'Cache-Control': 'public, max-age=31536000', // 1年缓存
        } : undefined,
        // HMR配置 - 解决WebSocket连接问题
        hmr: {
          overlay: false, // 禁用overlay避免连接问题
          host: 'localhost',
          // 移除固定端口，让Vite自动使用服务器端口
        },
        proxy: {
          '/api': {
            changeOrigin: true,
            // 转发到后端服务器
            target: 'http://localhost:10001',
            ws: true,
          },
        },
        // 预热更多文件
        warmup: {
          clientFiles: [
            './src/**/*.vue',
            './src/**/*.ts',
            './src/**/*.js',
          ],
        },
      },
      // 构建优化
      build: {
        // 启用 CSS 代码分割
        cssCodeSplit: true,
        // 设置 chunk 大小警告限制
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
          output: {
            // 使用函数形式的代码分割，避免循环依赖问题
            manualChunks(id) {
              // Element Plus 相关
              if (id.includes('element-plus')) {
                return 'element-plus';
              }
              // Vue 核心库
              if (id.includes('vue') && !id.includes('node_modules')) {
                return 'vue-core';
              }
              if (id.includes('vue-router')) {
                return 'vue-router';
              }
              if (id.includes('pinia')) {
                return 'pinia';
              }
              // 工具库
              if (id.includes('dayjs')) {
                return 'utils';
              }
              // 第三方库
              if (id.includes('node_modules')) {
                return 'vendor';
              }
            },
          },
        },
      },
    },
  };
});
