<template>
  <div>
    <div style="display: flex; gap: 8px; margin-bottom: 8px">
      <button @click="refresh">Refresh</button>
      <button @click="copy">Copy</button>
    </div>
    <pre><code>{{ json }}</code></pre>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useWorkflowStore } from "../store/workflow";

const store = useWorkflowStore();
const json = computed(() => JSON.stringify(store.toConductorJson(), null, 2));

function refresh() {
  /* auto-computed */
}
async function copy() {
  await navigator.clipboard.writeText(json.value);
}
</script>

<style scoped>
pre {
  background: #0b1020;
  color: #e5e7eb;
  padding: 10px;
  border-radius: 8px;
  font-size: 12px;
  max-height: 70vh;
  overflow: auto;
}
</style>
