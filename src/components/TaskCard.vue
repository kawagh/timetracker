<script setup lang="ts">
import type { Task } from '@/types/task'

defineProps<{
  task: Task
  isInProgress: boolean
  totalTimeFormatted: string
  memoInput?: string
  isExpanded?: boolean
}>()

const emit = defineEmits<{
  'start-task': []
  'stop-task': []
  'delete-task': []
  'update:memo-input': [value: string]
  'add-memo': []
  'update:is-expanded': [value: boolean]
  'delete-event': [eventId: string]
}>()
</script>

<template>
  <div class="task-container">
    <div class="task-row">
      <div class="task-name">
        <div>{{ task.name }}</div>
        <div class="task-time">合計: {{ totalTimeFormatted }}</div>
      </div>
      <button v-if="!isInProgress" @click="emit('start-task')" class="btn-success">開始</button>
      <button v-if="isInProgress" @click="emit('stop-task')" class="btn-warning">中断</button>
      <button @click="emit('delete-task')" class="btn-danger">削除</button>
    </div>
    <div class="memo-row">
      <input :value="memoInput || ''" @input="emit('update:memo-input', ($event.target as HTMLInputElement).value)"
        placeholder="メモを入力" />
      <button @click="emit('add-memo')" class="btn-secondary">メモ追加</button>
    </div>
    <div v-if="task.events.length > 0">
      <button @click="emit('update:is-expanded', !isExpanded)" class="toggle-button">
        {{ isExpanded ? `▼ イベント履歴を非表示 (${task.events.length}件)` : `▶ イベント履歴を表示 (${task.events.length}件)` }}
      </button>
      <TransitionGroup v-if="isExpanded" name="event-list" tag="div" class="memos-list">
        <div v-for="event in task.events" :key="event.id" class="memo-item">
          <span class="memo-content">{{ event.content }}</span>
          <span class="memo-time">{{ new Date(event.createdAt).toLocaleString('ja-JP') }}</span>
          <button @click="emit('delete-event', event.id)" class="btn-delete-event">×</button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.task-container {
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #f9fafb;
}

.task-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.task-name {
  flex: 1;
}

.task-time {
  font-size: 0.85em;
  color: #666;
  margin-top: 2px;
}

.memo-row {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.memo-row input {
  flex: 1;
  padding: 6px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  font-size: 0.9em;
  transition: border-color 0.2s ease;
}

.memo-row input:focus {
  outline: none;
  border-color: #2563eb;
}

.toggle-button {
  background: none;
  border: none;
  color: #2563eb;
  cursor: pointer;
  padding: 8px 0;
  font-size: 0.85em;
  text-align: left;
  width: 100%;
  margin-bottom: 5px;
  font-weight: 500;
  transition: none;
}

.toggle-button:hover {
  color: #1d4ed8;
  background: none;
  transform: none;
  box-shadow: none;
}

.memos-list {
  margin-left: 10px;
  margin-top: 10px;
}

.memo-item {
  display: flex;
  gap: 10px;
  padding: 8px 12px;
  margin-bottom: 6px;
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  align-items: center;
}

.memo-time {
  color: #666;
  font-size: 0.85em;
  white-space: nowrap;
}

.memo-content {
  flex: 1;
}

.btn-success {
  background-color: #10b981;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-success:hover {
  background-color: #059669;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.btn-success:active {
  transform: translateY(0);
}

.btn-warning {
  background-color: #f59e0b;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-warning:hover {
  background-color: #d97706;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.btn-warning:active {
  transform: translateY(0);
}

.btn-danger {
  background-color: #ef4444;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-danger:hover {
  background-color: #dc2626;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.btn-danger:active {
  transform: translateY(0);
}

.btn-secondary {
  background-color: #6b7280;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-secondary:hover {
  background-color: #4b5563;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.btn-secondary:active {
  transform: translateY(0);
}

.btn-delete-event {
  background-color: transparent;
  color: #ef4444;
  padding: 2px 6px;
  font-size: 1.2em;
  line-height: 1;
  min-width: auto;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
}

.btn-delete-event:hover {
  background-color: #fee2e2;
  transform: none;
  box-shadow: none;
}

/* イベントリストのトランジションアニメーション */
.event-list-move {
  transition: all 0.5s ease;
}

.event-list-enter-active {
  transition: all 0.3s ease;
}

.event-list-leave-active {
  transition: all 0.3s ease;
  position: absolute;
  width: calc(100% - 20px);
}

.event-list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.event-list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
