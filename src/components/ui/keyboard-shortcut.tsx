export function KeyboardShortcut({ keys, label }: { keys: string[]; label?: string }) {
  return <kbd className="ui-kbd" aria-label={label ?? keys.join("+")}>{keys.join(" + ")}</kbd>;
}
