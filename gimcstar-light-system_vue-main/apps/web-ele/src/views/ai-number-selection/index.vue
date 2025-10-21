<template>
  <div class="ai-number-selection-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">AI选号</h1>
      <p class="page-description">智能号码选择系统 - 基于AI的智能数据分析助手</p>
    </div>
    
    <!-- SQLBot嵌入容器 -->
    <div class="page-content">
      <SqlbotEmbed />
    </div>
  </div>
</template>

<script setup lang="ts">
import SqlbotEmbed from './components/SqlbotEmbed.vue';

// AI选号页面逻辑
defineOptions({
  name: 'AiNumberSelection',
});
</script>

<style scoped>
.ai-number-selection {
  padding: 24px;
  min-height: 100vh;
  background: #f5f5f5;
}

.page-header {
  margin-bottom: 32px;
  text-align: center;
}

.page-title {
  font-size: 32px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.page-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.content-placeholder {
  text-align: center;
  padding: 48px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  width: 100%;
}

.placeholder-icon {
  margin-bottom: 24px;
  color: #1890ff;
  display: flex;
  justify-content: center;
}

.content-placeholder h3 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 12px 0;
}

.content-placeholder p {
  font-size: 14px;
  color: #999;
  margin: 0;
}
</style>