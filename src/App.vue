<script setup lang="ts">
import { onMounted, onUnmounted, ref, type Ref } from 'vue';
import { storage } from './utils/storage';
import type { Task, Event } from './types/task';

const tasks = ref<Task[]>([])
const taskNameInput = ref("")
const taskNameError = ref("")
type taskId = string;
const memoInputs = ref<Record<taskId, string>>({})
const expandedTasks = ref<Record<taskId, boolean>>({})
const currentTime = ref(Date.now())

const loadTasks = async () => {
  tasks.value = await storage.getTasks()
}

const addTask = async () => {
  const taskName = taskNameInput.value.trim()
  if (!taskName) {
    taskNameError.value = 'タスク名を入力してください'
    return
  }

  const task: Task = {
    id: crypto.randomUUID(),
    name: taskName,
    events: []
  }

  await storage.addTask(task)

  taskNameInput.value = ''
  taskNameError.value = ''
  await loadTasks()
}

const deleteTask = async (taskId: string) => {
  await storage.deleteTask(taskId)
  await loadTasks()
}

const startTask = async (taskId: string) => {
  // 他の進行中のタスクをすべて停止する
  const inProgressTasks = tasks.value.filter(task =>
    task.id !== taskId && isTaskInProgress(task)
  )

  for (const task of inProgressTasks) {
    const stopEvent: Event = {
      id: crypto.randomUUID(),
      taskId: task.id,
      eventType: 'stop',
      content: '自動中断',
      createdAt: Date.now()
    }
    await storage.addEvent(task.id, stopEvent)
  }

  // 指定されたタスクを開始する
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

const deleteEvent = async (taskId: string, eventId: string) => {
  await storage.deleteEvent(taskId, eventId)
  await loadTasks()
}

const toggleExpand = (taskId: string) => {
  expandedTasks.value[taskId] = !expandedTasks.value[taskId]
}

const isTaskInProgress = (task: Task): boolean => {
  const startStopEvents = task.events.filter(e => e.eventType === 'start' || e.eventType === 'stop')
  if (startStopEvents.length === 0) return false

  const latestEvent = startStopEvents.reduce((latest, current) => {
    return current.createdAt > latest.createdAt ? current : latest
  })

  return latestEvent.eventType === 'start'
}

const calculateTotalTime = (task: Task): number => {
  const startStopEvents = task.events
    .filter(e => e.eventType === 'start' || e.eventType === 'stop')
    .sort((a, b) => a.createdAt - b.createdAt)

  if (startStopEvents.length === 0) return 0

  let totalTime = 0
  let startTime: number | null = null

  for (const event of startStopEvents) {
    if (event.eventType === 'start') {
      startTime = event.createdAt
    } else if (event.eventType === 'stop' && startTime !== null) {
      totalTime += event.createdAt - startTime
      startTime = null
    }
  }

  // 現在進行中の場合、現在時刻までの時間を加算
  if (startTime !== null) {
    totalTime += currentTime.value - startTime
  }

  return totalTime
}

const formatTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}時間${minutes}分`
  } else if (minutes > 0) {
    return `${minutes}分${seconds}秒`
  } else {
    return `${seconds}秒`
  }
}

const exportToCSV = () => {
  // CSVヘッダー
  const headers = ['タスク名', 'イベントタイプ', '内容', '日時']
  const rows = [headers]

  // 各タスクのイベントをCSV行に変換
  for (const task of tasks.value) {
    for (const event of task.events) {
      const eventTypeMap = {
        'start': '開始',
        'stop': '中断',
        'memo': 'メモ'
      }
      const row = [
        task.name,
        eventTypeMap[event.eventType],
        event.content,
        new Date(event.createdAt).toLocaleString('ja-JP')
      ]
      rows.push(row)
    }
  }

  // CSV文字列を作成
  const csvContent = rows.map(row =>
    row.map(cell => `"${cell}"`).join(',')
  ).join('\n')

  // BOM付きのCSVを作成（Excelで文字化けしないように）
  const bom = '\uFEFF'
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' })

  // ダウンロードリンクを作成してクリック
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `timetracker_${new Date().toISOString().slice(0, 10)}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const intervalId: Ref<number | null> = ref(null)

