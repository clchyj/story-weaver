<template>
  <div class="story-stage">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="handleBack">
      ← 返回
    </button>

    <!-- 故事信息 -->
    <div class="story-header" v-if="appState.story.currentStory">
      <h2 class="story-title">{{ appState.story.currentStory.title }}</h2>
      <span class="chapter-info" v-if="appState.story.currentChapter">
        {{ appState.story.currentChapter.title }}
      </span>
    </div>

    <!-- 即兴创作模式标题 -->
    <div class="story-header" v-else-if="appState.story.mode === 'improvise'">
      <h2 class="story-title">即兴故事</h2>
      <span class="chapter-info">主题：{{ appState.story.customTheme }}</span>
    </div>

    <!-- 选择面板 -->
    <ChoicePanel
      v-if="showChoices"
      :choices="currentChoices"
      @select="handleChoice"
    />

    <!-- 控制栏 -->
    <div class="control-bar">
      <div class="control-left">
        <button
          class="control-btn"
          @click="togglePause"
          :disabled="appState.ui.isLoading"
        >
          {{ appState.story.isPaused ? '▶ 继续' : '⏸ 暂停' }}
        </button>
      </div>

      <div class="control-center">
        <ChatInput
          :disabled="appState.ui.isLoading"
          @send="handleUserInput"
          @voice="handleVoiceInput"
          :is-listening="appState.asr.isListening"
        />
      </div>

      <div class="control-right">
        <button
          v-if="canContinue"
          class="control-btn primary"
          @click="handleContinue"
          :disabled="appState.ui.isLoading"
        >
          继续 →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import type { AppState, Choice } from '../types'
import { appStore } from '../stores/app'
import { useAsr } from '../composables/useAsr'
import ChoicePanel from './ChoicePanel.vue'
import ChatInput from './ChatInput.vue'

const appState = inject<AppState>('appState')!

const showChoices = computed(() => {
  if (appState.story.mode === 'classic') {
    return appState.story.currentChapter?.choices &&
           appState.story.currentChapter.choices.length > 0 &&
           !appState.ui.isLoading
  }
  return false
})

const currentChoices = computed<Choice[]>(() => {
  return appState.story.currentChapter?.choices || []
})

const canContinue = computed(() => {
  if (appState.story.mode === 'classic') {
    return appState.story.currentChapter?.nextChapter &&
           !appState.story.currentChapter?.choices &&
           !appState.ui.isLoading
  }
  return false
})

function handleBack() {
  appStore.backToSelector()
}

function togglePause() {
  if (appState.story.isPaused) {
    appStore.resumePlayback()
  } else {
    appStore.pauseStory()
  }
}

async function handleChoice(choiceId: string) {
  await appStore.makeChoice(choiceId)
}

async function handleContinue() {
  await appStore.continueStory()
}

async function handleUserInput(text: string) {
  if (appState.story.mode === 'improvise') {
    // 即兴创作模式：用户输入作为选择继续故事
    await appStore.narrateImprovise(text)
  } else {
    // 经典模式：打断提问
    await appStore.handleUserInterrupt(text)
  }
}

function handleVoiceInput() {
  if (appState.asr.isListening) {
    appStore.stopVoiceInput()
    return
  }

  const { appId, secretId, secretKey } = appState.asr
  if (!appId || !secretId || !secretKey) {
    alert('请先配置语音识别信息')
    return
  }

  const { start, stop } = useAsr({
    provider: 'tx',
    appId,
    secretId,
    secretKey
  })

  appStore.startVoiceInput({
    onFinished: async (text: string) => {
      stop()
      appStore.stopVoiceInput()
      if (text.trim()) {
        await handleUserInput(text)
      }
    },
    onError: (error: any) => {
      console.error('语音识别错误:', error)
      stop()
      appStore.stopVoiceInput()
    }
  })

  start({
    onFinished: async (text: string) => {
      appStore.stopVoiceInput()
      if (text.trim()) {
        await handleUserInput(text)
      }
    },
    onError: (error: any) => {
      console.error('语音识别错误:', error)
      appStore.stopVoiceInput()
    }
  })
}
</script>

<style scoped>
.story-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  pointer-events: none;
  z-index: 50;
}

.story-stage > * {
  pointer-events: auto;
}

.back-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 10px 20px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  backdrop-filter: blur(10px);
  transition: all 0.3s;
}

.back-btn:hover {
  background: rgba(0, 0, 0, 0.7);
}

.story-header {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  color: #fff;
}

.story-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 4px 0;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}

.chapter-info {
  font-size: 14px;
  opacity: 0.8;
}

.control-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 24px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  display: flex;
  align-items: center;
  gap: 16px;
}

.control-left,
.control-right {
  flex-shrink: 0;
}

.control-center {
  flex: 1;
  max-width: 500px;
  margin: 0 auto;
}

.control-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  backdrop-filter: blur(10px);
  transition: all 0.3s;
}

.control-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.3);
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.control-btn.primary {
  background: linear-gradient(135deg, #9B7ED9 0%, #4A6FA5 100%);
  border: none;
}

.control-btn.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 111, 165, 0.4);
}
</style>
