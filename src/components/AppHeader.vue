<script setup lang="ts">
defineProps<{
  hasEvents: boolean
}>()

defineEmits<{
  'export-csv': []
}>()
</script>

<template>
  <div class="header">
    <h1>TimeTracker</h1>
    <button @click="$emit('export-csv')" :disabled="!hasEvents" class="export-button">CSVエクスポート</button>
  </div>
</template>

<style scoped>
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

.export-button {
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

.export-button:hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.export-button:active {
  transform: translateY(0);
}

.export-button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.export-button:disabled:hover {
  background-color: #9ca3af;
  transform: none;
  box-shadow: none;
}
</style>
