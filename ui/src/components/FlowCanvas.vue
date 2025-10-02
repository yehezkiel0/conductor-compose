<template>
  <div class="flow-wrap">
    <VueFlow
      :nodes="nodes"
      :edges="edges"
      :fit-view-on-init="true"
      class="basic-flow"
      @node-click="onNodeClick"
      @node-drag-stop="onDragStop"
    >
      <template #node-task="{ id, data }">
        <TaskNode
          :id="id"
          :data="data"
          @delete="del(id)"
          @add-after="(t:any) => addAfter(id, t)"
        />
      </template>
      <template #node-start>
        <div class="endpoint start">Start</div>
      </template>
      <template #node-end>
        <div class="endpoint end">End</div>
      </template>
    </VueFlow>
    <div class="plus-pop">
      <button @click="add('INLINE')">+ INLINE</button>
      <button @click="add('HTTP')">+ HTTP</button>
      <button @click="add('SIMPLE')">+ SIMPLE</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { VueFlow } from "@vue-flow/core";
import TaskNode from "./TaskNode.vue";
import "@vue-flow/core/dist/style.css";
import "@vue-flow/core/dist/theme-default.css";
import { useWorkflowStore, type TaskType } from "../store/workflow";

const store = useWorkflowStore();
const nodes = computed(() => {
  const arr: any[] = [];
  // start node (draggable)
  arr.push({
    id: "start",
    position: store.startPos,
    data: {},
    type: "start" as const,
  });
  // task nodes
  store.nodes.forEach((n) =>
    arr.push({ id: n.id, position: n.position, data: n, type: "task" as const })
  );
  // end node at stored position
  arr.push({
    id: "end",
    position: store.endPos,
    data: {},
    type: "end" as const,
  });
  return arr;
});

const edges = computed({
  get: () => {
    const arr: any[] = [];
    // start -> first task
    if (store.nodes.length)
      arr.push({
        id: "e-start-first",
        source: "start",
        target: store.nodes[0].id,
      });
    // between tasks
    store.nodes.slice(0, -1).forEach((n, i) =>
      arr.push({
        id: `e${n.id}-${store.nodes[i + 1].id}`,
        source: n.id,
        target: store.nodes[i + 1].id,
      })
    );
    // last -> end
    if (store.nodes.length)
      arr.push({
        id: "e-last-end",
        source: store.nodes[store.nodes.length - 1].id,
        target: "end",
      });
    return arr;
  },
  set: () => {},
});

function add(t: TaskType) {
  store.addNode(t);
}
function onNodeClick(e: any) {
  store.select(e.node.id);
}
function onDragStop(e: any) {
  const id = e.node.id;
  const pos = e.node.position;
  if (id === "start") {
    store.setStartPos(pos);
    return;
  }
  if (id === "end") {
    store.setEndPos(pos);
    return;
  }
  const node = store.nodes.find((n) => n.id === id);
  if (node) node.position = pos;
}
function del(id: string) {
  (store as any).deleteNode(id);
}
function addAfter(id: string, t: TaskType) {
  (store as any).addAfter(id, t);
}
</script>

<style scoped>
.flow-wrap {
  position: relative;
  height: 100%;
}
.basic-flow {
  height: 100%;
}
</style>
