"use client";

import { useLayoutEffect, useRef, useState } from "react";

// The 19 lenses on the homepage: pick a stage, see its lenses. Each card gives the buyer's
// question, what the lens covers, and how much of it the free First Look checks.
// Data comes from engine/framework/lenses.ts via the page, as plain values.
export type LensCard = { id: string; code: string; name: string; question: string; definition: string; stage: string; coverage: "full" | "partly" | "beyond" };
export type StageTab = { id: string; name: string };

const COVERAGE: Record<LensCard["coverage"], string> = {
  full: "In the free First Look",
  partly: "Partly in the free First Look",
  beyond: "Needs a person or your numbers",
};

function CoverageMark({ kind }: { kind: LensCard["coverage"] }) {
  return (
    <svg className={`cov cov-${kind}`} width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      {kind === "full" ? <circle cx="7" cy="7" r="6" /> : null}
      {kind === "partly" ? (
        <>
          <circle cx="7" cy="7" r="5.5" fill="none" strokeWidth="1.5" />
          <path d="M7 1.5 A5.5 5.5 0 0 1 7 12.5 Z" />
        </>
      ) : null}
      {kind === "beyond" ? <circle cx="7" cy="7" r="5.5" fill="none" strokeWidth="1.5" strokeDasharray="2.4 2" /> : null}
    </svg>
  );
}

export function LensExplorer({ lenses, stages }: { lenses: LensCard[]; stages: StageTab[] }) {
  const [stage, setStage] = useState<string>("ALL");
  const tabs = [{ id: "ALL", name: "All lenses", n: lenses.length }, ...stages.map((s) => ({ ...s, n: lenses.filter((l) => l.stage === s.id).length }))];
  const shown = stage === "ALL" ? lenses : lenses.filter((l) => l.stage === stage);
  const stageNo = (id: string) => stages.findIndex((s) => s.id === id) + 1;

  // The selection pill slides to the chosen tab.
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const el = refs.current[tabs.findIndex((t) => t.id === stage)];
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  return (
    <div className="lens-explorer">
      <div className="lens-tabs" role="tablist" aria-label="Stages of the buyer's journey">
        <span className="lens-pill" aria-hidden style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} />
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            aria-selected={stage === t.id}
            className={`lens-tab${stage === t.id ? " on" : ""}`}
            onClick={() => setStage(t.id)}
          >
            {i > 0 ? <span className="lens-tab-no">{i}</span> : null}
            {t.name}
            <span className="lens-tab-n">{t.n}</span>
          </button>
        ))}
      </div>

      <ul className="lens-key" aria-label="Key">
        {(Object.keys(COVERAGE) as LensCard["coverage"][]).map((k) => (
          <li key={k}>
            <CoverageMark kind={k} /> {COVERAGE[k]}
          </li>
        ))}
      </ul>

      <ul className="lens-cards" key={stage} role="tabpanel">
        {shown.map((l, i) => (
          <li key={l.id} className="lens-card" style={{ ["--i" as string]: i }}>
            <div className="lens-card-top">
              <span className="lens-code">{l.code}</span>
              <span className="lens-stage">{stage === "ALL" ? `Stage ${stageNo(l.stage)}` : ""}</span>
            </div>
            <h3>{l.name}</h3>
            <p className="lens-q">{l.question}</p>
            <p className="lens-def">{l.definition}</p>
            <p className={`lens-cov lens-cov-${l.coverage}`}>
              <CoverageMark kind={l.coverage} />
              {COVERAGE[l.coverage]}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
