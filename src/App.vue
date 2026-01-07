<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, type Ref } from 'vue';
import { storage } from './utils/storage';
import type { Task, Event } from './types/task';
import AppHeader from './components/AppHeader.vue';
import AddTaskForm from './components/AddTaskForm.vue';
import TaskCard from './components/TaskCard.vue';

const tasks = ref<Task[]>([])
const taskNameInput = ref("")
const taskNameError = ref("")
type taskId = string;
const memoInputs = ref<Record<taskId, string>>({})
const expandedTasks = ref<Record<taskId, boolean>>({})
const currentTime = ref(Date.now())

// 最新イベント時刻でソートされたタスク
const sortedTasks = computed(() => {
  return [...tasks.value].sort((a, b) => {
    const aLatestTime = a.events.length > 0
      ? Math.max(...a.events.map(e => e.createdAt))
      : 0
    const bLatestTime = b.events.length > 0
      ? Math.max(...b.events.map(e => e.createdAt))
      : 0
    return bLatestTime - aLatestTime // 降順（新しい順）
  })
})

// イベント履歴が存在するかどうか
const hasEvents = computed(() => {
  return tasks.value.some(task => task.events.length > 0)
})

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
  expandedTasks.value[taskId] = true
  await loadTasks()
}

const deleteEvent = async (taskId: string, eventId: string) => {
  await storage.deleteEvent(taskId, eventId)
  await loadTasks()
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

// エラーメッセージをクリアする処理を関数化
const clearError = () => {
  taskNameError.value = ''
}
</script>

<template>
  <div class="app-container">
    <AppHeader :has-events="hasEvents" @export-csv="exportToCSV" />

    <AddTaskForm
      v-model="taskNameInput"
      :error-message="taskNameError"
      @update:model-value="clearError"
      @add-task="addTask"
    />

    <div v-if="tasks.length === 0" class="empty-state">
      <p>タスクがありません</p>
      <p class="empty-hint">上の入力欄からタスクを追加してください</p>
    </div>

    <TransitionGroup v-else name="task-list" tag="div">
      <TaskCard
        v-for="task in sortedTasks"
        :key="task.id"
        :task="task"
        :is-in-progress="isTaskInProgress(task)"
        :total-time-formatted="formatTime(calculateTotalTime(task))"
        v-model:memo-input="memoInputs[task.id]"
        v-model:is-expanded="expandedTasks[task.id]"
        @start-task="startTask(task.id)"
        @stop-task="stopTask(task.id)"
        @delete-task="deleteTask(task.id)"
        @add-memo="addMemo(task.id)"
        @delete-event="deleteEvent(task.id, $event)"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.app-container {
  width: 400px;
}

/* トランジションアニメーション */
.task-list-move {
  transition: all 0.5s ease;
}

.task-list-enter-active {
  transition: all 0.3s ease;
}

.task-list-leave-active {
  transition: all 0.3s ease;
  position: absolute;
  width: 100%;
}

.task-list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.task-list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* 空の状態 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #9ca3af;
}

.empty-state p {
  margin: 0;
  font-size: 1.1em;
}

.empty-hint {
  margin-top: 10px;
  font-size: 0.9em;
  color: #d1d5db;
}
</style>
