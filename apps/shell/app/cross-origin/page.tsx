import { RemoteSlot } from "../horizontal/remote-slot";
import "./cross-origin.css";

export const metadata = { title: "Cross-origin" };

// Rendered per request, so a widgets deployment shows up on the next page load without rebuilding the shell,
// and WIDGETS_ORIGIN is read at runtime.
export const dynamic = "force-dynamic";

// The widgets project is not in the microfrontends group and has its own domain, so its components are embedded
// by absolute URL. WIDGETS_ORIGIN overrides it, e.g. http://localhost:3002 for a local run.
const DEFAULT_WIDGETS_ORIGIN = "https://mfe-lite-widgets.vercel.app";

export default function CrossOrigin() {
  const widgets = process.env.WIDGETS_ORIGIN ?? DEFAULT_WIDGETS_ORIGIN;
  const host = new URL(widgets).host;

  return (
    <>
      <header className="page-head">
        <span className="eyebrow">Horizontal split · another domain</span>
        <h1>One page, two domains</h1>
        <p className="lead">
          The <strong>shell</strong> renders this page. The two frames are filled by <strong>widgets</strong>, a
          separate project in its own repository on <code>{host}</code>. It is not in the microfrontends group.
        </p>
      </header>

      <ul className="legend" aria-label="Legend">
        <li>
          <span className="swatch" data-zone="shell" aria-hidden="true" /> Rendered by the shell
        </li>
        <li>
          <span className="swatch" data-zone="widgets" aria-hidden="true" /> Embedded from {host}
        </li>
      </ul>

      <div className="board">
        <div className="grid grid-2">
          <RemoteSlot from="widgets" src={`${widgets}/components/hello`} label="Hello" />
          <RemoteSlot from="widgets" src={`${widgets}/components/counter`} label="Counter" />
        </div>

        <section aria-labelledby="how">
          <h2 id="how" className="section-title">
            What crosses the domain line
          </h2>
          <ol className="flow grid grid-3">
            <li className="card">
              <span className="tag">shell server → widgets</span>
              <p>
                While rendering this page, the shell&apos;s server fetches each component&apos;s HTML from{" "}
                <code>{host}</code>. Server to server, so CORS plays no part.
              </p>
            </li>
            <li className="card">
              <span className="tag">browser → widgets</span>
              <p>
                The browser fetches the counter&apos;s JavaScript from <code>{host}</code>. Widgets answers with{" "}
                <code>Access-Control-Allow-Origin</code> set to this site, and to no other.
              </p>
            </li>
            <li className="card">
              <span className="tag">no routing file</span>
              <p>
                Nothing routes <code>{host}</code> through this domain: no <code>microfrontends.json</code> entry, no
                asset prefix. The page simply points at another domain.
              </p>
            </li>
          </ol>
          <p className="muted small">
            How it is wired, and the CORS headers it takes: <a href="/docs/cross-origin">A remote on another domain</a>{" "}
            in the docs, and the <a href="/lab.html#cross-origin">lab</a>.
          </p>
        </section>
      </div>
    </>
  );
}
