export function getPrimaryModifierLabel(): "Ctrl" | "⌘" {
  if (typeof navigator === "undefined") return "Ctrl";
  return /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
}
