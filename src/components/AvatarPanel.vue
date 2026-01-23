<template>
  <div class="avatar-panel" :style="{ backgroundImage: `url(${bgImage})` }">
    <!-- SDK渲染容器 - 始终存在 -->
    <div :id="containerId" class="avatar-container" />

    <!-- 字幕显示 -->
    <div v-show="appState.ui.subTitleText" class="subtitle">
      {{ appState.ui.subTitleText }}
    </div>

    <!-- 语音输入动画 -->
    <div v-show="appState.asr.isListening" class="voice-animation">
      <div class="voice-waves">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>
      <p>正在聆听...</p>
    </div>

    <!-- 加载状态 - 使用v-show而不是v-if，确保容器始终在DOM中 -->
    <div v-show="!appState.avatar.connected" class="loading-overlay">
      <div class="loading-content">
        <div class="loading-spinner"></div>
        <p>等待连接织梦师...</p>
        <p class="loading-hint">请在右侧配置面板中填写配置并点击连接</p>
      </div>
    </div>

    <!-- 故事进度条 -->
    <div v-if="appState.story.isPlaying && appState.story.mode === 'classic'" class="progress-bar">
      <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      <span class="progress-text">{{ currentChapterTitle }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, computed, onMounted, nextTick } from 'vue'
import { avatarService } from '../services/avatar'
import { appStore } from '../stores/app'
import type { AppState } from '../types'

const appState = inject<AppState>('appState')!

// 直接获取containerId，不使用computed
const containerId = avatarService.getContainerId()

const progressPercentage = computed(() => appStore.getProgressPercentage())

const currentChapterTitle = computed(() => {
  if (appState.story.currentChapter) {
    return appState.story.currentChapter.title
  }
  return ''
})

const bgImage = computed(() => {
  const category = appState.story.selectedCategory
  switch (category) {
    case 'fairy':
      return '/image/th.jpg'
    case 'adventure':
      return '/image/mx.jpg'
    case 'mystery':
      return '/image/xy.jpg'
    case 'chinese':
      return '/image/zg.jpg'
    default:
      return '/image/th.jpg'
  }
})

onMounted(async () => {
  console.log('[AvatarPanel] mounted, containerId:', containerId)

  // 等待 DOM 更新
  await nextTick()

  // 检查容器
  const container = document.getElementById(containerId)
  if (container) {
    console.log('[AvatarPanel] 容器已创建，尺寸:', container.offsetWidth, 'x', container.offsetHeight)
    console.log('[AvatarPanel] 容器父元素尺寸:', container.parentElement?.offsetWidth, 'x', container.parentElement?.offsetHeight)
  } else {
    console.error('[AvatarPanel] 容器未找到!')
  }
})
</script>

<style scoped>
.avatar-panel {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: #f5f5f5;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  overflow: hidden;
  transition: background-image 0.5s ease;
}

.avatar-container {
  width: 100%;
  height: 100%;
}

.subtitle {
  position: absolute;
  z-index: 100;
  bottom: 120px;
  left: 50%;
  transform: translateX(-50%);
  max-width: 80%;
  padding: 12px 24px;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 18px;
  line-height: 1.6;
  text-align: center;
  word-break: break-word;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(-50%) translateY(10px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

.voice-animation {
  position: absolute;
  bottom: 200px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  color: #fff;
  z-index: 101;
}

.voice-waves {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  height: 40px;
}

.voice-waves span {
  display: inline-block;
  width: 4px;
  background: linear-gradient(to top, #9B7ED9, #4A6FA5);
  border-radius: 2px;
  animation: wave 1s ease-in-out infinite;
}

.voice-waves span:nth-child(1) { animation-delay: 0s; height: 20px; }
.voice-waves span:nth-child(2) { animation-delay: 0.1s; height: 30px; }
.voice-waves span:nth-child(3) { animation-delay: 0.2s; height: 40px; }
.voice-waves span:nth-child(4) { animation-delay: 0.1s; height: 30px; }
.voice-waves span:nth-child(5) { animation-delay: 0s; height: 20px; }

@keyframes wave {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.5); }
}

.voice-animation p {
  margin-top: 8px;
  font-size: 14px;
  opacity: 0.8;
}

.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(5px);
  z-index: 2;
}

.loading-content {
  text-align: center;
  color: #666;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(155, 126, 217, 0.3);
  border-top-color: #9B7ED9;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-content p {
  font-size: 16px;
  margin: 4px 0;
}

.loading-hint {
  font-size: 13px !important;
  opacity: 0.7 !important;
  margin-top: 12px !important;
}

.progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 36px;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  padding: 0 16px;
}

.progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, #4A6FA5, #9B7ED9);
  transition: width 0.5s ease;
}

.progress-text {
  position: relative;
  z-index: 1;
  color: #fff;
  font-size: 14px;
}
</style>
