<template>
  <div v-if="sel" class="panel">
    <h3 style="margin: 0 0 8px 0">{{ sel.name }}</h3>

    <label>
      Name
      <input v-model="sel.name" />
    </label>

    <label>
      Task Type
      <select v-model="sel.type">
        <option>INLINE</option>
        <option>HTTP</option>
        <option>SIMPLE</option>
      </select>
    </label>

    <template v-if="sel.type === 'INLINE'">
      <label>
        Expression (graaljs)
        <textarea
          v-model="sel.expression"
          rows="6"
          spellcheck="false"
        ></textarea>
      </label>
    </template>

    <template v-else-if="sel.type === 'HTTP'">
      <label
        >URL <input v-model="sel.http_request!.uri" placeholder="https://"
      /></label>
      <label>
        Method
        <select v-model="sel.http_request!.method">
          <option>GET</option>
          <option>POST</option>
          <option>PUT</option>
          <option>DELETE</option>
        </select>
      </label>
    </template>

    <template v-else>
      <label
        >Task Definition
        <input
          v-model="sel.simpleTask!.taskDefinitionName"
          placeholder="task name"
      /></label>
    </template>
  </div>
  <div v-else>
    <p style="color: #6b7280">Select a task to edit its properties.</p>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useWorkflowStore } from "../store/workflow";

const store = useWorkflowStore();
const { selected: sel } = storeToRefs(store);
</script>

<style scoped>
.panel {
  display: grid;
  gap: 10px;
}
label {
  display: grid;
  gap: 6px;
  font-size: 12px;
}
input,
select,
textarea {
  padding: 8px 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace;
}
</style>
