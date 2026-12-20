import {
  CircleCheck,
  FileText,
  Flag,
  PackageCheck,
  Info,
  ListChecks,
  ListOrdered,
  Target,
} from "lucide-react";

import { InspectorSection } from "@/components/inspector/InspectorShared";

import type { RoadmapItem } from "@/types/roadmap";
import { provenanceSummary } from "@/lib/asset-provenance";
import { getMilestoneProgress } from "@/lib/milestone-progress";
import { roadmapWorkAnalysis } from "@/lib/roadmap-progress";
import { getRoadmapItem, roadmapReadiness } from "@/lib/roadmap-index";

interface InspectorOverviewProps {
  item: RoadmapItem;
  onNavigate?: (item: RoadmapItem) => void;
}

interface TextListProps {
  items: string[];
}

function TextList({ items }: TextListProps) {
  return (
    <ul className="slb-ins-text-list" lang="zh-CN">
      {items.map((text, index) => (
        <li key={`${index}:${text}`}>
          <span className="slb-ins-list-dot" aria-hidden="true" />

          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function safeExternalUrl(value: string): string | null {
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:" ? url.href : null; } catch { return null; }
}

export function InspectorOverview({ item, onNavigate }: InspectorOverviewProps) {
  const readiness = roadmapReadiness.records.get(item.id);
  return (
    <div className="slb-ins-content">
      <InspectorSection title="Description" icon={FileText}>
        <p className="slb-ins-description" lang="zh-CN">
          {item.description}
        </p>
      </InspectorSection>

      {readiness && <InspectorSection title="Development readiness" icon={ListChecks}><div className="slb-ins-asset-grid"><div><span>Authored status</span><strong>{readiness.authoredStatus.replaceAll("_", " ")}</strong></div><div><span>Computed readiness</span><strong>{readiness.state.replaceAll("_", " ")}</strong></div>{readiness.requiredIds.length>0&&<div><span>Required prerequisites satisfied</span><strong>{readiness.satisfiedIds.length} / {readiness.requiredIds.length}</strong></div>}{readiness.unresolvedIds.length>0&&<div><span>Waiting for</span>{readiness.unresolvedIds.map(id=>{const target=getRoadmapItem(id);return target&&onNavigate?<button type="button" key={id} className="slb-ins-inline-link" onClick={()=>onNavigate(target)}>{target.title} · {id}</button>:<strong key={id}>{target?.title??id}</strong>})}</div>}{readiness.invalidReasons.map((reason,index)=><div className="slb-ins-asset-note" key={`${index}:${reason}`}>{reason}</div>)}{readiness.isActive&&readiness.unresolvedIds.length>0&&<div className="slb-ins-asset-note">Active with unresolved prerequisites. Authored status is preserved.</div>}</div></InspectorSection>}

      {item.type === "milestone" && (() => { const scope = getMilestoneProgress(item, roadmapWorkAnalysis); return <InspectorSection title="Milestone status" icon={Flag}><div className="slb-ins-asset-grid"><div><span>Target game version</span><strong>{item.version ?? "Not configured"}</strong></div><div><span>Scope progress</span><strong>{!scope.configured ? "Scope not configured" : scope.summary.total ? `${scope.summary.completed} / ${scope.summary.total} unique tasks` : "No applicable tasks"}</strong></div><div><span>Approval</span><strong>{item.approvalState?.replaceAll("_", " ") ?? "Not assessed"}</strong></div>{scope.unresolvedIds.length > 0 && <div className="slb-ins-asset-note">{scope.unresolvedIds.length} unresolved scope reference(s); known work cannot certify the full scope.</div>}</div></InspectorSection>; })()}

      {item.asset && (
        <InspectorSection title="Asset profile" icon={PackageCheck}>
          <div className="slb-ins-asset-grid">
            <div><span>Category</span><strong>{item.asset.category}</strong></div>
            <div><span>Acquisition</span><strong>{item.asset.acquisition?.join(" / ") || "Undecided"}</strong></div>
            <div><span>License</span><strong>{item.asset.license?.name ?? "Not recorded"}</strong></div>
            <div><span>Verification</span><strong data-verified={item.asset.license?.verified === true}>{item.asset.license?.verified ? "Verified" : "To verify"}</strong></div>
            {item.asset.subcategory ? <div><span>Subcategory</span><strong>{item.asset.subcategory}</strong></div> : null}
            {item.asset.acquisitionMethod ? <div><span>Acquisition</span><strong>{item.asset.acquisitionMethod.replaceAll("_", " ")}</strong></div> : null}
            {item.asset.price ? <div><span>Price status</span><strong>{item.asset.price.status}</strong></div> : null}
            {item.asset.productionMethod ? <div><span>Production method</span><strong>{item.asset.productionMethod.replaceAll("_", " ")}</strong></div> : null}
            {item.asset.reusability ? <div><span>Reusability</span><strong>{item.asset.reusability.replaceAll("_", " ")}</strong></div> : null}
            {item.asset.placeholderPolicy ? <div><span>Placeholder policy</span><strong>{item.asset.placeholderPolicy.replaceAll("_", " ")}</strong></div> : null}
            {item.asset.lifecycle ? <div><span>Lifecycle</span><strong>{item.asset.lifecycle.replaceAll("_", " ")}</strong></div> : null}
            {item.asset.assetVersion ? <div><span>Asset version</span><strong>{item.asset.assetVersion}</strong></div> : null}
            {item.asset.productionTools?.length ? <div><span>Tools</span><strong>{item.asset.productionTools.join(", ")}</strong></div> : null}
            {item.asset.technical?.productionTool ? <div><span>Production tool</span><strong>{item.asset.technical.productionTool}</strong></div> : null}
            {item.asset.technical?.triangleBudget !== undefined ? <div><span>Triangle budget</span><strong>{item.asset.technical.triangleBudget}</strong></div> : null}
            {item.asset.technical?.actualTriangles !== undefined ? <div><span>Actual triangles</span><strong>{item.asset.technical.actualTriangles}</strong></div> : null}
            {item.asset.technical?.format ? <div><span>Format</span><strong>{item.asset.technical.format}</strong></div> : null}
            {item.asset.technical?.duration ? <div><span>Duration</span><strong>{item.asset.technical.duration}</strong></div> : null}
            {item.asset.technical?.channels ? <div><span>Channels</span><strong>{item.asset.technical.channels}</strong></div> : null}
            {item.asset.technical?.resolution ? <div><span>Resolution</span><strong>{item.asset.technical.resolution}</strong></div> : null}
            {item.asset.importFormats?.length ? <div><span>Import formats</span><strong>{item.asset.importFormats.join(", ")}</strong></div> : null}
            {item.asset.specifications?.textureResolution ? <div><span>Texture</span><strong>{item.asset.specifications.textureResolution}</strong></div> : null}
            {item.asset.specifications?.collision ? <div><span>Collision</span><strong>{item.asset.specifications.collision}</strong></div> : null}
            {item.asset.placeholder && <div className="slb-ins-asset-note">Placeholder-first: this asset does not block prototype work.</div>}
          </div>
          {item.asset.specifications?.notes?.length ? <TextList items={item.asset.specifications.notes} /> : null}
          {item.asset.productionSteps?.length ? <><h4 className="slb-ins-subheading">Production pipeline</h4><ol className="slb-ins-steps">{item.asset.productionSteps.map((step,index)=><li key={step} className="slb-ins-step"><span className="slb-ins-step-number">{String(index+1).padStart(2,"0")}</span><span className="slb-ins-step-text">{step}</span></li>)}</ol></> : null}
          {item.asset.integration?.length ? <><h4 className="slb-ins-subheading">Integration</h4><TextList items={item.asset.integration}/></> : null}
          {item.asset.maintenance?.length ? <><h4 className="slb-ins-subheading">Maintenance</h4><TextList items={item.asset.maintenance}/></> : null}
        </InspectorSection>
      )}

      {item.type === "asset" && item.asset?.sources?.length ? (
        <InspectorSection title="Sources & license" icon={PackageCheck}>
          <div className="slb-ins-asset-grid">
            {item.asset.sources.map((source, index) => <div key={`${source.name ?? source.platform ?? "source"}-${index}`}>
              <span>{source.platform ?? "Source"}</span>
              <strong>{source.name ?? source.externalId ?? "Source details"}</strong>
              {source.author && <small>Author: {source.author}</small>}
              {source.licenseName && <small>License: {source.licenseName} · {source.licenseStatus ?? "unverified"}</small>}
              {source.url && safeExternalUrl(source.url) && <a href={safeExternalUrl(source.url)!} target="_blank" rel="noopener noreferrer">Open source</a>}
              {source.licenseUrl && safeExternalUrl(source.licenseUrl) && <a href={safeExternalUrl(source.licenseUrl)!} target="_blank" rel="noopener noreferrer">License details</a>}
            </div>)}
          </div>
        </InspectorSection>
      ) : null}

      {item.type === "asset" && item.asset?.provenance && (() => { const summary = provenanceSummary(item); return <InspectorSection title="Source & licensing" icon={PackageCheck}><div className="slb-ins-asset-grid"><div><span>Review</span><strong>{summary.status.replaceAll("_", " ")}</strong></div>{summary.adoptedSourceCount > 0 && <div><span>Adopted sources</span><strong>{summary.adoptedSourceCount}</strong></div>}{summary.issues.filter(issue => issue.severity !== "info").length > 0 && <div className="slb-ins-asset-note">{summary.issues.filter(issue => issue.severity !== "info").length} outstanding source or permission review issues. See Sources for recorded details.</div>}</div></InspectorSection>; })()}

      {item.objectives && item.objectives.length > 0 && (
        <InspectorSection
          title="Objectives"
          icon={Target}
          count={item.objectives.length}
        >
          <TextList items={item.objectives} />
        </InspectorSection>
      )}

      {item.requirements && item.requirements.length > 0 && (
        <InspectorSection
          title="Requirements"
          icon={ListChecks}
          count={item.requirements.length}
        >
          <TextList items={item.requirements} />
        </InspectorSection>
      )}

      {item.implementation && item.implementation.length > 0 && (
        <InspectorSection
          title="Implementation"
          icon={ListOrdered}
          count={item.implementation.length}
        >
          <ol className="slb-ins-steps" lang="zh-CN">
            {item.implementation.map((step, index) => (
              <li key={`${index}:${step}`} className="slb-ins-step">
                <span className="slb-ins-step-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="slb-ins-step-text">{step}</span>
              </li>
            ))}
          </ol>
        </InspectorSection>
      )}

      {item.acceptanceCriteria && item.acceptanceCriteria.length > 0 && (
        <InspectorSection
          title="Acceptance Criteria"
          icon={CircleCheck}
          count={item.acceptanceCriteria.length}
        >
          <ul className="slb-ins-criteria" lang="zh-CN">
            {item.acceptanceCriteria.map((criterion, index) => (
              <li key={`${index}:${criterion}`}>
                <span className="slb-ins-criterion-mark" aria-hidden="true" />

                <span>{criterion}</span>
              </li>
            ))}
          </ul>
        </InspectorSection>
      )}

      {item.notes && item.notes.length > 0 && (
        <InspectorSection title="Notes" icon={Info}>
          <div className="slb-ins-notes">
            {item.notes.map((note, index) => (
              <p key={`${index}:${note}`} lang="zh-CN">
                {note}
              </p>
            ))}
          </div>
        </InspectorSection>
      )}
    </div>
  );
}
