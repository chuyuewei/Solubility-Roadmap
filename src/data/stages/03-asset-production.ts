import type { RoadmapItem } from "@/types/roadmap";

export const stage03: RoadmapItem = {
  "id": "STG-03",
  "title": "Asset Production",
  "description": "负责游戏所需资源的搜索、制作、优化与管理。",
  "type": "stage",
  "status": "not_started",
  "version": "v0.0.2",
  "children": [
    {
      "id": "STG-03-01",
      "title": "Asset Planning",
      "description": "建立资产需求与优先级清单。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-02",
      "title": "Asset Research",
      "description": "寻找符合需求的模型、音效和材质。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2",
      "resources": [
        {
          "title": "Roblox Creator Store",
          "url": "https://create.roblox.com/store"
        },
        {
          "title": "Sketchfab",
          "url": "https://sketchfab.com/"
        },
        {
          "title": "Poly Haven",
          "url": "https://polyhaven.com/"
        },
        {
          "title": "ambientCG",
          "url": "https://ambientcg.com/"
        },
        {
          "title": "Freesound",
          "url": "https://freesound.org/"
        }
      ]
    },
    {
      "id": "STG-03-03",
      "title": "License Verification",
      "description": "确认资源来源及使用授权。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-04",
      "title": "3D Modeling",
      "description": "制作游戏需要的三维模型。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-05",
      "title": "Architecture Assets",
      "description": "准备墙体、地板与模块化建筑。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-06",
      "title": "Facility Assets",
      "description": "制作门、终端与设施设备。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2",
      "keywords": [
        "industrial blast door",
        "modular facility corridor",
        "security access panel",
        "keycard reader prop"
      ],
      "dependencies": ["STG-02-01"],
      "asset": {
        "category": "Facility architecture / props",
        "acquisition": ["Placeholder", "Custom", "Search"],
        "productionTools": ["Roblox Studio", "Blender (optional)"],
        "importFormats": ["FBX", "OBJ"],
        "license": { "name": "To verify per candidate", "verified": false },
        "specifications": {
          "textureResolution": "TBD per asset tier",
          "collision": "Simple collision; validate player clearance",
          "pivot": "Consistent doorway center / floor datum",
          "notes": ["Use blockout geometry until the final acquisition method is decided.", "Do not treat free marketplace assets as automatically reusable."]
        },
        "productionSteps": ["Collect references", "Define scale and performance budget", "Search and compare candidates", "Verify license and attribution", "Blockout or model", "Optimize geometry and textures", "Import and configure collision", "Test in a representative facility scene"],
        "integration": ["Validate Roblox scale", "Set names and pivots", "Configure collision and material", "Test performance in Studio"],
        "maintenance": ["Track source and version", "Review license conditions", "Replace placeholder when approved"],
        "placeholder": true
      }
    },
    {
      "id": "STG-03-07",
      "title": "Military Assets",
      "description": "准备游戏军事部门所需装备。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-08",
      "title": "Containment Assets",
      "description": "准备收容区域与原创实体资产。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-09",
      "title": "Character Assets",
      "description": "制作角色制服及配饰。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-10",
      "title": "Animation Assets",
      "description": "制作角色动作与交互动画。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-11",
      "title": "Audio Assets",
      "description": "寻找和制作环境音及交互音效。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-12",
      "title": "Graphic Assets",
      "description": "制作图标、标志与界面素材。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-13",
      "title": "Asset Optimization",
      "description": "优化模型、纹理和碰撞体。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-14",
      "title": "Asset Integration",
      "description": "将资源导入 Roblox Studio 并验证。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    },
    {
      "id": "STG-03-15",
      "title": "Asset Library",
      "description": "整理可重复使用的资产库。",
      "type": "asset",
      "status": "not_started",
      "priority": "P0",
      "version": "v0.0.2"
    }
  ]
};
