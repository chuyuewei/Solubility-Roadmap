import * as Dialog from "@radix-ui/react-dialog";

import { Keyboard, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getPrimaryModifierLabel } from "@/lib/keyboard";

interface ShortcutDialogProps {
  open: boolean;

  onOpenChange: (open: boolean) => void;

  fullscreenSupported: boolean;
}

interface Shortcut {
  label: string;

  keys: string[];
}

function ShortcutRow({ label, keys }: Shortcut) {
  return (
    <div className="slb-shortcut-row">
      <span>{label}</span>

      <div className="slb-shortcut-keys">
        {keys.map((key) => (
          <kbd key={key}>{key}</kbd>
        ))}
      </div>
    </div>
  );
}

export function ShortcutDialog({
  open,
  onOpenChange,
  fullscreenSupported,
}: ShortcutDialogProps) {
  const modifierLabel = getPrimaryModifierLabel();
  const workspaceShortcuts: Shortcut[] = [
    {
      label: "Search roadmap",
      keys: [modifierLabel, "K"],
    },
    {
      label: "Toggle sidebar",
      keys: [modifierLabel, "B"],
    },
    {
      label: "Keyboard shortcuts",
      keys: ["?"],
    },
    {
      label: "Close panel",
      keys: ["Esc"],
    },
  ];

  if (fullscreenSupported) {
    workspaceShortcuts.push({
      label: "Toggle fullscreen",
      keys: ["F"],
    });
  }

  const canvasShortcuts: Shortcut[] = [
    {
      label: "Pan canvas",
      keys: ["Drag"],
    },
    {
      label: "Zoom canvas",
      keys: ["Scroll"],
    },
    {
      label: "Inspect node",
      keys: ["Click"],
    },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="slb-dialog-overlay" />

        <Dialog.Content className="slb-shortcut-dialog">
          <div className="slb-dialog-header">
            <div className="slb-dialog-title">
              <Keyboard size={19} strokeWidth={1.6} />

              <Dialog.Title>Keyboard shortcuts</Dialog.Title>
            </div>

            <Dialog.Close asChild>
              <Button size="icon" variant="ghost" aria-label="Close shortcuts">
                <X size={16} />
              </Button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="slb-dialog-description">
            Navigate your development workspace more efficiently.
          </Dialog.Description>

          <div className="slb-dialog-content">
            <div className="slb-shortcut-group">
              <h3>Workspace</h3>

              {workspaceShortcuts.map((shortcut) => (
                <ShortcutRow key={shortcut.label} {...shortcut} />
              ))}
            </div>

            <div className="slb-shortcut-group">
              <h3>Canvas</h3>

              {canvasShortcuts.map((shortcut) => (
                <ShortcutRow key={shortcut.label} {...shortcut} />
              ))}
            </div>
          </div>

          <div className="slb-dialog-footer">
            <span>{modifierLabel === "⌘" ? "Shortcuts use the Command key on this device." : "On macOS, use ⌘ instead of Ctrl."}</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
