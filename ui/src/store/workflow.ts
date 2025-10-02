import { defineStore } from "pinia";

export type TaskType = "INLINE" | "HTTP" | "SIMPLE";
export interface TaskNode {
  id: string;
  name: string;
  type: TaskType;
  position: { x: number; y: number };
  // minimal properties per type
  expression?: string;
  http_request?: { uri: string; method: "GET" | "POST" | "PUT" | "DELETE" };
  simpleTask?: { taskDefinitionName: string; input?: Record<string, any> };
}

export interface WorkflowDef {
  name: string;
  description: string;
  version: number;
  tasks: any[];
  inputParameters: any[];
  outputParameters: Record<string, any>;
  schemaVersion: number;
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export const useWorkflowStore = defineStore("workflow", {
  state: () => ({
    nodes: [] as TaskNode[],
    selectedId: null as string | null,
    available: [] as any[],
    // endpoints positions (draggable)
    startPos: { x: 120, y: 0 } as { x: number; y: number },
    endPos: { x: 120, y: 200 } as { x: number; y: number },
    // layout gaps
    topGap: 120, // distance from Start to first task
    vGap: 100, // distance between tasks
    bottomGap: 120, // min distance from last task to End
    workflow: {
      name: "sample_workflow",
      description: "generated from editor",
      version: 1,
    } as any,
  }),
  getters: {
    selected(state) {
      return state.nodes.find((n) => n.id === state.selectedId) || null;
    },
  },
  actions: {
    addNode(type: TaskType) {
      const id = uid();
      const base: TaskNode = {
        id,
        name: `${type.toLowerCase()}_${id}`,
        type,
        position: {
          x: 180,
          y: this.startPos.y + this.topGap + this.nodes.length * this.vGap,
        },
      };
      if (type === "INLINE")
        base.expression = "(function () {\n  return 1;\n})();";
      if (type === "HTTP")
        base.http_request = { uri: "https://httpbin.org/get", method: "GET" };
      if (type === "SIMPLE")
        base.simpleTask = { taskDefinitionName: "example_task", input: {} };
      this.nodes.push(base);
      this.selectedId = id;
      this.reflow();
    },
    addAfter(afterId: string, type: TaskType) {
      const idx = this.nodes.findIndex((n) => n.id === afterId);
      const id = uid();
      const base: TaskNode = {
        id,
        name: `${type.toLowerCase()}_${id}`,
        type,
        position: { x: 180, y: this.startPos.y + this.topGap },
      };
      if (type === "INLINE")
        base.expression = "(function () {\n  return 1;\n})();";
      if (type === "HTTP")
        base.http_request = { uri: "https://httpbin.org/get", method: "GET" };
      if (type === "SIMPLE")
        base.simpleTask = { taskDefinitionName: "example_task", input: {} };
      if (idx >= 0) {
        this.nodes.splice(idx + 1, 0, base);
      } else {
        this.nodes.push(base);
      }
      this.selectedId = id;
      this.reflow();
    },
    select(id: string | null) {
      this.selectedId = id;
    },
    setStartPos(pos: { x: number; y: number }) {
      this.startPos = { ...pos };
      // when start moves, reflow tasks to keep gap
      this.reflow();
    },
    setEndPos(pos: { x: number; y: number }) {
      this.endPos = { ...pos };
    },
    updateNode(payload: Partial<TaskNode>) {
      if (!this.selectedId) return;
      const i = this.nodes.findIndex((n) => n.id === this.selectedId);
      if (i >= 0) this.nodes[i] = { ...this.nodes[i], ...payload };
    },
    deleteNode(id: string) {
      const i = this.nodes.findIndex((n) => n.id === id);
      if (i >= 0) this.nodes.splice(i, 1);
      if (this.selectedId === id) this.selectedId = this.nodes[0]?.id || null;
      this.reflow();
    },
    setAvailableWorkflows(list: any[]) {
      this.available = list;
    },

    openByName(name: string) {
      const def = (this.available || []).find((w: any) => w.name === name);
      if (def) this.fromConductor(def);
    },

    fromConductor(def: any) {
      this.workflow.name = def.name;
      this.workflow.description = def.description || "";
      this.workflow.version = def.version || 1;

      const tasks: any[] = def.tasks || [];
      const nodes: TaskNode[] = tasks.map((t: any, i: number) => {
        const id = uid();
        const type = (t.type as TaskType) || "SIMPLE";
        const node: TaskNode = {
          id,
          name:
            t.name ||
            t.taskReferenceName ||
            `${String(type).toLowerCase()}_${i + 1}`,
          type: type as TaskType,
          position: {
            x: 180,
            y: this.startPos.y + this.topGap + i * this.vGap,
          },
        };
        if (type === "INLINE") {
          node.expression = t.inputParameters?.expression || "";
        } else if (type === "HTTP") {
          node.http_request =
            t.inputParameters?.http_request ||
            ({ uri: "", method: "GET" } as any);
        } else if (type === "SIMPLE") {
          node.simpleTask = {
            taskDefinitionName: t.name || "task",
            input: t.inputParameters || {},
          };
        }
        return node;
      });
      this.nodes = nodes;
      this.selectedId = nodes[0]?.id || null;
      // set End at least bottomGap below last task
      const lastY = nodes.length
        ? nodes[nodes.length - 1].position.y
        : this.startPos.y;
      if (this.endPos.y < lastY + this.bottomGap) {
        this.endPos = { x: this.endPos.x, y: lastY + this.bottomGap };
      }
    },

    toConductorJson(): WorkflowDef {
      const tasks = this.nodes.map((n, idx) => {
        if (n.type === "INLINE") {
          return {
            name: n.name,
            taskReferenceName: `${n.name}_ref`,
            inputParameters: {
              expression: n.expression,
              evaluatorType: "graaljs",
            },
            type: "INLINE",
          };
        }
        if (n.type === "HTTP") {
          return {
            name: n.name,
            taskReferenceName: `${n.name}_ref`,
            inputParameters: {
              http_request: n.http_request,
            },
            type: "HTTP",
          };
        }
        return {
          name: n.name,
          taskReferenceName: `${n.name}_ref`,
          inputParameters: n.simpleTask?.input || {},
          type: "SIMPLE",
        };
      });

      const def: WorkflowDef = {
        name: this.workflow.name || "sample_from_editor",
        description: this.workflow.description || "generated from editor",
        version: 1,
        tasks,
        inputParameters: [],
        outputParameters: {},
        schemaVersion: 2,
      };
      return def;
    },
    reflow() {
      // re-calculate vertical positions to keep layout tidy
      this.nodes.forEach((n, i) => {
        n.position = {
          x: 180,
          y: this.startPos.y + this.topGap + i * this.vGap,
        };
      });
      // keep End at least bottomGap below last task
      const lastY = this.nodes.length
        ? this.nodes[this.nodes.length - 1].position.y
        : this.startPos.y;
      if (this.endPos.y < lastY + this.bottomGap) {
        this.endPos = { x: this.endPos.x, y: lastY + this.bottomGap };
      }
    },
  },
});
