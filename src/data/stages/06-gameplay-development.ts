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
      "id": "STG-06-08",
      "title": "Door System",
      "description": "实现设施门控制与状态同步。",
      "type": "system",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.3.0",
      "dependencies": [
        "STG-06-04",
        "STG-06-06",
        "STG-04-05"
      ],
      "requirements": [
        "建立统一的门注册与配置机制。",
        "服务端管理最终的门状态。",
        "客户端负责动画与声音表现。",
        "验证多人同时交互的正确性。",
        "支持后续设施封锁系统。"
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
