import { Suspense } from "react";
import { ConsumeRemoteComponent } from "remote-components/host/nextjs/app";
import { SlotBoundary } from "./slot-boundary";

// One remote on a page, in a frame the shell draws. Suspense streams it in; SlotBoundary keeps a failing remote
// from taking the page down. `from` names the project that serves it: the blog zone, or the widgets project on
// another domain (see /cross-origin).
export function RemoteSlot({
  src,
  label,
  from = "blog",
}: {
  src: string;
  label: string;
  from?: "blog" | "widgets";
}) {
  return (
    <section className="slot" data-from={from} aria-label={`${label}, embedded from the ${from === "blog" ? "blog" : "widgets project"}`}>
      <span className="tag">
        {from} · <code>{src}</code>
      </span>
      <SlotBoundary label={label}>
        <Suspense fallback={<div className="slot-note">Loading {label}…</div>}>
          <ConsumeRemoteComponent src={src} />
        </Suspense>
      </SlotBoundary>
    </section>
  );
}
