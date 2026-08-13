"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  curriculumBranches,
  curriculumCatalog,
  curriculumNodeById,
  curriculumUnlocks,
} from "@/learning/catalog";
import { searchCurriculum } from "@/learning/catalog/search";
import {
  curriculumLevels,
  curriculumStatuses,
  type CurriculumNode,
  type CurriculumStatus,
} from "@/learning/catalog/types";

const PAGE_SIZE = 48;

export function CurriculumBrowser() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [branchId, setBranchId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const selectedBranch = curriculumNodeById.get(branchId);
  const selectedModule = curriculumNodeById.get(moduleId);
  const trackNodes = branchId
    ? curriculumCatalog.filter((node) => node.branchId === branchId && node.kind === "track")
    : [];

  const results = useMemo(() => {
    const searched = query.trim() ? searchCurriculum(curriculumCatalog, query) : curriculumCatalog;
    return searched.filter((node) => {
      if (level && node.level !== level) return false;
      if (status && node.status !== status) return false;
      if (branchId && node.branchId !== branchId) return false;
      if (moduleId && node.id !== moduleId && node.parentId !== moduleId) return false;
      return node.kind !== "domain";
    });
  }, [branchId, level, moduleId, query, status]);

  function chooseBranch(id: string): void {
    setBranchId((current) => current === id ? "" : id);
    setModuleId("");
    setVisibleCount(PAGE_SIZE);
  }

  function resetFilters(): void {
    setQuery("");
    setLevel("");
    setStatus("");
    setBranchId("");
    setModuleId("");
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <>
      <section className="curriculum-hero section-wrap">
        <p className="section-kicker">Mathworld&apos;s planned mathematics map</p>
        <h1>From first quantities to the <em>research frontier.</em></h1>
        <p>
          Browse what is available now and the larger roadmap. Future topics and planned lessons stay visible,
          but only items marked <b>Available now</b> open a lesson.
        </p>
        <dl className="curriculum-stats" aria-label="Curriculum atlas summary">
          <div><dt>Catalog nodes</dt><dd>{curriculumCatalog.length.toLocaleString("en")}</dd></div>
          <div><dt>Major branches</dt><dd>{curriculumBranches.length}</dd></div>
          <div><dt>Lessons now</dt><dd>{curriculumCatalog.filter((node) => node.status === "available" && node.kind === "skill").length}</dd></div>
        </dl>
      </section>

      <section className="curriculum-browser section-wrap" aria-labelledby="catalog-heading">
        <div className="curriculum-search-panel">
          <div>
            <p className="section-kicker">Search the atlas</p>
            <h2 id="catalog-heading">Find an idea by any name</h2>
            <p>Try “cardinality”, “ODE”, “VC dimension”, “Galois”, or “Navier Stokes”.</p>
          </div>
          <label className="curriculum-search">
            <span>Topic or academic term</span>
            <input
              onChange={(event) => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }}
              placeholder="Search mathematics"
              type="search"
              value={query}
            />
          </label>
          <div className="curriculum-filters">
            <FilterSelect label="Level" onChange={(value) => { setLevel(value); setVisibleCount(PAGE_SIZE); }} value={level} options={curriculumLevels.map((value) => [value, titleCase(value)])} />
            <FilterSelect label="Status" onChange={(value) => { setStatus(value); setVisibleCount(PAGE_SIZE); }} value={status} options={curriculumStatuses.map((value) => [value, statusLabel(value)])} />
            <FilterSelect label="Branch" onChange={(value) => { setBranchId(value); setModuleId(""); setVisibleCount(PAGE_SIZE); }} value={branchId} options={curriculumBranches.map((node) => [node.id, node.title])} />
            <button className="button button-quiet" onClick={resetFilters} type="button">Clear filters</button>
          </div>
        </div>

        <div className="curriculum-branch-grid" aria-label="Major curriculum branches">
          {curriculumBranches.map((branch) => (
            <button
              aria-pressed={branch.id === branchId}
              className={branch.id === branchId ? "curriculum-branch-active" : ""}
              key={branch.id}
              onClick={() => chooseBranch(branch.id)}
              type="button"
            >
              <span>{branch.title}</span>
              <small>{curriculumCatalog.filter((node) => node.branchId === branch.id).length} nodes</small>
            </button>
          ))}
        </div>

        {selectedBranch && (
          <section className="curriculum-drilldown" aria-labelledby="branch-drilldown-title">
            <div>
              <p className="section-kicker">Browse this branch</p>
              <h2 id="branch-drilldown-title">{selectedBranch.title}</h2>
              {selectedBranch.shortDescription && <p>{selectedBranch.shortDescription}</p>}
            </div>
            <div className="curriculum-track-list">
              {trackNodes.map((track) => (
                <div key={track.id}>
                  <strong>{track.title}</strong>
                  <div>
                    {curriculumCatalog.filter((node) => node.parentId === track.id && node.kind === "module").map((module) => (
                      <button
                        aria-pressed={module.id === moduleId}
                        key={module.id}
                        onClick={() => { setModuleId((current) => current === module.id ? "" : module.id); setVisibleCount(PAGE_SIZE); }}
                        type="button"
                      >
                        {module.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="curriculum-results-heading">
          <div>
            <p className="section-kicker">{query ? "Search results" : selectedModule ? "Selected module" : selectedBranch ? "Selected branch" : "Atlas index"}</p>
            <h2>{selectedModule?.title ?? `${results.length.toLocaleString("en")} matching nodes`}</h2>
          </div>
          <p>Showing {Math.min(visibleCount, results.length)} of {results.length.toLocaleString("en")}</p>
        </div>

        {results.length ? (
          <div className="curriculum-result-grid">
            {results.slice(0, visibleCount).map((node) => <CurriculumResult key={node.id} node={node} />)}
          </div>
        ) : (
          <div className="curriculum-empty">
            <h3>No topic matches these filters.</h3>
            <p>Try a formal name, a shorter term, or clear one filter.</p>
          </div>
        )}
        {visibleCount < results.length && (
          <button className="button button-dark curriculum-more" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)} type="button">
            Show {Math.min(PAGE_SIZE, results.length - visibleCount)} more
          </button>
        )}
      </section>
    </>
  );
}

function CurriculumResult({ node }: { node: CurriculumNode }) {
  const prerequisites = node.prerequisiteIds.map((id) => curriculumNodeById.get(id)).filter((value): value is CurriculumNode => Boolean(value));
  const unlocks = curriculumUnlocks(node.id);
  const relatedBranches = [...new Map(
    [...prerequisites, ...unlocks]
      .map((item) => curriculumNodeById.get(item.branchId))
      .filter((item): item is CurriculumNode => Boolean(item))
      .filter((item) => item.id !== node.branchId)
      .map((item) => [item.id, item]),
  ).values()];
  return (
    <article className="curriculum-result-card">
      <div className="curriculum-result-meta">
        <StatusBadge status={node.status} />
        <span>{titleCase(node.level)}</span>
        <span>{kindLabel(node)}</span>
      </div>
      <h3>{node.title}</h3>
      {node.formalTitle && <p className="curriculum-formal"><span>Mathematical name</span>{node.formalTitle}</p>}
      {node.shortDescription && <p>{node.shortDescription}</p>}
      {node.kind === "skill" && (prerequisites.length > 0 || unlocks.length > 0 || relatedBranches.length > 0) && (
        <details>
          <summary>Connections</summary>
          {prerequisites.length > 0 && <ConnectionList label="Prerequisites" nodes={prerequisites} />}
          {unlocks.length > 0 && <ConnectionList label="Unlocks" nodes={unlocks} />}
          {relatedBranches.length > 0 && <ConnectionList label="Related branches" nodes={relatedBranches} />}
        </details>
      )}
      {node.status === "available" && node.implementedLessonIds?.length ? (
        <Link className="curriculum-lesson-link" href="/learn">Open available lesson <span aria-hidden="true">→</span></Link>
      ) : (
        <p className="curriculum-future-note">{node.kind === "skill" ? "Lesson planned" : "Part of the roadmap"}</p>
      )}
    </article>
  );
}

function ConnectionList({ label, nodes }: { label: string; nodes: CurriculumNode[] }) {
  return <div className="curriculum-connections"><strong>{label}</strong><ul>{nodes.slice(0, 8).map((node) => <li key={node.id}>{node.title}</li>)}</ul></div>;
}

function StatusBadge({ status }: { status: CurriculumStatus }) {
  return <span className={`curriculum-status curriculum-status-${status}`}>{statusLabel(status)}</span>;
}

function FilterSelect({ label, onChange, options, value }: { label: string; onChange: (value: string) => void; options: [string, string][]; value: string }) {
  const allLabel = label === "Status" ? "All statuses" : label === "Branch" ? "All branches" : "All levels";
  return <label><span>{label}</span><select onChange={(event) => onChange(event.target.value)} value={value}><option value="">{allLabel}</option>{options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>;
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = { available: "Available now", "coming-soon": "Coming soon", planned: "Planned", "research-frontier": "Research frontier" };
  return labels[status] ?? status;
}

function titleCase(value: string): string {
  return value.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function kindLabel(node: CurriculumNode): string {
  if (["domain", "track", "course"].includes(node.kind)) return "Area";
  if (node.kind === "module") return "Group of ideas";
  if (node.kind === "skill") return node.status === "available" ? "Playable lesson" : "Planned lesson";
  return "Topic";
}
