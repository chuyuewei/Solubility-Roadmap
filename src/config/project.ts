export const projectConfig = {
  name: "Solubility",

  displayName: "SOLUBILITY",

  title: "Development Roadmap",

  /** Game release version. Keep distinct from the roadmap website package version. */
  gameVersion: "v0.0.0",

  /** Roadmap application version; mirrors package.json for display/diagnostics only. */
  websiteVersion: "0.1.0",

  gameStatus: "Pre-Production",

  platform: "Roblox",

  engine: "Roblox Studio",

  developmentModel: "Solo + AI",

  currentStageId: "STG-01",

  description:
    "设施、军事、收容题材的微严肃角色扮演游戏开发计划。",

  genres: [
    "Facility",
    "Military",
    "Containment",
  ],

  roadmap: {
    minZoom: 0.08,

    maxZoom: 2,

    defaultZoom: 0.9,

    showGrid: true,

    showMinimap: true,
  },
} as const;
