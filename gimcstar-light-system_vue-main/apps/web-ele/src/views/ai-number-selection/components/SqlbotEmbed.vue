<template>
  <div class="sqlbot-embed-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p class="loading-text">正在加载 AI 选号助手...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="errorMessage" class="error-container">
      <div class="error-icon">⚠️</div>
      <p class="error-text">{{ errorMessage }}</p>
      <button class="retry-button" @click="initSqlbot">重试</button>
    </div>
    
    <!-- SQLBot 嵌入容器 -->
    <div 
      v-else 
      ref="sqlbotContainer" 
      class="sqlbot-embedded-full-page"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { sqlbotApi } from '../../../api/sqlbot';

defineOptions({
  name: 'SqlbotEmbed',
});

// 响应式数据
const loading = ref(true);
const errorMessage = ref('');
const sqlbotContainer = ref<HTMLElement>();
const embedConfig = ref<any>(null);

// 计算属性
const sqlbotDomain = computed(() => embedConfig.value?.domain);
const embeddedAppId = computed(() => embedConfig.value?.embeddedAppId);

// 全局类型声明
declare global {
  interface Window {
    sqlbot_embedded_handler?: {
      mounted: (selector: string, config: any) => void;
      destroy: (appId: string, removeScript?: boolean) => void;
    };
  }
}

/**
 * 生成JWT Token（用于SQLBot认证）
 */
async function generateJWT(payload: object, secret: string, expiresIn?: number): Promise<string> {
  const payloadWithExp = { ...payload } as any;
  
  if (expiresIn) {
    payloadWithExp.exp = Math.floor(Date.now() / 1000) + expiresIn;
  }

  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = btoa(JSON.stringify(header))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  
  const encodedPayload = btoa(JSON.stringify(payloadWithExp))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`)
  );
  
  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  
  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

/**
 * 加载SQLBot嵌入脚本
 */
const loadSqlbotScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!sqlbotDomain.value) {
      reject(new Error('SQLBot域名未配置'));
      return;
    }

    const jsNamePrefix = 'xpack_static/sqlbot-embedded-dynamic.umd.js';
    const existScriptDom = document.querySelector(`script[src*="/${jsNamePrefix}"]`);
    
    if (existScriptDom) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.defer = true;
    script.async = true;
    script.src = `${sqlbotDomain.value}/xpack_static/sqlbot-embedded-dynamic.umd.js?t=${Date.now()}`;
    
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('SQLBot脚本加载失败'));
    
    document.head.appendChild(script);
  });
};

/**
 * 初始化SQLBot嵌入
 */
const initSqlbot = async () => {
  try {
    loading.value = true;
    errorMessage.value = '';

    // 1. 获取SQLBot配置
    embedConfig.value = await sqlbotApi.getEmbedConfig();
    
    if (!embedConfig.value.domain || !embedConfig.value.embeddedAppId) {
      throw new Error('SQLBot配置不完整，请联系管理员配置');
    }

    // 2. 加载SQLBot脚本
    await loadSqlbotScript();

    // 3. 生成认证Token
    let token: string;
    if (embedConfig.value.aesEnable && embedConfig.value.aesKey) {
      // 使用AES加密
      token = await generateJWT(
        { 
          appId: embedConfig.value.embeddedAppId, 
          account: 'admin' // 固定使用admin账号，生产环境应使用实际用户账号
        }, 
        embedConfig.value.embeddedAppSecret
      );
    } else {
      // 不使用加密
      token = await generateJWT(
        { 
          appId: embedConfig.value.embeddedAppId, 
          account: 'admin'
        }, 
        embedConfig.value.embeddedAppSecret
      );
    }

    // 4. 先设置loading为false，让DOM元素渲染
    loading.value = false;
    
    // 5. 等待DOM更新完成，然后挂载SQLBot
    await new Promise(resolve => setTimeout(resolve, 100)); // 等待DOM更新
    
    const mountSqlbot = () => {
      return new Promise<void>((resolve, reject) => {
        const timer = setInterval(() => {
          // 检查DOM元素是否存在
          const container = document.querySelector('.sqlbot-embedded-full-page');
          if (!container) {
            console.log('SQLBot: 等待容器元素渲染...');
            return;
          }
          
          if (window.sqlbot_embedded_handler?.mounted) {
            try {
              window.sqlbot_embedded_handler.mounted('.sqlbot-embedded-full-page', {
                appId: embedConfig.value.embeddedAppId,
                token
              });
              clearInterval(timer);
              resolve();
            } catch (err) {
              clearInterval(timer);
              reject(err);
            }
          }
        }, 100);

        // 10秒超时
        setTimeout(() => {
          clearInterval(timer);
          reject(new Error('SQLBot初始化超时'));
        }, 10000);
      });
    };

    await mountSqlbot();
    ElMessage.success('AI选号助手加载成功');

  } catch (err: any) {
    loading.value = false;
    errorMessage.value = err.message || 'SQLBot初始化失败';
    ElMessage.error(errorMessage.value);
    console.error('SQLBot初始化错误:', err);
  }
};

/**
 * 清理SQLBot资源
 */
const cleanupSqlbot = () => {
  if (window.sqlbot_embedded_handler?.destroy && embeddedAppId.value) {
    try {
      window.sqlbot_embedded_handler.destroy(embeddedAppId.value, true);
    } catch (err) {
      console.warn('SQLBot清理警告:', err);
    }
  }
};

// 生命周期钩子
onMounted(() => {
  initSqlbot();
});

onBeforeUnmount(() => {
  cleanupSqlbot();
});
</script>

<style scoped>
.sqlbot-embed-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: #f5f5f5;
}

.sqlbot-embedded-full-page {
  width: 100%;
  height: 100%;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e1e1e1;
  border-top: 4px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  font-size: 14px;
  margin: 0;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #f56c6c;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-text {
  font-size: 14px;
  margin: 0 0 16px 0;
  text-align: center;
}

.retry-button {
  padding: 8px 16px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.retry-button:hover {
  background: #66b1ff;
}

.retry-button:active {
  background: #3a8ee6;
}
</style>