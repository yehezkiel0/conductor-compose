<template>
  <div class="task-node">
    <div class="node-header">
      <div class="node-head">
        <span class="node-title">{{ data.name }}</span>
        <span class="node-ref">{{ data.name }}_ref</span>
      </div>
      <span class="node-type" :class="data.type.toLowerCase()">{{
        data.type
      }}</span>
      <button
        class="node-close"
        title="Delete"
        aria-label="Delete"
        @click.stop="$emit('delete')"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 6L6 18M6 6l12 12"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
    <div class="node-body">
      <template v-if="data.type === 'INLINE'">
        <code class="mono">{{ short(data.expression || "") }}</code>
      </template>
      <template v-else-if="data.type === 'HTTP'">
        <code class="mono"
          >{{ data.http_request?.method }}
          {{ short(data.http_request?.uri || "") }}</code
        >
      </template>
      <template v-else>
        <code class="mono">{{ data.simpleTask?.taskDefinitionName }}</code>
      </template>
    </div>
    <button class="node-plus" title="Add after" @click.stop="toggleMenu">
      +
    </button>
    <div v-if="menu" class="plus-menu" @click.stop>
      <button @click="choose('INLINE')">INLINE</button>
      <button @click="choose('HTTP')">HTTP</button>
      <button @click="choose('SIMPLE')">SIMPLE</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
defineProps<{ id: string; data: any }>();
const emit = defineEmits(["delete", "add-after"]);
const menu = ref(false);
function toggleMenu() {
  menu.value = !menu.value;
}
function choose(t: "INLINE" | "HTTP" | "SIMPLE") {
  emit("add-after", t);
  menu.value = false;
}
function short(s: string) {
  if (!s) return "";
  return s.length > 42 ? s.slice(0, 42) + "…" : s;
}
</script>

<style scoped>
.task-node {
  position: relative;
  min-width: 200px;
  max-width: 320px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.08);
}
.node-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  border-bottom: 1px solid #f1f5f9;
}
.node-head {
  display: grid;
}
.node-title {
  font-weight: 600;
  font-size: 13px;
}
.node-ref {
  font-size: 11px;
  color: #9aa3af;
}
.node-type {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  color: #334155;
  background: #f8fafc;
}
.node-type.inline {
  border-color: #7dd3fc;
  background: #ecfeff;
}
.node-type.http {
  border-color: #fca5a5;
  background: #fff1f2;
}
.node-type.simple {
  border-color: #a7f3d0;
  background: #ecfdf5;
}
.node-body {
  padding: 6px 8px;
  color: #475569;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace;
  font-size: 11px;
}
.node-close {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
.node-close:hover {
  background: #fff5f5;
  border-color: #fecaca;
  color: #dc2626;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
}
.node-close:focus {
  outline: 2px solid #fecaca;
  outline-offset: 1px;
}
.node-plus {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: -18px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}
.node-plus:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
.plus-menu {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: -110px;
  display: grid;
  gap: 4px;
  padding: 6px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 10;
}
.plus-menu button {
  padding: 6px 8px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 12px;
}
.plus-menu button:hover {
  background: #f8fafc;
}
</style>
