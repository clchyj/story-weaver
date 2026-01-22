<template>
  <div class="chat-input">
    <input
      v-model="inputText"
      type="text"
      :placeholder="placeholder"
      :disabled="disabled"
      @keyup.enter="handleSend"
    />
    <button
      class="voice-btn"
      :class="{ listening: isListening }"
      @click="$emit('voice')"
      :disabled="disabled"
    >
      {{ isListening ? '🔴' : '🎤' }}
    </button>
    <button
      class="send-btn"
      @click="handleSend"
      :disabled="disabled || !inputText.trim()"
    >
      发送
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  disabled?: boolean
  isListening?: boolean
  placeholder?: string
}>()

const emit = defineEmits<{
  send: [text: string]
  voice: []
}>()

const inputText = ref('')

function handleSend() {
  if (!inputText.value.trim()) return
  emit('send', inputText.value)
  inputText.value = ''
}
</script>

<style scoped>
.chat-input {
  display: flex;
  gap: 8px;
  align-items: center;
}

.chat-input input {
  flex: 1;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  color: #fff;
  font-size: 14px;
  outline: none;
  transition: all 0.3s;
}

.chat-input input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.chat-input input:focus {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.4);
}

.chat-input input:disabled {
  opacity: 0.5;
}

.voice-btn,
.send-btn {
  padding: 10px 16px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.voice-btn {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.voice-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.3);
}

.voice-btn.listening {
  background: rgba(255, 59, 48, 0.6);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.send-btn {
  background: linear-gradient(135deg, #9B7ED9 0%, #4A6FA5 100%);
  color: #fff;
  font-weight: 500;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 111, 165, 0.4);
}

.voice-btn:disabled,
.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
