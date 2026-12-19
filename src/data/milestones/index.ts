import type { RoadmapItem } from "@/types/roadmap";

export const milestones: RoadmapItem[] = [
  {
    id: "MS-01",
    title: "Playable Prototype",
    type: "milestone",
    status: "not_started",
    version: "v0.3.0",
    description:
      "首个可正常进入、部署、移动和交互的设施 RP 原型。",
    requirements: [
      "玩家能够选择部门并部署。",
      "设施门禁系统可以正常运行。",
      "基础交互与装备分配正常。",
      "通过多人联机测试。",
    ],
  },
  {
    id: "MS-02",
    title: "Closed Alpha",
    type: "milestone",
    status: "not_started",
    version: "v0.5.0",
    description:
      "完成设施、研究、收容失效与应急响应的核心玩法循环。",
  },
  {
    id: "MS-03",
    title: "Closed Beta",
    type: "milestone",
    status: "not_started",
    version: "v0.7.5",
    description:
      "主要游戏内容和系统集成完成，开始小规模外部测试。",
  },
  {
    id: "MS-04",
    title: "Open Beta",
    type: "milestone",
    status: "not_started",
    version: "v0.9.0",
    description:
      "游戏达到公开测试要求，开始收集玩家反馈。",
  },
  {
    id: "MS-05",
    title: "Full Release",
    type: "milestone",
    status: "not_started",
    version: "v1.0.0",
    description:
      "完成正式版本发布，并进入持续维护阶段。",
  },
];
