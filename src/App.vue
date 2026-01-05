<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { storage } from './utils/storage';
import type { Task, Event } from './types/task';

const tasks = ref<Task[]>([])
const taskNameInput = ref("")
type taskId = string;
const memoInputs = ref<Record<taskId, string>>({})

const loadTasks = async () => {
  tasks.value = await storage.getTasks()
}

const addTask = async () => {
  const task: Task = {
    id: crypto.randomUUID(),
    name: taskNameInput.value.trim(),
    events: []
  }

  await storage.addTask(task)

  taskNameInput.value = ''
  await loadTasks()
}

const deleteTask = async (taskId: string) => {
  await storage.deleteTask(taskId)
  await loadTasks()
}

const startTask = async (taskId: string) => {
  const event: Event = {
    id: crypto.randomUUID(),
    taskId: taskId,
    eventType: 'start',
    content: '再開した',
    createdAt: Date.now()
  }
  await storage.addEvent(taskId, event)
  await loadTasks()
}

const stopTask = async (taskId: string) => {
  const event: Event = {
    id: crypto.randomUUID(),
    taskId: taskId,
    eventType: 'stop',
    content: '中断した',
    createdAt: Date.now()
  }
  await storage.addEvent(taskId, event)
  await loadTasks()
}

const addMemo = async (taskId: string) => {
  const memoContent = memoInputs.value[taskId]?.trim()
  if (!memoContent) return

  const event: Event = {
    id: crypto.randomUUID(),
    taskId: taskId,
    eventType: 'memo',
    content: memoContent,
    createdAt: Date.now()
  }
  await storage.addEvent(taskId, event)
  memoInputs.value[taskId] = ''
  await loadTasks()
}

onMounted(() => {
  loadTasks()
})


</script>

<template>
  <h1>TimeTracker</h1>
  <div class="add-task">
    <input v-model="taskNameInput" />
    <button @click="addTask">追加</button>
  </div>
  <div v-for="task in tasks" :key="task.id" class="task-container">
    <div class="task-row">
      <div>{{ task.name }}</div>
      <button @click="startTask(task.id)">開始</button>
      <button @click="stopTask(task.id)">中断</button>
      <button @click="deleteTask(task.id)">削除</button>
    </div>
    <div class="memo-row">
      <input v-model="memoInputs[task.id]" placeholder="メモを入力" />
      <button @click="addMemo(task.id)">メモ追加</button>
    </div>
    <div v-if="task.events.length > 0" class="memos-list">
      <div v-for="event in task.events" :key="event.id" class="memo-item">
        <span class="memo-content">{{ event.content }}</span>
        <span class="memo-time">{{ new Date(event.createdAt).toLocaleString('ja-JP') }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.add-task {
  display: flex;
  gap: 5px;
  margin-bottom: 20px;
}

.task-container {
  margin-bottom: 20px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.task-row {
  display: flex;
  gap: 5px;
  align-items: center;
  margin-bottom: 10px;
}

.memo-row {
  display: flex;
  gap: 5px;
  margin-bottom: 10px;
}

.memo-row input {
  flex: 1;
}

.memos-list {
  margin-left: 10px;
  margin-top: 10px;
}

.memo-item {
  display: flex;
  gap: 10px;
  padding: 5px;
  margin-bottom: 5px;
  background-color: #f5f5f5;
  border-radius: 3px;
}

.memo-time {
  color: #666;
  font-size: 0.85em;
  white-space: nowrap;
}

.memo-content {
  flex: 1;
}
</style>
