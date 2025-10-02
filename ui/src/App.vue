<template>
  <div class="app" :class="size === 'sm' ? 'size-sm' : ''">
    <header class="topbar">
      <h1>Workflow Editor</h1>
      <div class="meta">
        <label>
          Name
          <input v-model="store.workflow.name" placeholder="workflow name" />
        </label>
        <label>
          Description
          <input
            v-model="store.workflow.description"
            placeholder="description"
          />
        </label>
        <button @click="loadWorkflows">Load</button>
        <select v-model="openName">
          <option disabled value="">Select workflow…</option>
          <option v-for="w in store.available" :key="w.name" :value="w.name">
            {{ w.name }}
          </option>
        </select>
        <button :disabled="!openName" @click="openWorkflow">Open</button>
        <button @click="createWorkflow">Create (POST)</button>
        <button @click="upsertWorkflow">Upsert (PUT)</button>
        <label style="display: flex; align-items: center; gap: 6px">
          Size
          <select v-model="size">
            <option value="md">Medium</option>
            <option value="sm">Small</option>
          </select>
        </label>
      </div>
    </header>

    <main class="layout">
      <section class="canvas">
        <FlowCanvas />
      </section>
      <section class="side">
        <div class="tabs">
          <button :class="{ active: tab === 'props' }" @click="tab = 'props'">
            Properties
          </button>
          <button :class="{ active: tab === 'code' }" @click="tab = 'code'">
            Code
          </button>
        </div>
        <div class="panel" v-if="tab === 'props'">
          <PropertiesPanel />
        </div>
        <div class="panel" v-else>
          <CodeView />
        </div>
      </section>
    </main>
    <div v-if="toast" class="toast" :class="toast.type">
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import FlowCanvas from "./components/FlowCanvas.vue";
import PropertiesPanel from "./components/PropertiesPanel.vue";
import CodeView from "./components/CodeView.vue";
import { useWorkflowStore } from "./store/workflow";
import { api } from "./services/conductor";

const tab = ref<"props" | "code">("props");
const store = useWorkflowStore();
const toast = ref<{ type: "ok" | "err"; message: string } | null>(null);
const openName = ref<string>("");
const size = ref<"sm" | "md">("md");
function showOk(m: string) {
  toast.value = { type: "ok", message: m };
  setTimeout(() => (toast.value = null), 2500);
}
function showErr(e: any) {
  const m = e?.response?.data?.message || e?.message || "Error";
  toast.value = { type: "err", message: m };
  setTimeout(() => (toast.value = null), 4000);
}

async function loadWorkflows() {
  try {
    const res = await api.getAll();
    store.setAvailableWorkflows(res);
    showOk("Loaded workflows");
  } catch (e) {
    showErr(e);
  }
}

async function createWorkflow() {
  try {
    const json = store.toConductorJson();
    await api.post(json);
    showOk("Created!");
  } catch (e) {
    showErr(e);
  }
}

async function upsertWorkflow() {
  try {
    const json = store.toConductorJson();
    await api.put(json);
    showOk("Upserted!");
  } catch (e) {
    showErr(e);
  }
}

function openWorkflow() {
  try {
    // store.openByName uses available list to populate nodes
    // Ensure you clicked Load first to populate store.available
    // then pick a name and click Open
    // This will replace current canvas with selected workflow tasks
    // and focus first node
    // (If you want to merge, we can add merge mode later.)
    // @ts-ignore - method exists in store
    (store as any).openByName(openName.value);
    if (store.selected) showOk(`Opened ${openName.value}`);
  } catch (e) {
    showErr(e);
  }
}
</script>

<style scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid #eee;
}
.topbar h1 {
  font-size: 18px;
  margin: 0;
}
.meta {
  display: flex;
  gap: 8px;
  align-items: center;
}
.meta label {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 12px;
}
.meta input {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 6px;
}
.meta button {
  padding: 6px 10px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
}
.layout {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 360px;
}
.canvas {
  border-right: 1px solid #eee;
}
.side {
  display: flex;
  flex-direction: column;
}
.tabs {
  display: flex;
}
.tabs button {
  flex: 1;
  padding: 10px;
  border: none;
  border-bottom: 2px solid transparent;
  background: #f8f8f8;
  cursor: pointer;
}
.tabs button.active {
  border-bottom-color: #3b82f6;
  background: #fff;
}
.panel {
  padding: 10px;
  overflow: auto;
}
.toast {
  position: fixed;
  right: 16px;
  bottom: 16px;
  padding: 10px 12px;
  border-radius: 8px;
  color: #0a0a0a;
  background: #f3f4f6;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
}
.toast.ok {
  border-color: #22c55e;
}
.toast.err {
  border-color: #ef4444;
}
</style>
