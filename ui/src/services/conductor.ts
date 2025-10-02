import axios from "axios";
import type { WorkflowDef } from "../store/workflow";

const baseURL = (import.meta as any).env?.VITE_CONDUCTOR_URL || "";

export const api = {
  async getAll() {
    const { data } = await axios.get(`${baseURL}/api/metadata/workflow`);
    return data;
  },
  async post(body: WorkflowDef) {
    const { data } = await axios.post(`${baseURL}/api/metadata/workflow`, body);
    return data;
  },
  async put(body: WorkflowDef | WorkflowDef[]) {
    // send exactly what caller passes (object or array), compatible with different Conductor versions
    const { data } = await axios.put(`${baseURL}/api/metadata/workflow`, body);
    return data;
  },
};
