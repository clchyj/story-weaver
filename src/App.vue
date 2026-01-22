<template>
  <div class="app">
    <!-- 左侧：数字人区域 -->
    <div class="avatar-area">
      <AvatarPanel />
      <!-- 故事舞台（覆盖在数字人上层） -->
      <StoryStage v-if="appState.ui.currentView === 'story'" />
    </div>

    <!-- 右侧：故事选择器 -->
    <div class="content-area" v-show="appState.ui.currentView === 'selector'">
      <StorySelector @open-config="showConfig = true" />
    </div>

    <!-- 配置面板 -->
    <ConfigPanel :visible="showConfig" @close="showConfig = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, provide } from 'vue'
import AvatarPanel from './components/AvatarPanel.vue'
import StorySelector from './components/StorySelector.vue'
import StoryStage from './components/StoryStage.vue'
import ConfigPanel from './components/ConfigPanel.vue'
import { appState, appStore } from './stores/app'

// 提供全局状态
provide('appState', appState)
provide('appStore', appStore)

const showConfig = ref(false)
</script>

<style scoped>
.app {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.avatar-area {
  flex: 1;
  position: relative;
  min-width: 400px;
}

.content-area {
  width: 450px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

@media (max-width: 900px) {
  .app {
    flex-direction: column;
  }

  .avatar-area {
    height: 50vh;
    min-width: auto;
  }

  .content-area {
    width: 100%;
    height: 50vh;
  }
}
</style>
