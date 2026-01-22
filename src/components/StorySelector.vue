<template>
  <div class="story-selector">
    <!-- 标题 -->
    <div class="header">
      <h1 class="title">织梦师</h1>
      <p class="subtitle">选择你的故事，开启奇幻之旅</p>
    </div>

    <!-- 模式选择 -->
    <div class="mode-tabs">
      <button
        v-for="mode in STORY_MODES"
        :key="mode.value"
        :class="['mode-tab', { active: currentMode === mode.value }]"
        @click="currentMode = mode.value"
      >
        {{ mode.label }}
      </button>
    </div>

    <!-- 经典故事模式 -->
    <div v-if="currentMode === 'classic'" class="classic-mode">
      <!-- 分类标签 -->
      <div class="category-tabs">
        <button
          v-for="cat in STORY_CATEGORIES.filter(c => c.value !== 'custom')"
          :key="cat.value"
          :class="['category-tab', { active: selectedCategory === cat.value }]"
          :style="{ '--cat-color': cat.color }"
          @click="selectedCategory = cat.value"
        >
          <span class="cat-icon">{{ cat.icon }}</span>
          {{ cat.label }}
        </button>
      </div>

      <!-- 故事列表 -->
      <div class="story-list">
        <div
          v-for="story in filteredStories"
          :key="story.id"
          class="story-card"
          @click="selectStory(story)"
        >
          <div class="story-cover">
            <div class="cover-placeholder">{{ story.title.charAt(0) }}</div>
          </div>
          <div class="story-info">
            <h3 class="story-title">{{ story.title }}</h3>
            <p class="story-desc">{{ story.description }}</p>
            <div class="story-meta">
              <span class="chapter-count">{{ story.chapters.length }} 章节</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 继续上次的故事 -->
      <div v-if="inProgressStories.length > 0" class="continue-section">
        <h3>继续上次的故事</h3>
        <div class="continue-list">
          <div
            v-for="item in inProgressStories"
            :key="item.story.id"
            class="continue-card"
            @click="resumeStory(item.story, item.progress)"
          >
            <span class="continue-title">{{ item.story.title }}</span>
            <span class="continue-progress">{{ formatProgress(item) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 即兴创作模式 -->
    <div v-else-if="currentMode === 'improvise'" class="improvise-mode">
      <div class="improvise-card">
        <div class="card-icon">✨</div>
        <h3>告诉我你想听什么故事</h3>
        <p>输入一个主题或几个关键词，我来为你即兴创作</p>
        <div class="theme-input">
          <input
            v-model="customTheme"
            type="text"
            placeholder="例如：太空探险、魔法学院、寻宝之旅..."
            @keyup.enter="startImprovise"
          />
          <button class="start-btn" @click="startImprovise" :disabled="!customTheme.trim()">
            开始创作
          </button>
        </div>
        <div class="theme-suggestions">
          <span>试试这些：</span>
          <button
            v-for="theme in themeSuggestions"
            :key="theme"
            class="theme-tag"
            @click="customTheme = theme"
          >
            {{ theme }}
          </button>
        </div>
      </div>
    </div>

    <!-- 设置按钮 -->
    <button class="config-btn" @click="$emit('openConfig')">
      ⚙️ 设置
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject } from 'vue'
import type { Story, StoryProgress, StoryCategory, AppState } from '../types'
import { STORY_CATEGORIES, STORY_MODES } from '../constants'
import { storyService } from '../services/story'
import { appStore } from '../stores/app'

const emit = defineEmits(['openConfig'])

const appState = inject<AppState>('appState')!

const currentMode = ref<'classic' | 'improvise'>('classic')
const selectedCategory = ref<StoryCategory>('fairy')
const customTheme = ref('')

const themeSuggestions = [
  '勇敢的小猫',
  '星际旅行',
  '魔法森林',
  '海底王国',
  '机器人朋友'
]

const allStories = computed(() => storyService.getAllStories())

const filteredStories = computed(() => {
  return allStories.value.filter(s => s.category === selectedCategory.value)
})

const inProgressStories = computed(() => storyService.getInProgressStories())

function formatProgress(item: { story: Story; progress: StoryProgress }): string {
  const percentage = storyService.calculateProgress(item.story, item.progress.currentChapterId)
  return `${percentage}%`
}

async function selectStory(story: Story) {
  if (!appState.avatar.connected) {
    alert('请先连接数字人')
    emit('openConfig')
    return
  }
  if (!appState.llm.apiKey) {
    alert('请先配置大模型API Key')
    emit('openConfig')
    return
  }
  await appStore.startStory(story)
}

async function resumeStory(story: Story, progress: StoryProgress) {
  if (!appState.avatar.connected) {
    alert('请先连接数字人')
    emit('openConfig')
    return
  }
  await appStore.resumeStory(story, progress)
}

async function startImprovise() {
  if (!customTheme.value.trim()) return
  if (!appState.avatar.connected) {
    alert('请先连接数字人')
    emit('openConfig')
    return
  }
  if (!appState.llm.apiKey) {
    alert('请先配置大模型API Key')
    emit('openConfig')
    return
  }
  await appStore.startImprovise(customTheme.value)
}
</script>

<style scoped>
.story-selector {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background: linear-gradient(180deg, #FFF8E7 0%, #FFF0D4 100%);
  position: relative;
}

.header {
  text-align: center;
  margin-bottom: 24px;
}

.title {
  font-size: 32px;
  font-weight: bold;
  color: #4A6FA5;
  margin: 0 0 8px 0;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.mode-tabs {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 24px;
}

.mode-tab {
  padding: 10px 24px;
  border: 2px solid #4A6FA5;
  background: transparent;
  color: #4A6FA5;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
}

.mode-tab:hover {
  background: rgba(74, 111, 165, 0.1);
}

.mode-tab.active {
  background: #4A6FA5;
  color: #fff;
}

.category-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.category-tab {
  padding: 8px 16px;
  border: none;
  background: #fff;
  border-radius: 16px;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.category-tab:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.category-tab.active {
  background: var(--cat-color);
  color: #333;
}

.cat-icon {
  font-size: 16px;
}

.story-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.story-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.story-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.story-cover {
  height: 100px;
  background: linear-gradient(135deg, #9B7ED9 0%, #4A6FA5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-placeholder {
  font-size: 48px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: bold;
}

.story-info {
  padding: 16px;
}

.story-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.story-desc {
  font-size: 13px;
  color: #666;
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.story-meta {
  display: flex;
  gap: 12px;
}

.chapter-count {
  font-size: 12px;
  color: #999;
}

.continue-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.continue-section h3 {
  font-size: 16px;
  color: #333;
  margin: 0 0 12px 0;
}

.continue-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.continue-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.continue-card:hover {
  background: #f5f5f5;
}

.continue-title {
  font-size: 14px;
  color: #333;
}

.continue-progress {
  font-size: 13px;
  color: #4A6FA5;
  font-weight: 500;
}

.improvise-mode {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.improvise-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  max-width: 500px;
  width: 100%;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.card-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.improvise-card h3 {
  font-size: 20px;
  color: #333;
  margin: 0 0 8px 0;
}

.improvise-card p {
  font-size: 14px;
  color: #666;
  margin: 0 0 24px 0;
}

.theme-input {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.theme-input input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.theme-input input:focus {
  outline: none;
  border-color: #4A6FA5;
}

.start-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #9B7ED9 0%, #4A6FA5 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.start-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 111, 165, 0.4);
}

.start-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.theme-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: center;
}

.theme-suggestions span {
  font-size: 13px;
  color: #999;
}

.theme-tag {
  padding: 6px 12px;
  background: #f0f0f0;
  border: none;
  border-radius: 12px;
  font-size: 12px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.theme-tag:hover {
  background: #e0e0e0;
}

.config-btn {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  z-index: 100;
}

.config-btn:hover {
  background: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

/* 滚动条美化 */
.story-selector::-webkit-scrollbar {
  width: 6px;
}

.story-selector::-webkit-scrollbar-track {
  background: transparent;
}

.story-selector::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}
</style>
