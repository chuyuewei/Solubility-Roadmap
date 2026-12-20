import type { RoadmapItem } from "@/types/roadmap";

export const stage06: RoadmapItem = {
  "id": "STG-06",
  "title": "Gameplay Development",
  "description": "建立第一版可游玩的设施 RP 游戏基础。",
  "type": "stage",
  "status": "not_started",
  "version": "v0.3.0",
  "children": [
    {
      "id": "STG-06-01",
      "title": "Character System",
      "description": "管理角色生成、死亡与重生。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-02",
      "title": "Movement System",
      "description": "实现基础角色移动与体力。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-03",
      "title": "Camera System",
      "description": "实现游戏视角与镜头控制。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-04",
      "title": "Interaction System",
      "description": "实现物体和玩家交互。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-05",
      "title": "Inventory System",
      "description": "实现物品栏和装备管理。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-06",
      "title": "Access Control",
      "description": "实现权限等级与访问控制。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-07",
      "title": "Keycard System",
      "description": "实现门禁卡与读卡设备。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "SYS-DOOR-001",
      "title": "Door System",
      "description": "负责门体交互、权限验证、状态同步、动画表现与异常处理。先以占位模型验证核心行为，避免正式资产阻塞原型。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0",
      "dependencies": ["STG-06-04", "STG-06-06", "STG-04-05"],
      "keywords": ["Roblox server-authoritative door system", "ProximityPrompt access control", "door state replication"],
      "requirements": ["服务端拥有最终状态并验证每次请求。", "客户端只负责输入反馈、动画与音效表现。", "异常或重复请求不得产生不同步状态。", "门配置与逻辑分离，后续可复用于不同门型。"],
      "acceptanceCriteria": ["无权限玩家不能打开受限门。", "多人同时交互时服务端状态一致且无重复开关。", "客户端重连或延迟后能恢复正确门状态。", "可替换占位模型而不改动权限逻辑。"],
      "children": [
        { "id": "SYS-DOOR-STATE", "title": "State Management", "description": "建立服务端权威的门状态模型。", "type": "task", "status": "not_started", "priority": "P0", "version": "v0.3.0", "implementation": ["定义 Closed、Opening、Open、Closing、Locked 等合法状态。", "创建门配置注册与状态查询接口。", "服务端校验状态转换并处理并发请求。"], "acceptanceCriteria": ["非法状态转换会被拒绝并记录。", "重复操作不会导致状态卡死。"] },
        { "id": "SYS-DOOR-INTERACTION", "title": "Interaction & Feedback", "description": "统一近距离交互与用户反馈。", "type": "task", "status": "not_started", "priority": "P1", "version": "v0.3.0", "dependencies": ["STG-06-04"], "implementation": ["连接通用交互框架。", "呈现可交互提示与拒绝原因。", "为动画和声音保留可替换接口。"] },
        { "id": "SYS-DOOR-AUTH", "title": "Permission Validation", "description": "在服务器验证玩家是否有权执行门操作。", "type": "task", "status": "not_started", "priority": "P0", "version": "v0.3.0", "dependencies": ["STG-06-06"], "children": [
          { "id": "SYS-DOOR-AUTH-CLEARANCE", "title": "Clearance Check", "description": "按门配置验证访问等级；具体等级结构待决策。", "type": "task", "status": "not_started", "priority": "P0", "version": "v0.3.0", "keywords": ["Roblox server-side permission validation", "clearance access control"] },
          { "id": "SYS-DOOR-AUTH-OVERRIDE", "title": "Emergency Override", "description": "为未来紧急封锁或授权例外预留服务器端审计接口；规则需后续确认。", "type": "task", "status": "not_started", "priority": "P2", "version": "v0.3.0" }
        ]},
        { "id": "SYS-DOOR-NETWORK", "title": "Network Synchronization", "description": "同步门状态并处理延迟、重复请求与玩家离开场景。", "type": "task", "status": "not_started", "priority": "P0", "version": "v0.3.0", "dependencies": ["STG-04-05", "SYS-DOOR-STATE"] },
        { "id": "SYS-DOOR-QA", "title": "Door System Validation", "description": "覆盖正常交互、拒绝访问、并发与网络异常测试。", "type": "task", "status": "not_started", "priority": "P1", "version": "v0.3.0", "dependencies": ["SYS-DOOR-STATE", "SYS-DOOR-AUTH", "SYS-DOOR-NETWORK"], "acceptanceCriteria": ["多人服务器测试通过。", "所有权限决策由服务端完成。", "状态可观测且出现错误时可诊断。"] }
      ]
    },
    {
      "id": "STG-06-09",
      "title": "Elevator System",
      "description": "实现设施电梯与楼层选择。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-10",
      "title": "Department System",
      "description": "实现部门与队伍管理。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-11",
      "title": "Rank System",
      "description": "实现职位等级与权限关系。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-12",
      "title": "Uniform System",
      "description": "实现部门制服自动分配。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-13",
      "title": "Loadout System",
      "description": "实现部门装备分配。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-14",
      "title": "Deployment System",
      "description": "实现玩家部署与出生选择。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-15",
      "title": "Interface Foundation",
      "description": "建立基础用户界面。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    },
    {
      "id": "STG-06-16",
      "title": "Gameplay HUD",
      "description": "实现玩家状态与交互显示。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0"
    }
  ]
};
