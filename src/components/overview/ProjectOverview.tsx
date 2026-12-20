import * as Dialog from "@radix-ui/react-dialog";
import { Activity, AlertTriangle, ArrowUpRight, CheckCircle2, CircleDot, Clock3, Layers3, ListTodo, X } from "lucide-react";
import { allItems, roadmapIndex } from "@/lib/roadmap-index";
import { getProgress } from "@/lib/progress";
import { projectConfig } from "@/config/project";
import type { RoadmapItem } from "@/types/roadmap";
import "./overview.css";

interface Props { open: boolean; onOpenChange: (open: boolean) => void; onSelect: (item: RoadmapItem) => void }

export function ProjectOverview({ open, onOpenChange, onSelect }: Props) {
  const stages = allItems.filter((item) => item.type === "stage");
  const leaves = allItems.filter((item) => !item.children?.length && item.type !== "root" && item.type !== "milestone" && item.type !== "operations");
  const progress = getProgress(stages);
  const active = allItems.find((item) => item.id === projectConfig.currentStageId);
  const completed = leaves.filter((item) => item.status === "completed").length;
  const blocked = leaves.filter((item) => item.status === "blocked").length;
  const inProgress = leaves.filter((item) => item.status === "in_progress").length;
  const ready = leaves.filter((item) => item.status === "not_started" && (item.dependencies ?? []).every((id) => allItems.find((candidate) => candidate.id === id)?.status === "completed")).slice(0, 6);
  const milestones = allItems.filter((item) => item.type === "milestone");
  const diagnostics = roadmapIndex.warnings;
  const select = (item: RoadmapItem) => { onOpenChange(false); onSelect(item); };

  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="overview-overlay" />
      <Dialog.Content className="overview-panel">
        <header className="overview-header"><div><div className="overview-kicker">PROJECT INTELLIGENCE</div><Dialog.Title className="overview-title">Solubility overview</Dialog.Title><Dialog.Description className="overview-description">A live snapshot derived from the roadmap source data.</Dialog.Description></div><Dialog.Close className="overview-close" aria-label="Close overview"><X size={16}/></Dialog.Close></header>
        <div className="overview-scroll">
          <section className="overview-hero"><div><span className="overview-label">CURRENT STAGE</span><button className="overview-stage" onClick={() => active && select(active)}>{active?.title ?? "Not configured"}<ArrowUpRight size={15}/></button><span className="overview-meta">{projectConfig.platform} · {projectConfig.gameVersion} · {projectConfig.gameStatus}</span></div><div className="overview-progress"><strong>{progress.percentage}%</strong><span>overall complete</span><div className="overview-track"><i style={{width:`${progress.percentage}%`}}/></div><small>{progress.completed} of {progress.total} leaf tasks</small></div></section>
          <div className="overview-metrics"><Metric icon={<CheckCircle2/>} label="Completed" value={completed}/><Metric icon={<Activity/>} label="In progress" value={inProgress}/><Metric icon={<AlertTriangle/>} label="Blocked" value={blocked}/><Metric icon={<Layers3/>} label="Stages" value={stages.length}/></div>
          <section className="overview-section"><div className="overview-section-title"><ListTodo size={15}/> Recommended next tasks <span>{ready.length}</span></div>{ready.length ? <div className="overview-list">{ready.map((item) => <button key={item.id} className="overview-row" onClick={() => select(item)}><CircleDot size={14}/><span className="overview-row-main"><strong>{item.title}</strong><small>{item.id} · {item.priority ?? "Unassigned"}</small></span><ArrowUpRight size={14}/></button>)}</div> : <Empty text="No unblocked not-started leaf tasks are currently available."/>}</section>
          <section className="overview-section"><div className="overview-section-title"><Clock3 size={15}/> Milestones <span>{milestones.length}</span></div><div className="overview-list">{milestones.map((item) => <button key={item.id} className="overview-row" onClick={() => select(item)}><span className="milestone-mark"/><span className="overview-row-main"><strong>{item.title}</strong><small>{item.id} · {item.version ?? "Version not set"}</small></span><span className="overview-muted">Scope not configured</span></button>)}</div></section>
          <section className="overview-section"><div className="overview-section-title"><AlertTriangle size={15}/> Data health <span className={diagnostics.length ? "health-warn" : "health-ok"}>{diagnostics.length ? `${diagnostics.length} issue${diagnostics.length === 1 ? "" : "s"}` : "Healthy"}</span></div>{diagnostics.length ? <div className="overview-list">{diagnostics.slice(0, 8).map((warning) => <div className="overview-diagnostic" key={warning}><AlertTriangle size={13}/>{warning}</div>)}</div> : <Empty text="No missing or circular dependencies detected in the current graph."/>}</section>
        </div>
        <footer className="overview-footer">Read-only roadmap · Metrics update from source data</footer>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
function Metric({icon,label,value}:{icon:React.ReactNode;label:string;value:number}) { return <div className="overview-metric"><span>{icon}</span><strong>{value}</strong><small>{label}</small></div>; }
function Empty({text}:{text:string}) { return <div className="overview-empty">{text}</div>; }
