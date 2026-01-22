<template>
  <div class="config-panel" :class="{ visible }">
    <div class="panel-overlay" @click="$emit('close')"></div>
    <div class="panel-content">
      <div class="panel-header">
        <h2>设置</h2>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <div class="panel-body">
        <!-- 虚拟人配置 -->
        <section class="config-section">
          <h3>数字人 SDK 配置</h3>
          <div class="form-group">
            <label>应用 APP ID</label>
            <input
              v-model="appState.avatar.appId"
              type="text"
              placeholder="请输入 APP ID"
            />
          </div>
          <div class="form-group">
            <label>应用 APP Secret</label>
            <input
              v-model="appState.avatar.appSecret"
              type="password"
              placeholder="请输入 APP Secret"
            />
          </div>
          <div class="button-row">
            <button
              class="btn primary"
              @click="handleConnect"
              :disabled="isConnecting || appState.avatar.connected"
            >
              {{ isConnecting ? '连接中...' : appState.avatar.connected ? '已连接' : '连接' }}
            </button>
            <button
              class="btn secondary"
              @click="handleDisconnect"
              :disabled="!appState.avatar.connected"
            >
              断开
            </button>
          </div>
        </section>

        <!-- 语音识别配置 -->
        <section class="config-section">
          <h3>语音识别配置（腾讯云ASR）</h3>
          <div class="form-group">
            <label>ASR App ID</label>
            <input
              v-model="appState.asr.appId"
              type="text"
              placeholder="请输入 ASR App ID"
            />
          </div>
          <div class="form-group">
            <label>ASR Secret ID</label>
            <input
              v-model="appState.asr.secretId"
              type="text"
              placeholder="请输入 Secret ID"
            />
          </div>
          <div class="form-group">
            <label>ASR Secret Key</label>
            <input
              v-model="appState.asr.secretKey"
              type="password"
              placeholder="请输入 Secret Key"
            />
          </div>
        </section>

        <!-- 大模型配置 -->
        <section class="config-section">
          <h3>大语言模型配置</h3>
          <div class="form-group">
            <label>模型提供商</label>
            <select v-model="appState.llm.provider" @change="handleProviderChange">
              <option
                v-for="provider in LLM_PROVIDERS"
                :key="provider.value"
                :value="provider.value"
              >
                {{ provider.label }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label>模型名称</label>
            <input
              v-model="appState.llm.model"
              type="text"
              :placeholder="currentProviderPlaceholder"
            />
            <small class="hint-text">支持自定义模型名称</small>
          </div>
          <div class="form-group">
            <label>API Key</label>
            <input
              v-model="appState.llm.apiKey"
              type="password"
              placeholder="请输入 API Key"
            />
          </div>
        </section>

        <!-- 连接状态 -->
        <div class="status-section">
          <div class="status-item">
            <span class="status-label">数字人状态：</span>
            <span :class="['status-value', appState.avatar.connected ? 'connected' : 'disconnected']">
              {{ appState.avatar.connected ? '已连接' : '未连接' }}
            </span>
          </div>
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
          <div class="save-hint">
            配置会自动保存到本地
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, inject, watch, computed } from 'vue'
import type { AppState } from '../types'
import { LLM_PROVIDERS } from '../constants'
import { appStore } from '../stores/app'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const appState = inject<AppState>('appState')!

const isConnecting = ref(false)
const errorMessage = ref('')

// 当前提供商的占位符
const currentProviderPlaceholder = computed(() => {
  const provider = LLM_PROVIDERS.find(p => p.value === appState.llm.provider)
  return provider?.defaultModels.join(', ') || '请输入模型名称'
})

// 处理提供商切换
function handleProviderChange() {
  const provider = LLM_PROVIDERS.find(p => p.value === appState.llm.provider)
  if (provider?.defaultModel) {
    appState.llm.model = provider.defaultModel
  }
}

async function handleConnect() {
  if (isConnecting.value) return

  errorMessage.value = ''
  isConnecting.value = true

  try {
    await appStore.connectAvatar()
    // 连接成功，关闭面板
    emit('close')
  } catch (error: any) {
    console.error('连接失败:', error)
    errorMessage.value = error.message || '连接失败，请检查配置信息'
  } finally {
    isConnecting.value = false
  }
}

function handleDisconnect() {
  appStore.disconnectAvatar()
  errorMessage.value = ''
}

// 当面板打开时清除错误信息
watch(() => props.visible, (newVal) => {
  if (newVal) {
    errorMessage.value = ''
  }
})
</script>

<style scoped>
.config-panel {
  position: fixed;
  inset: 0;
  z-index: 1000;
  visibility: hidden;
  opacity: 0;
  transition: all 0.3s;
}

.config-panel.visible {
  visibility: visible;
  opacity: 1;
}

.panel-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
}

.panel-content {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 400px;
  max-width: 100%;
  background: #fff;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.2);
  transform: translateX(100%);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
}

.config-panel.visible .panel-content {
  transform: translateX(0);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.panel-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  font-size: 24px;
  color: #666;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.config-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 12px;
}

.config-section h3 {
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.form-group {
  margin-bottom: 16px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  color: #666;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #4A6FA5;
}

.hint-text {
  display: block;
  margin-top: 4px;
  font-size: 11px;
  color: #999;
}

.button-row {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.btn {
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn.primary {
  background: linear-gradient(135deg, #9B7ED9 0%, #4A6FA5 100%);
  color: #fff;
}

.btn.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 111, 165, 0.3);
}

.btn.secondary {
  background: #e0e0e0;
  color: #333;
}

.btn.secondary:hover:not(:disabled) {
  background: #d0d0d0;
}

.status-section {
  padding: 16px;
  background: #f0f0f0;
  border-radius: 8px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.status-label {
  color: #666;
}

.status-value {
  font-weight: 500;
}

.status-value.connected {
  color: #28a745;
}

.status-value.disconnected {
  color: #dc3545;
}

.error-message {
  margin-top: 12px;
  padding: 10px;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 6px;
  color: #c00;
  font-size: 13px;
}

.save-hint {
  margin-top: 12px;
  font-size: 12px;
  color: #28a745;
  text-align: center;
}

/* 滚动条美化 */
.panel-body::-webkit-scrollbar {
  width: 6px;
}

.panel-body::-webkit-scrollbar-track {
  background: transparent;
}

.panel-body::-webkit-scrollbar-thumb {
  background: #d0d0d0;
  border-radius: 3px;
}
</style>
