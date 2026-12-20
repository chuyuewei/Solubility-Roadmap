# Design System — Solubility Roadmap

Last updated: 2026-12-20 · Phase 02

## Art direction
Professional, calm, precise, technical, minimal, premium and efficient. Borrow principles—not screens—from Linear (density and hierarchy), Vercel (restraint), Figma (workbench clarity), GitHub Dark (long-form reading), shadcn/ui (functional restraint). This is a developer workspace, never a marketing landing page.

Use graphite surfaces, cool neutral text, fine separators and a restrained blue accent. Category/status hues are small signals, never large decorative fills. Do not rely on color alone. Avoid broad gradients, neon, glow, heavy glass, thick borders, oversized headings, gratuitous shadows, redundant floating cards, emoji icons and fake data.

## Semantic color tokens
Tokens are declared in `src/index.css` on `:root`; Tailwind 4 names are mapped in `@theme inline`. Styles and components should use these tokens, not add local hex values.

| Semantic token | Value | Meaning |
|---|---|---|
| `--background` | `#0C0C0F` | Full application background |
| `--canvas` | `#0D0D10` | Roadmap drawing area |
| `--sidebar` | `#101013` | Navigation surface |
| `--panel` | `#111114` | Inspector/modal surface |
| `--surface` | `#151519` | Standard component surface |
| `--elevated` | `#1A1A20` | Raised/secondary surface |
| `--hover` | `#202026` | Hover surface |
| `--muted` | `#17171C` | Quiet/inactive surface |
| `--foreground` | `#EDEDF0` | Primary text |
| `--text-secondary` | `#A1A1AA` | Secondary text |
| `--muted-foreground` | `#858590` | Metadata and low-emphasis text |
| `--text-disabled` | `#60606B` | Disabled-only content |
| `--border-subtle` | `#222228` | Internal separators |
| `--border` | `#292930` | Standard 1px border |
| `--border-strong` | `#34343D` | Strong boundary/focus-adjacent detail |
| `--accent` | `#93AEFA` | Primary action, active selection |
| `--accent-foreground` | `#10131B` | Text on accent fill |
| `--success` | `#65C69A` | Complete/healthy |
| `--warning` | `#E5B47C` | Caution, review, unverified |
| `--destructive` | `#E47D83` | Blocked, invalid, destructive action |
| `--asset` | `#76C9D2` | Asset class |
| `--system` | `#B7A4ED` | System/review class |
| `--milestone` | `#83D8AE` | Milestone class |
| `--focus-ring` | `#93AEFA` | Keyboard focus |

Auxiliary surface, soft semantic, hover, border and accent variants are also defined beside the base tokens in `src/index.css`. New usage should reference them rather than introduce another near-duplicate.

Contrast calculations for primary/secondary/muted text against the app background are approximately 16.72:1 / 7.62:1 / 5.35:1. Accent-foreground on accent is approximately 8.55:1. These are numeric checks, not a substitute for rendered contrast review. Disabled text is intentionally lower contrast and must not carry essential information.

## Typography
- Sans: Geist Variable (`@fontsource-variable/geist`); Chinese fallback `PingFang SC`, `Microsoft YaHei`, system sans-serif.
- Mono: Geist Mono Variable (`@fontsource-variable/geist-mono`); fallback SFMono/Consolas/monospace.
- English UI and node headings; Chinese roadmap explanations; monospace for node IDs, versions, shortcuts and technical values.

| Hierarchy | Token/class | Target |
|---|---|---|
| Workspace title | `.type-workspace-title` | 16px, medium |
| Panel title | `.type-panel-title` | 20px, medium |
| Section title | `.type-section-title` | 14px, medium |
| Node title | `.type-node-title` | 13px, medium |
| Body | `.type-body` | 13px, 1.72 reading line-height |
| Body small | `.type-body-small` | 12px, 1.72 |
| Label | `.type-label` | 11px, restrained tracking |
| Metadata/code/shortcut | `.type-metadata`, `.type-code`, `.type-shortcut` | 11px Geist Mono, tabular |
| Caption | `.type-caption` | 10px, non-critical only |

Inspector/modal title may use 20–24px. Avoid marketing-scale display headings, excess bold and long Chinese copy with compressed line height.

