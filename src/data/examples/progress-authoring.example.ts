import type { RoadmapItem } from "@/types/roadmap";

/** Type-checked authoring examples only. Not imported by the production roadmap. */
export const progressAuthoringExample: RoadmapItem[] = [
  {
    id: "EX-SYS-DOOR", title: "Door System", type: "system", status: "in_progress", description: "聚合容器；任务进度由子任务汇总。",
    children: [
      { id: "EX-TASK-ARCH", title: "Door Architecture", type: "task", status: "completed", description: "一次性交付工作。" },
      { id: "EX-SYS-INTERACTION", title: "Interaction Handling", type: "system", status: "in_progress", description: "嵌套聚合容器。", children: [
        { id: "EX-TASK-INTERACTION", title: "Interaction Detection", type: "task", status: "in_progress", description: "一次性交付任务。" },
        { id: "EX-INFO-NOTE", title: "Interaction Notes", type: "task", status: "not_started", workKind: "informational", description: "说明项，不进入工作量。" },
      ] },
    ],
  },
  {
    id: "EX-ASSET-KEYCARD", title: "Keycard Reader", type: "asset", status: "in_progress", description: "资产容器；只有真实的结构任务计入制作进度。",
    asset: { category: "Prop", production: { workflowId: "custom-model", phases: [{ id: "model", title: "Modeling", taskIds: ["EX-TASK-MODEL"] }] } },
    children: [
      { id: "EX-TASK-MODEL", title: "Mesh Modeling", type: "task", status: "completed", description: "共享资产只在其所属结构位置统计一次。" },
      { id: "EX-TASK-IMPORT", title: "Roblox Import", type: "task", status: "not_started", description: "一次性交付任务。" },
    ],
  },
  { id: "EX-SYS-CONSUMER-A", title: "Security Checkpoint", type: "system", status: "not_started", description: "资产消费者示例；关系引用不复制资产任务。", assetIds: ["EX-ASSET-KEYCARD"] },
  { id: "EX-SYS-CONSUMER-B", title: "Elevator System", type: "system", status: "not_started", description: "另一个消费者；不改变资产结构归属。", assetIds: ["EX-ASSET-KEYCARD"] },
  { id: "EX-ATOMIC-SYSTEM", title: "One-off Logging Setup", type: "system", status: "not_started", workKind: "deliverable", description: "独立的一次性交付，但节点类型并非 task；通过显式语义纳入。" },
  { id: "EX-OPS-TOOL", title: "Build Monitoring Tools", type: "task", status: "completed", workKind: "deliverable", description: "Live Operations 下仍可计入的一次性工具建设示例。" },
  { id: "EX-OPS-DAILY", title: "Daily Server Monitoring", type: "operations", status: "not_started", workKind: "recurring", description: "持续运维活动，不进入一次性交付分母。" },
  {
    id: "EX-MS-PROTOTYPE", title: "Playable Prototype", type: "milestone", status: "not_started", version: "v0.3.0", scopeMode: "dynamic", approvalState: "not_assessed", description: "动态结构范围示例。",
    scopeIds: ["EX-SYS-DOOR", "EX-ASSET-KEYCARD", "EX-TASK-ARCH"], acceptanceCriteria: ["由维护者明确记录可验证的验收条件。"],
  },
  {
    id: "EX-MS-V1", title: "Version 1.0 Scope", type: "milestone", status: "not_started", version: "v1.0.0", scopeMode: "fixed", approvalState: "pending_review", description: "固定范围示例：逐项列出版本内叶级交付任务，后续加到容器的工作不会自动加入。",
    scopeIds: ["EX-TASK-ARCH", "EX-TASK-INTERACTION", "EX-TASK-MODEL", "EX-TASK-IMPORT", "EX-OPS-TOOL"],
  },
];
