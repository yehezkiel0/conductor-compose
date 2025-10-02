import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import "./style.scss";
import { useWorkflowStore } from "./store/workflow";

const app = createApp(App);
app.use(createPinia());
app.mount("#app");

// Expose a quick helper for opening workflows via DevTools console
// Usage: window.__openWorkflow('workflow_name') after clicking Load
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(window as any).__openWorkflow = (name: string) => {
  const store = useWorkflowStore();
  // @ts-ignore method is mixed in dynamically
  (store as any).openByName(name);
};