## Spacing, shape and elevation
Base spacing is 4px. Canonical steps: 4, 8, 12, 16, 20, 24, 32, 40, 48px (`--space-*`). Prefer 8/12/16 for compact controls and 16/24 for panel grouping.

- Radius: `--radius-sm` 4px; `--radius-default` 6px; `--radius-md` 8px; `--radius-lg` 10px; `--radius-overlay` 12px.
- Borders are 1px; use subtle/default/strong levels deliberately.
- Shadows are limited to overlays (`--shadow-overlay`). No floating shadow on every card.
- Use compact dense workstation spacing; avoid wide empty regions and oversized statistic cards.

## Iconography
Use Lucide React only. Typical sizes: 12px metadata, 14px compact actions, 16px normal controls, 18px navigation, 20px major panel functions. Keep stroke weights around 1.6–1.8. Icon-only buttons must have an accessible name; add tooltip where discovery requires it. No emoji functional icons.

## Base component API
Location: `src/components/ui/`.
- `Button`: default, secondary, outline, ghost, destructive; default/sm/icon/icon-sm sizes; disabled and focus states; optional Radix Slot `asChild`.
- `Input` and `SearchInput`: native input props/ref, search glyph and optional keyboard shortcut, placeholder/hover/focus/disabled semantics.
- `Badge`, `StatusBadge`, `PriorityBadge`: compact labels with text plus status dot; status and priority never depend on hue alone.
- `Separator`: horizontal/vertical, decorative or semantic.
- `Progress`: clamped 0–100, labeled ARIA progressbar.
- `EmptyState`: optional Lucide icon, title, description and action.
- `KeyboardShortcut`: semantic `kbd` display.
- `Tooltip`/`Hint`: Radix provider/root/trigger/content with collision padding and optional shortcut.
- `Dialog`: Radix root, portal, overlay, content, title, description and close affordance.

Popover, dropdown, standalone Tabs, Select and Scroll Area remain deferred until a concrete feature needs them. Do not install extra Radix packages just to inflate a component inventory. Existing workspace-specific tabs/filters remain feature components for now.

## Interaction and motion
- Tokens: `--motion-fast` 120ms, `--motion-popover` 160ms, `--motion-panel` 210ms; `--ease-standard` for short, calm transitions.
- Hover/press transitions should be roughly 100–150ms; popovers 120–180ms; panels/dialogs 150–220ms. Avoid long entrance, bounce, pulse, cursor-follow or gratuitous rotation.
- Visible keyboard focus uses `--focus-ring`, never color-only active state. Disabled controls are clearly disabled and noninteractive.
- `prefers-reduced-motion: reduce` disables nonessential animations/transitions throughout global styles and feature styles.

## Scrollbars and viewport
Scrollbar width 9px with a draggable thumb and low-contrast track; never hide all scrollbars. The application shell stays viewport-bound with no document horizontal scroll. Internal panels may scroll; canvas pan/zoom is owned by React Flow.

## Developer-only specimen
Open `/?design-system-preview=1` with Vite development mode to view token swatches, type scale, buttons, input, status/priority badges, progress, tooltip, dialog and empty state. `src/main.tsx` guards and dynamically loads this preview only in development; it is not part of production navigation or the production bundle. Preview progress is explicitly marked as a visual specimen, not roadmap data.

## Validation status and limitations
- Implemented: semantic CSS variables, Tailwind token aliases, reusable base primitives and a dev-only specimen page.
- Verified: build, typecheck and HTTP delivery can be checked in the phase report.
- Pending: actual browser screenshot/visual review, keyboard/dialog interaction and visual contrast at rendered sizes. No browser automation binary is currently available in the workspace.
- Existing screen-specific CSS has been migrated away from literal hex colors to semantic variables. Keep any future color exceptions centralized and document their purpose.

## R05.1 Shell refinement
The workspace continues to use the graphite theme and existing shell geometry. Header/sidebar/status refinements consume existing semantic color, type and motion tokens; the shell remains fixed to `100dvh` with independently scrolling sidebar navigation. Stage/milestone detail tooltips use the shared Radix Tooltip provider/content and portal, with compact source-derived progress/version details. Responsive breakpoints compress status statistics and reduce the search entry to an icon rather than scaling the outer UI. Avoid broad local color additions or canvas zoom-dependent application typography.