onMounted(() => {
  loadTasks()

  // 1秒ごとに現在時刻を更新
  intervalId.value = window.setInterval(() => {
    currentTime.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  if (intervalId.value !== null) {
    clearInterval(intervalId.value)
  }
})


</script>

<template>
  <div class="app-container">
    <div class="header">
      <h1>TimeTracker</h1>
      <button @click="exportToCSV" class="export-button">CSVエクスポート</button>
    </div>
    <div class="add-task">
      <input v-model="taskNameInput" @input="taskNameError = ''" />
      <button @click="addTask" class="btn-primary">追加</button>
    </div>
    <div class="error-message" :class="{ 'error-hidden': !taskNameError }">{{ taskNameError || 'あ' }}</div>
    <div v-for="task in tasks" :key="task.id" class="task-container">
      <div class="task-row">
        <div class="task-name">
          <div>{{ task.name }}</div>
          <div class="task-time">合計: {{ formatTime(calculateTotalTime(task)) }}</div>
        </div>
        <button v-if="!isTaskInProgress(task)" @click="startTask(task.id)" class="btn-success">開始</button>
        <button v-if="isTaskInProgress(task)" @click="stopTask(task.id)" class="btn-warning">中断</button>
        <button @click="deleteTask(task.id)" class="btn-danger">削除</button>
      </div>
      <div class="memo-row">
        <input v-model="memoInputs[task.id]" placeholder="メモを入力" />
        <button @click="addMemo(task.id)" class="btn-secondary">メモ追加</button>
      </div>
      <div v-if="task.events.length > 0">
        <button @click="toggleExpand(task.id)" class="toggle-button">
          {{ expandedTasks[task.id] ? `▼ イベント履歴を非表示 (${task.events.length}件)` : `▶ イベント履歴を表示 (${task.events.length}件)`
          }}
        </button>
        <div v-if="expandedTasks[task.id]" class="memos-list">
          <div v-for="event in task.events" :key="event.id" class="memo-item">
            <span class="memo-content">{{ event.content }}</span>
            <span class="memo-time">{{ new Date(event.createdAt).toLocaleString('ja-JP') }}</span>
            <button @click="deleteEvent(task.id, event.id)" class="btn-delete-event">×</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  width: 400px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  font-size: 1.5em;
}

button {
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  transition: all 0.2s ease;
  font-weight: 500;
}

button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

button:active {
  transform: translateY(0);
}

.export-button {
  background-color: #2563eb;
  color: white;
}

.export-button:hover {
  background-color: #1d4ed8;
}

.btn-primary {
  background-color: #2563eb;
  color: white;
}

.btn-primary:hover {
  background-color: #1d4ed8;
}

.btn-success {
  background-color: #10b981;
  color: white;
}

.btn-success:hover {
  background-color: #059669;
}

.btn-warning {
  background-color: #f59e0b;
  color: white;
}

.btn-warning:hover {
  background-color: #d97706;
}

.btn-danger {
  background-color: #ef4444;
  color: white;
}

.btn-danger:hover {
  background-color: #dc2626;
}

.btn-secondary {
  background-color: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background-color: #4b5563;
}

.add-task {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.add-task input {
  flex: 1;
  padding: 6px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  font-size: 0.9em;
  transition: border-color 0.2s ease;
}

.add-task input:focus {
  outline: none;
  border-color: #2563eb;
}

.error-message {
  color: #ef4444;
  font-size: 0.85em;
  margin-top: -15px;
  margin-bottom: 15px;
  padding-left: 4px;
  min-height: 1.2em;
}

.error-hidden {
  visibility: hidden;
}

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

.btn-delete-event {
  background-color: transparent;
  color: #ef4444;
  padding: 2px 6px;
  font-size: 1.2em;
  line-height: 1;
  min-width: auto;
  transition: all 0.2s ease;
}

.btn-delete-event:hover {
  background-color: #fee2e2;
  transform: none;
  box-shadow: none;
}
</style>
