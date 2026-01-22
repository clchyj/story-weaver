<template>
  <div class="choice-panel">
    <div class="choice-title">做出你的选择</div>
    <div class="choice-list">
      <button
        v-for="(choice, index) in choices"
        :key="choice.id"
        class="choice-btn"
        @click="$emit('select', choice.id)"
      >
        <span class="choice-index">{{ index + 1 }}</span>
        <span class="choice-text">{{ choice.text }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Choice } from '../types'

defineProps<{
  choices: Choice[]
}>()

defineEmits<{
  select: [choiceId: string]
}>()
</script>

<style scoped>
.choice-panel {
  position: absolute;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 600px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  animation: slideUp 0.4s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.choice-title {
  text-align: center;
  color: #fff;
  font-size: 16px;
  margin-bottom: 16px;
  opacity: 0.8;
}

.choice-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.choice-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #fff;
  cursor: pointer;
  text-align: left;
  font-size: 15px;
  transition: all 0.3s;
}

.choice-btn:hover {
  background: rgba(155, 126, 217, 0.3);
  border-color: rgba(155, 126, 217, 0.5);
  transform: translateX(8px);
}

.choice-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #9B7ED9 0%, #4A6FA5 100%);
  border-radius: 50%;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.choice-text {
  flex: 1;
  line-height: 1.4;
}
</style>
