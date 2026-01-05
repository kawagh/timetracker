<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { storage } from './utils/storage';
import type { Task } from './types/task';

const tasks = ref<Task[]>([])
const taskNameInput = ref("")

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
  <div v-for="task in tasks" :key="task.id">
    <div class="task-row">
      <div>{{ task.name }}</div>
      <button @click="deleteTask(task.id)">削除</button>
    </div>
  </div>
</template>

<style scoped>
.add-task {
  display: flex;
}

.task-row {
  display: flex;
}
</style>
