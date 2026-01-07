<script setup lang="ts">
defineProps<{
  modelValue: string
  errorMessage: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
  'add-task': []
}>()
</script>

<template>
  <div class="add-task">
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      placeholder="タスク名を入力してください"
    />
    <button @click="$emit('add-task')" class="btn-primary">追加</button>
  </div>
  <div class="error-message" :class="{ 'error-hidden': !errorMessage }">{{ errorMessage || 'あ' }}</div>
</template>

<style scoped>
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

.btn-primary {
  background-color: #2563eb;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-primary:hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.btn-primary:active {
  transform: translateY(0);
}
</style>
