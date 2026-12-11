import { LENS_NAMES, type Citation, type Lens } from "@/engine/types";
import { Shot } from "./Shot";

// "Why buyers care", from QUARR's research (engine/framework). Computed on the server and
// passed in, so the research corpus never ships to the browser.
export type WhyView = { note: string; stories: { title: string; url: string; source: string }[] } | null;

export type EvidencePage = { kind: string; mobileShot: string | null; desktopShot: string | null; mobileHeight: number | null; desktopHeight: number | null; finalUrl: string | null; url: string };

const PAGE_LABEL: Record<string, string> = {
  HOME: "Homepage",
  PRODUCT_1: "Product page",
  PRODUCT_2: "Second product page",
  CART: "Cart",
  CHECKOUT: "Checkout, first screen",
  SHIPPING: "Shipping policy",
  RETURNS: "Returns policy",
  TERMS: "Terms",
  PRIVACY: "Privacy policy",
  CONTACT: "Contact page",
  ABOUT: "About page",
};
export const pageLabel = (k: string) => PAGE_LABEL[k] ?? k;

// Run evidence comes through /e (access-checked, from Blobs). The homepage sample is a
// static file in public/, served directly: Netlify functions can't read public/ from disk.
const shotUrl = (shot: string) => (shot.startsWith("sample/") ? `/${shot}` : `/e/${shot}`);

// Small line icons for the parts of a finding (decorative: every part also has a written label).
const ICONS: Record<string, string> = {
  saw: "M1.5 12s3.8-7 10.5-7 10.5 7 10.5 7-3.8 7-10.5 7S1.5 12 1.5 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  cost: "M22 17l-8.5-8.5-5 5L1 6 M16 17h6v-6",
  todo: "M20 6L9 17l-5-5",
  why: "M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z",
  unknown: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3 M12 17h.01",
};
function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="facet-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

// The address a buyer would see in the browser bar, without the scheme.
function addressOf(url?: string) {
  if (!url) return "";
  try {
    const u = new URL(url);
    return `${u.host}${u.pathname === "/" ? "" : u.pathname}`;
  } catch {
    return url;
  }
}

export function FindingCard({
  index,
  lens,
  title,
  observed,
  likelyEffect,
  notYetProven,
  citation,
  page,
  why,
  lensName,
  whatToDo,
}: {
  index: number;
  lens: string;
  title: string;
  observed: string;
  likelyEffect: string;
  notYetProven: string;
  citation: Citation | null;
  page: EvidencePage | null;
  why?: WhyView;
  lensName?: string;
  whatToDo?: string | null;
}) {
  const desktop = citation?.viewport === "desktop" && page?.desktopShot;
  const shot = desktop ? page?.desktopShot : page?.mobileShot;
  const height = (desktop ? page?.desktopHeight : page?.mobileHeight) ?? 844;
  const num = String(index).padStart(2, "0");
  return (
    <article className="card finding" id={`finding-${index}`}>
      <div className="finding-grid">
        <div className="finding-body">
          <div className="finding-head">
            <span className="finding-badge" aria-hidden>{num}</span>
            <span className="finding-num">Finding</span>
            <span className="finding-chips">
              <span className="chip">{lensName ?? LENS_NAMES[lens as Lens] ?? lens}</span>
              <span className="chip fail status">Problem found</span>
            </span>
          </div>
          <h2>{title}</h2>
          <div className="facets">
            <div className="facet observed">
              <span className="label"><Icon name="saw" />What we saw</span>
              <p>{observed}</p>
            </div>
            <div className="facet cost">
              <span className="label"><Icon name="cost" />Why it may cost you orders</span>
              <p>{likelyEffect}</p>
            </div>
            {whatToDo ? (
              <div className="facet todo">
                <span className="label"><Icon name="todo" />What to do</span>
                <p>{whatToDo}</p>
              </div>
            ) : null}
            {why ? (
              <div className="facet why">
                <span className="label"><Icon name="why" />Why buyers care</span>
                <p>{why.note}</p>
                {why.stories.length ? (
                  <p className="small muted" style={{ marginTop: 6 }}>
                    Seen in QUARR&apos;s research:{" "}
                    {why.stories.map((s, i) => (
                      <span key={s.url}>
                        {i ? "; " : ""}
                        <a href={s.url} target="_blank" rel="noreferrer nofollow" title={s.title}>{s.source}</a>
                      </span>
                    ))}
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="facet unknown">
              <span className="label"><Icon name="unknown" />What we couldn&apos;t check</span>
              <p>{notYetProven}</p>
            </div>
          </div>
        </div>
        <aside className="finding-evidence" aria-label="Evidence">
          <div className="ev-head">
            <span className="eyebrow">Evidence</span>
            <span className="ev-page">{pageLabel(citation?.pageKind ?? "")}</span>
            <span className="ev-pill">{desktop ? "Desktop" : "Phone"}</span>
          </div>
          {shot ? (
            <a className={`ev-frame${desktop ? " desktop" : ""}`} href={shotUrl(shot)} target="_blank" rel="noreferrer" title="Open the full screenshot">
              <span className="ev-bar" aria-hidden>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                <span className="ev-url">{addressOf(citation?.url)}</span>
              </span>
              <Shot src={shotUrl(shot)} pageWidth={desktop ? 1440 : 390} pageHeight={height} box={citation?.box} windowHeight={desktop ? 900 : 560} alt={`Screenshot of ${pageLabel(citation?.pageKind ?? "")}`} />
            </a>
          ) : null}
          {citation?.snippet ? <blockquote className="ev-quote">{citation.snippet}</blockquote> : null}
          {citation?.url ? (
            <p className="shot-caption">
              Captured on a {desktop ? "1440 px desktop" : "390 px phone"} screen.{shot ? <> <a href={shotUrl(shot)} target="_blank" rel="noreferrer">Open full screenshot ↗</a></> : null}
            </p>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
