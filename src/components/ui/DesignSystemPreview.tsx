import { useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowRight, Check, FileSearch, Info, Layers3, Search, Sparkles, X } from "lucide-react";
import { Badge, PriorityBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Hint, TooltipProvider } from "@/components/ui/tooltip";
import "./design-system-preview.css";

const tokens = [
  ["Workspace", "--background"], ["Canvas", "--canvas"], ["Sidebar", "--sidebar"], ["Panel", "--panel"],
  ["Surface", "--surface"], ["Elevated", "--elevated"], ["Hover", "--hover"], ["Border", "--border"],
  ["Primary text", "--foreground"], ["Secondary text", "--text-secondary"], ["Muted text", "--muted-foreground"], ["Disabled", "--text-disabled"],
  ["Accent", "--accent"], ["Success", "--success"], ["Warning", "--warning"], ["Destructive", "--destructive"],
  ["Asset", "--asset"], ["System", "--system"], ["Milestone", "--milestone"], ["Focus", "--focus-ring"],
] as const;

export function DesignSystemPreview() {
  const [dialogOpen, setDialogOpen] = useState(false);
  return <TooltipProvider>
    <main className="ds-preview">
      <header className="ds-topbar"><div className="ds-brand"><span className="ds-mark"><Layers3 size={16}/></span><span>SOLUBILITY</span><Separator orientation="vertical" className="ds-top-separator"/><span className="ds-muted">Design System Preview</span></div><div className="ds-top-meta"><Badge variant="outline">DEV ONLY</Badge><KeyboardShortcut keys={["Esc"]}/></div></header>
      <div className="ds-content">
        <div className="ds-intro"><div><div className="ds-eyebrow">FOUNDATION · 02</div><h1>Design system</h1><p>Quiet, precise interface primitives for a focused development workspace.</p></div><Badge variant="secondary">Geist / Geist Mono</Badge></div>
        <section className="ds-section"><div className="ds-section-heading"><div><span className="ds-index">01</span><h2>Color tokens</h2></div><p>Semantic colors · restrained accents</p></div><div className="ds-token-grid">{tokens.map(([label, variable])=><div className="ds-token" key={variable}><span className="ds-swatch" style={{background:`var(${variable})`}}/><span className="ds-token-name">{label}</span><code>{variable}</code></div>)}</div></section>
        <section className="ds-section"><div className="ds-section-heading"><div><span className="ds-index">02</span><h2>Typography</h2></div><p>Compact hierarchy · readable Chinese fallback</p></div><div className="ds-type-grid"><div className="ds-type-sample"><span>Workspace title</span><strong className="type-workspace-title">Development Roadmap</strong></div><div className="ds-type-sample"><span>Panel title</span><strong className="type-panel-title">Project Overview</strong></div><div className="ds-type-sample"><span>Section & body</span><strong className="type-section-title">Door System</strong><p className="type-body" lang="zh-CN">用于验证排版层级、中文长描述和技术文本的阅读体验。保持稳定的行高与清晰的字重差异。</p></div><div className="ds-type-sample"><span>Technical metadata</span><code className="type-code">SYS-DOOR-001 · v0.3.0</code><p className="type-caption">P0 · UPDATED JUST NOW</p></div></div></section>
        <div className="ds-two-col">
          <section className="ds-section"><div className="ds-section-heading"><div><span className="ds-index">03</span><h2>Buttons & inputs</h2></div></div><div className="ds-control-stack"><div className="ds-row"><Button>Primary action <ArrowRight size={14}/></Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button></div><div className="ds-row"><Button variant="destructive">Remove</Button><Button size="sm" variant="outline">Compact</Button><Button size="icon" variant="ghost" aria-label="Search"><Search size={16}/></Button><Button disabled>Disabled</Button></div><label className="ds-input-label"><span>Search input</span><SearchInput placeholder="Search nodes, IDs, or descriptions" shortcut={["⌘", "K"]}/></label><Input value="Read-only field example" readOnly/></div></section>
          <section className="ds-section"><div className="ds-section-heading"><div><span className="ds-index">04</span><h2>Badges & statuses</h2></div></div><div className="ds-badge-groups"><div><span className="ds-group-label">Status</span><div className="ds-row ds-wrap">{(["not_started","in_progress","review","testing","completed","blocked","on_hold"] as const).map(status=><StatusBadge key={status} status={status}/>)}</div></div><div><span className="ds-group-label">Priority</span><div className="ds-row"><PriorityBadge priority="P0"/><PriorityBadge priority="P1"/><PriorityBadge priority="P2"/><PriorityBadge priority="P3"/></div></div><div><span className="ds-group-label">Node class</span><div className="ds-row"><Badge variant="asset">Asset</Badge><Badge variant="system">System</Badge><Badge variant="milestone">Milestone</Badge><Badge variant="outline">Read only</Badge></div></div></div></section>
        </div>
        <div className="ds-two-col">
          <section className="ds-section"><div className="ds-section-heading"><div><span className="ds-index">05</span><h2>Progress & feedback</h2></div></div><div className="ds-progress-card"><div><span>Progress component specimen</span><strong>64%</strong></div><Progress value={64} label="Design preview progress specimen"/><p>Visual sample only — this is not roadmap data.</p></div><div className="ds-row ds-feedback"><Hint label="This is a contextual tooltip"><Button variant="outline"><Info size={14}/> Hover for tooltip</Button></Hint><span className="ds-focus-sample" tabIndex={0}><Check size={14}/> Focus-visible sample</span></div></section>
          <section className="ds-section"><div className="ds-section-heading"><div><span className="ds-index">06</span><h2>Dialog & empty state</h2></div></div><div className="ds-dialog-trigger"><Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogTrigger asChild><Button variant="outline">Open dialog <ArrowRight size={14}/></Button></DialogTrigger><DialogContent className="ds-dialog" showClose={false}><div className="ds-dialog-icon"><FileSearch size={17}/></div><DialogTitle className="ds-dialog-title">Confirm workspace action</DialogTitle><DialogDescription className="ds-dialog-copy">Radix handles focus trapping, Escape dismissal and accessible title/description relationships.</DialogDescription><DialogClose className="ds-dialog-close" aria-label="Close dialog"><X size={15}/></DialogClose><div className="ds-dialog-actions"><Button variant="ghost" onClick={()=>setDialogOpen(false)}>Cancel</Button><Button onClick={()=>setDialogOpen(false)}>Done <Check size={14}/></Button></div></DialogContent></Dialog></div><EmptyState icon={Sparkles} title="No recent items" description="Recently viewed roadmap nodes will appear here when available."/></section>
        </div>
        <footer className="ds-footer"><span>Design tokens live in <code>src/index.css</code></span><span>Development preview only · not part of product navigation</span></footer>
      </div>
    </main>
  </TooltipProvider>;
}
