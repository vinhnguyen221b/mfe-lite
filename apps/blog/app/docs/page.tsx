import Link from "next/link";
import { DOCS, type Doc } from "@/lib-posts";

export const metadata = { title: "Docs" };

// /docs is owned by the blog zone: Vercel routes it here and the shell never sees these requests.
function Articles({ docs, start }: { docs: Doc[]; start: number }) {
  return (
    <ul className="index" style={{ counterReset: `idx ${start}` }}>
      {docs.map((d) => (
        <li key={d.slug}>
          <Link href={`/docs/${d.slug}`}>
            <strong>{d.title}</strong>
            <span>{d.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Docs() {
  const theory = DOCS.filter((d) => d.part === "theory");
  const example = DOCS.filter((d) => d.part === "example");
  return (
    <>
      <header className="page-head">
        <span className="eyebrow">Vertical split · blog zone</span>
        <h1>Docs</h1>
        <p className="lead">
          Theory first, then the example. The theory explains microfrontends on Vercel, vertical and horizontal, with a
          made-up online store. The example is MFE Lite, this site, which checks the theory on a live deployment.
        </p>
      </header>
      <h2 className="section-title">Theory</h2>
      <Articles docs={theory} start={0} />
      <h2 className="section-title">The example: MFE Lite</h2>
      <p>
        MFE Lite shows four things and nothing else. The first three split the site by path (vertical); the fourth puts
        both apps on one page (horizontal).
      </p>
      <ol className="spec grid grid-2">
        <li className="card">
          <strong>One domain</strong>
          <span>In front of two independently deployed Next.js apps.</span>
        </li>
        <li className="card">
          <strong>Independent deployments</strong>
          <span>
            Each app has its own builds, deployments and rollbacks; a failed blog build leaves the shell up.
          </span>
        </li>
        <li className="card">
          <strong>One routing file</strong>
          <span>
            <code>microfrontends.json</code> in the shell lists the paths the blog owns (<code>/blog</code>,{" "}
            <code>/docs</code>, <code>/components</code>); the shell answers everything else.
          </span>
        </li>
        <li className="card">
          <strong>One page, two deployments</strong>
          <span>
            The shell&apos;s <a href="/horizontal">/horizontal</a> page embeds two components that this blog project
            builds and deploys. A Like pressed in one of them also updates the ♥ count in the shell&apos;s header. Its{" "}
            <a href="/cross-origin">/cross-origin</a> page does the same with a third project on another domain.
          </span>
        </li>
      </ol>
      <Articles docs={example} start={theory.length} />
      <p className="card muted small">
        This page is served by the <strong>blog</strong> project: Vercel sends <code>/docs</code> here directly, so the
        shell&apos;s proxy never runs for it. Diagrams and step-by-step request traces are in the{" "}
        <a href="/lab.html">interactive lab</a>.
      </p>
    </>
  );
}
