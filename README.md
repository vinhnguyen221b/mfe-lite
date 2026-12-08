# MFE Lite

The smallest honest demo of [Vercel Microfrontends](https://vercel.com/docs/microfrontends) on the Hobby plan, cost $0.

**Live demo:** https://mfe-lite-shell.vercel.app · **Horizontal page:** https://mfe-lite-shell.vercel.app/horizontal · **Across domains:** https://mfe-lite-shell.vercel.app/cross-origin · **Interactive lab:** https://mfe-lite-shell.vercel.app/lab.html

It shows the four things that matter and nothing else. The first three are the **vertical** split, where each path belongs to one app; the fourth is the **horizontal** split, where one page holds pieces from both apps:

1. **One domain** in front of two independently built Next.js apps.
2. **Independent deployments**: each app is its own Vercel project with its own builds, deployments and rollbacks; a failed blog build leaves the shell up.
3. **One routing file**: `microfrontends.json` in the shell lists the paths the blog owns; Vercel applies it before any app code runs.
4. **One page, two deployments**: the shell's `/horizontal` page embeds two components that the blog project builds and deploys. A blog-only deployment changes them without a shell build. A Like pressed in the blog's component writes into a React context that the shell owns ([shared state](#shared-state-between-zones)).

One more page stretches the fourth across domains: `/cross-origin` embeds two components from a third project, [`mfe-lite-widgets`](https://github.com/vinhnguyen221b/mfe-lite-widgets), which has its own repo and its own domain and is not in the microfrontends group ([a remote on another domain](#a-remote-on-another-domain)).

| App | Package | Role | Paths | Vercel project |
|---|---|---|---|---|
| `apps/shell` | `@mfe-lite/shell` | Default app; owns `microfrontends.json`; hosts `/horizontal` | `/` and every path nobody claims | `mfe-lite-shell` |
| `apps/blog` | `@mfe-lite/blog` | Child zone; serves the embedded components | `/blog`, `/blog/*`, `/docs`, `/docs/*`, `/components/*` | `mfe-lite-blog` |

`packages/ui` holds the shared header. Its links use `Link` from `@vercel/microfrontends/next/client`, so a link inside a zone stays a client-side navigation and a link into the other zone becomes a full navigation, and a small badge shows which zone rendered the page. It also holds `@mfe-lite/ui/likes`, the like count's React context: each zone's layout provides it, and on `/horizontal` the two apps share one copy of it.

## Request flow (vertical)

```mermaid
flowchart LR
  B[Browser] -->|"https://mfe-lite-shell.vercel.app/..."| V[Vercel routing<br/>group mfe-lite]
  V -->|"/blog/*, /docs/*, /components/*"| BLOG[blog project]
  V -->|everything else| SHELL[shell project]
```

Ownership is decided by Vercel's routing layer before any code runs: `/blog`, `/docs` and `/components` go to the blog project, every other path to the shell. Neither app forwards requests to the other; the shell never sees `/blog` or `/docs`.

Every response carries `x-mfe-zone: shell | blog`, set by each zone's `proxy.ts`, so routing can be checked with curl. That header is the proxies' only job.

## One page, two deployments (horizontal)

```mermaid
flowchart LR
  B[Browser] -->|"GET /horizontal"| V[Vercel routing]
  V --> SHELL[shell renders /horizontal]
  SHELL -->|"server fetch /components/latest-posts<br/>/components/reactions"| V2[Vercel routing]
  V2 --> BLOG[blog renders each component]
  BLOG -->|HTML| SHELL
  SHELL -->|"one HTML page"| B
```

- The blog exposes two pages under `/components/*`, a path group it owns in `microfrontends.json`: `latest-posts` (a Server Component, no client JavaScript) and `reactions` (a Client Component with a Like button). Each is wrapped in `ExposeRemoteComponent` from [`remote-components`](https://www.npmjs.com/package/remote-components) (0.4.16, pinned).
- The shell's `/horizontal` page renders its own text and two `ConsumeRemoteComponent` slots. On the server, a relative `src` resolves against `https://$VERCEL_PROJECT_PRODUCTION_URL` in production, so the fetch goes through the same routing and reaches the blog. The page arrives with both components already in the HTML; the Like button then hydrates with JavaScript loaded from the blog's `/vc-ap-<hash>/` prefix.
- The page is rendered per request (`dynamic = "force-dynamic"`), so a blog deployment shows up on the next page load. Each slot sits in an error boundary and `Suspense`: if the blog is down, the page still answers 200 and the slot shows a fallback.
- Each card says `served by: blog`, inside a dashed frame that the shell draws. After a blog-only commit, the shell's deployment is canceled as unaffected and the next request to `/horizontal` shows the changed cards without a shell build (see [EVIDENCE.md](EVIDENCE.md)).

What it costs, measured on production:

- Each embedded component renders inside an open Shadow DOM: its CSS cannot leak into the shell, but `document.querySelector` on the page does not see it.
- The embedded components bring the blog's own JavaScript: 12 files, about 190 KB transferred, roughly as much as the shell's own JavaScript.
- Preview deployments are behind Deployment Protection, and outside production a relative `src` resolves against the branch URL, so `/horizontal` is only demonstrated on production.
- `remote-components` is a 0.x package; its API may still change.

## A remote on another domain

The remote does not have to be in the group. The shell's `/cross-origin` page embeds `hello` (a Server Component) and `counter` (a Client Component) from **mfe-lite-widgets**: a third Vercel project, built from [its own repo](https://github.com/vinhnguyen221b/mfe-lite-widgets) and served on its own domain, `https://mfe-lite-widgets.vercel.app`. It has no `microfrontends.json` and is not in the group, so on Hobby it takes no group slot.

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Shell (mfe-lite-shell.vercel.app)
  participant W as Widgets (mfe-lite-widgets.vercel.app)
  B->>S: GET /cross-origin
  S->>W: GET /components/hello, /components/counter (server to server)
  W-->>S: the components' HTML
  S-->>B: one HTML page, both widgets inside
  B->>W: fetch() the counter's JavaScript, Origin: https://mfe-lite-shell.vercel.app
  W-->>B: Access-Control-Allow-Origin: https://mfe-lite-shell.vercel.app
```

| | `/horizontal`: remote in the group | `/cross-origin`: remote on another domain |
|---|---|---|
| `src` | relative, `/components/reactions` | absolute, `https://mfe-lite-widgets.vercel.app/components/counter` (`WIDGETS_ORIGIN` overrides the origin) |
| The shell's server reaches it | through the group's routing, like a visitor | directly; no routing file is involved |
| The remote's JavaScript | same origin, under the blog's `/vc-ap-<hash>/` prefix | another origin: `remote-components` loads it with `fetch()`, so the remote must answer with CORS headers |
| A remote-only change | the blog deploys; the shell's deployment is canceled as unaffected | the widgets repo deploys; this repo sees no commit and neither shell nor blog deploys |
| Shared at run time | React, Next.js and `@mfe-lite/ui/likes-context` | React and Next.js only: the widgets import none of MFE Lite's packages |

The widgets project's `proxy.ts` sets the CORS headers, and two findings shaped it:

- **Vercel fills in `Access-Control-Allow-Origin: *`.** A static file or prerendered page that has no such header is served with `*`. The library's middleware (`withExposeRemoteComponents`) adds the header only for an allowed origin and leaves it out for the rest, so every origin could read the widgets' JavaScript. The proxy now names the shell's origin whenever the library set nothing: a page on any other origin is blocked.
- **`Vary: Origin` on every response.** The library sends it only with its CORS headers. A copy cached without them, say after a visit to the widgets' own pages, can then be reused for the shell's CORS fetch, which fails. Two `*.vercel.app` projects are different sites and keep separate caches, but a host and a remote on one site do not: `localhost` on two ports, or `www.example.com` and `widgets.example.com`.

CORS decides which pages may run the widgets' code in a browser. It hides nothing: anyone can open `https://mfe-lite-widgets.vercel.app/components/hello`, and any server can fetch it. With the widgets stopped (tested locally), the page still answers and each slot shows its fallback, as on `/horizontal`. Previews are not demonstrated: Deployment Protection blocks the cross-origin fetches there.

## Which split, and when

Both splits answer one question, how several teams share one site, at a different size of piece.

- **Vertical: every page has one owner.** A router in front of the apps picks one app for each request, by path, and that app returns the whole document. At run time the apps share only the domain, so cookies and browser storage; code is shared at build time, through packages; memory is not shared at all. It fits teams that own whole sections of a site: marketing, docs, a dashboard, checkout.
- **Horizontal: one page, several owners.** A host page leaves slots, and another app renders the component for each slot and deploys it on its own. The apps share one document and one runtime: React, plus every module both list as shared. That list is a contract between two deployments. It fits a piece that sits on other teams' pages and must change without their redeploy: a header for many apps, a cart, recommendations.

A third way needs no microfrontends at all:

| | Workspace package | Vertical zone | Remote component |
|---|---|---|---|
| What is shared | Source code, at build time | A domain, routed by path | A page and its runtime |
| A change goes live when | Every app that uses it redeploys | That zone deploys | The remote deploys; hosts stay as they are |
| Cost at run time | None | A full page load at the zone's edge | More JavaScript, and two running apps that depend on each other |
| Use it for | A design system, a header, helpers | A section with its own team | A piece that sits on many teams' pages |
| In MFE Lite | `packages/ui`: the header, `Link`, the badges | `/blog` and `/docs` | The two cards on `/horizontal`, and the two widgets on `/cross-origin` |

Rule of thumb: take the first of the three that gives the independence you need. That matches Vercel's guidance: start vertical, share code through workspace packages, and reach for horizontal only when a piece must update without redeploying the pages that show it.

## Shared state between zones

A move between two zones is a full page load, and a page load discards everything in memory. So what two apps can share depends on where the value is kept:

| Kept in | Does it cross a zone boundary? | Good for |
|---|---|---|
| Memory: React state, context | **No.** It ends with the page | Live UI on one page |
| The URL: path and query | Yes: it travels with every link | Filters, selection, deep links |
| Browser storage: `localStorage`, IndexedDB | Yes: all zones are one origin. Client code only | Preferences, drafts |
| A cookie on the shared domain | Yes: the browser sends it to every zone's server | Session, language, theme |
| A server: an API in front of a database | Yes: any zone, any device, any visitor | The source of truth |

Between zones, memory never crosses. On one page, the horizontal split, two apps can share memory too, but only through a module both load as one copy. MFE Lite demonstrates that last case, below. Sign-in, header counts behind an API, theme cookies and URL filters are described as cases in [docs/architecture.md](docs/architecture.md#state-cases-in-practice); the demo does not implement them.

```mermaid
flowchart LR
  subgraph page["/horizontal: one React tree"]
    LIKE["Like button<br/>(blog's code)"] -->|"like()"| PROV["LikesProvider<br/>(shell's layout)"]
    PROV --> HDR["♥ badge in the header"]
    PROV --> PANEL["shell panel"]
  end
  PROV -->|"save"| LS[("localStorage<br/>mfe-lite:likes")]
  LS -->|"load"| NEXT["next page's LikesProvider<br/>(shell or blog)"]
```

Press Like in the blog's Reactions card on `/horizontal` and the ♥ count in the shell's header and the shell's panel follow at once. All three read one React context, held by the shell.

- **One module, shared.** Both `next.config.ts` files pass `shared: ["@mfe-lite/ui/likes-context"]` to `withRemoteComponentsConfig`. By default `remote-components` shares only `react`, `react-dom` and `next/*`; with this entry the blog's remote lists `packages/ui/src/likes/context.tsx` as a required singleton, and in the browser its import of that module is the shell's live copy. The blog's button finds the shell's `LikesProvider` and calls its `like()`.
- **Each zone has a provider.** Both root layouts render `<LikesProvider owner="…">` around the header and the page. On blog pages the button uses the blog's own provider. The button's `data-store` attribute names the zone whose provider it reached.
- **Across pages: saved, not shared.** A reload or a move between zones is a full page load and a new React tree. The provider saves the count in `localStorage` under `mfe-lite:likes` (both zones are on one origin) and loads it when it mounts; the browser's `storage` event updates other tabs.
- **Tests.** `apps/shell/__tests__/likes.test.ts` renders a provider and a consumer. From the same copy of the module they connect; from two separate copies, which is what each zone bundles without `shared`, the consumer is disconnected.

What is shared and what is only saved:

| Where you look | How it gets the count |
|---|---|
| The same page, both apps (`/horizontal`) | **Shared**: one React context, through `shared`. It updates at once; nothing is stored or sent. |
| Another page, either app | **Saved**: a new page builds a new provider, which loads the count this browser saved. |
| Another tab | **Saved**: the browser's `storage` event tells the other tab to load the saved count again. |
| Another browser or visitor | **Neither**: the demo has no server, so each browser has its own count. |

**In production**, `localStorage` would not be the store. The count would live on a server, behind an API owned by the team that owns the feature (here the blog, for example an `/api/likes` route on a database such as Redis), and the other app would call that API through the shared domain, never the database. Each layout would render the count from the server, so the HTML shows the real number. The shared context would stay as it is: the in-page copy that updates at once when someone presses Like. Only where the provider loads and saves the count would change.

Limits:

- Sharing happens in the browser. The blog renders the remote's server HTML under its own layout; the shell's module takes over when the page loads. The server HTML shows 0 either way.
- The shared module is an API between two deployments: the blog's button runs against the shell's build of `likes-context`. Change its shape (`count`, `like`, `owner`) so that both the old and the new side still work.
- The count is per browser and per origin: the blog project's own domain, `mfe-lite-blog.vercel.app`, keeps its own. A count shared by every visitor would need server-side storage.

## Local workflow

```bash
pnpm install
pnpm dev        # Turborepo starts shell (3000), blog (3001) and the microfrontends proxy on 3024
```

Open http://localhost:3024 (and http://localhost:3024/horizontal). Then:

```bash
curl -sI localhost:3024/                         | grep x-mfe-zone   # shell
curl -sI localhost:3024/blog                     | grep x-mfe-zone   # blog
curl -sI localhost:3024/docs                     | grep x-mfe-zone   # blog
curl -sI localhost:3024/components/latest-posts  | grep x-mfe-zone   # blog
```

Outside Vercel, a relative remote `src` resolves against the local proxy (`http://localhost:3024`), so `/horizontal` needs the proxy running.

`/cross-origin` fetches the production widgets unless `WIDGETS_ORIGIN` says otherwise. Their CORS headers name the production shell only, so on `localhost:3024` the `hello` card renders while the counter's JavaScript is blocked and its slot shows the fallback. To run both sides locally, follow [Run it locally](https://github.com/vinhnguyen221b/mfe-lite-widgets#run-it-locally) in the widgets repo: two `next start` servers, two origins.

```bash
pnpm test        # routing contract and shared-likes tests (apps/shell/__tests__/)
pnpm typecheck
pnpm build
```

`validateRouting` (from `@vercel/microfrontends/next/testing`) checks that each sample path lands in the expected app and that none of the blog's paths falls through to the shell. `unstable_doesMiddlewareMatch` (from `next/experimental/testing/server`) checks that the shell proxy's matcher runs for the shell's paths and skips `/blog`, `/docs`, `/components`, the `vc-ap-*` asset prefix and `_next`.

## Deploy (Vercel Hobby)

1. Create two projects from this repo: `mfe-lite-shell` (Root Directory `apps/shell`) and `mfe-lite-blog` (Root Directory `apps/blog`). Each app's `vercel.json` sets the build command to `cd ../.. && pnpm turbo build --filter=<package>`.
2. Link the repo root to the shell project and create the group (one group of two projects is the Hobby maximum):
   ```bash
   vercel link --project mfe-lite-shell --yes
   vercel microfrontends create-group --name mfe-lite --default-app mfe-lite-shell \
     --project mfe-lite-shell --project mfe-lite-blog --project-default-route mfe-lite-blog=/docs --yes
   ```
3. Connect both projects to the repo (`vercel git connect`, from the repo root and with `--cwd apps/blog`) and push to `main`. Each project builds only its own app (the `--filter` in its build command) and skips commits that do not affect it: a change only under `apps/blog` builds the blog alone, while a change outside the apps, such as a doc at the repo root, builds both. The group composes them on the shell's domain. Deployments built before the group existed must be redeployed once.
   A CLI deploy must also run from the repo root (`vercel deploy --prod --project <name>`): from inside `apps/<app>` the upload lacks the monorepo root and fails with "Root Directory does not exist".

## The four checks

Against the shell's production domain (`$HOST=https://mfe-lite-shell.vercel.app`):

| Check | Command | Expect |
|---|---|---|
| One domain | `curl -sI $HOST/blog \| grep x-mfe-zone`, same for `/docs` | `blog` (shell `/` answers `shell`) |
| Independent deployments | push a change under `apps/blog` only | only the blog builds; the shell's deployment is canceled as unaffected and `/` keeps serving its current deployment; each project keeps its own deployment list and rollback |
| One routing file | `curl -sI $HOST/does-not-exist \| grep -E '^HTTP\|x-mfe-zone'` | `404`, `shell`: nobody claims the path, so the default app answers |
| One page, two deployments | `curl -s $HOST/horizontal \| grep -o 'data-remote="[a-z-]*"'`, then push a change under `apps/blog/app/components` only | both remotes in the HTML; after the blog-only deploy the cards show the change while the shell's deployment is Canceled |

The same split across domains: `curl -s $HOST/cross-origin | grep -o 'data-remote="[a-z-]*"'` prints `hello` and `counter`, and `curl -sI -H 'Origin: https://mfe-lite-blog.vercel.app' https://mfe-lite-widgets.vercel.app/components/hello | grep -i allow-origin` names the shell, not the blog.

Blog assets load under `/vc-ap-<hash>/_next/...`, the hashed prefix `withMicrofrontends` gives the child zone. Shared state is checked in a browser: press Like on `/horizontal` and the header's ♥ count and the shell's panel follow, with the button's `data-store` set to `shell`; reload, open `/blog/hello-world`, then go back Home, and the count stays. Recorded outputs: [EVIDENCE.md](EVIDENCE.md).

## Gotchas this demo encodes

- The shell's matcher must exclude `_next/`, `vc-ap-` and the child-owned `/blog`, `/docs` and `/components` paths, or the shell shadows the child.
- `withMicrofrontends` injects `MFE_CONFIG`, `NEXT_PUBLIC_MFE_CURRENT_APPLICATION` and the client's copy of the routing table at build time; the shared `Link` reads that copy to tell same-zone links from cross-zone ones.
- Both `next.config.ts` files wrap the config as `withRemoteComponentsConfig(withMicrofrontends(config), { shared })`, with the same `shared` list on both sides.
- A link inside an embedded component is a plain `<a>`: the component does not know which zone the host page belongs to.
- A shared workspace package is bundled once per zone, embedded components included, unless both apps list it in `withRemoteComponentsConfig({ shared })`. Only `@mfe-lite/ui/likes-context` is listed here, so on `/horizontal` the blog's button and the shell use one React context. Across full page loads nothing is shared at runtime: the count is saved in `localStorage`.
- Hobby: one microfrontends group per team, two projects per group. The components on `/horizontal` come from the blog, not a third project. A project outside the group, like the widgets on `/cross-origin`, needs no slot.
- A remote on another domain needs CORS on its JavaScript. On Vercel, set `Access-Control-Allow-Origin` yourself on every response, or Vercel answers `*`, and always send `Vary: Origin`.
- Vercel skips a project that a commit does not affect (`enableAffectedProjectsDeployments`, on for both projects): a change only under `apps/blog` builds only the blog. A change outside the apps, even a doc at the repo root, builds both, and a commit with no file changes builds neither.

## Learn more

- [docs/architecture.md](docs/architecture.md): the two splits in theory, request flow, the horizontal page, where shared state can live and cases from real projects, the shared like count, the two projects and their settings, local vs production.
- [apps/shell/public/lab.html](apps/shell/public/lab.html), live at https://mfe-lite-shell.vercel.app/lab.html: a self-contained interactive lab served by the shell as a static file. It explains how the vertical and the horizontal split are set up and how they work, in five sheets. Overview: a vertical/horizontal explorer and a chooser between a workspace package, a vertical zone and a remote component. Vertical: a request router you can type any path into, the asset prefix, cross-zone navigation. Horizontal: `/horizontal` assembled step by step (with the blog down and an X-ray view), the shared like count, a blog-only deploy, and a remote on another domain with its CORS headers. State: five places to keep a shared value and how far each reaches, with five cases from real projects. Setup: a map of every file involved.
- [slides/](slides/README.md): the 29-slide deck "Microfrontends on Vercel", theory first with a made-up store, then this demo as the example. View it at https://claude.ai/artifact/7ghfQy5MmuoU4tgMAtZ4zD, or open [slides/microfrontends-on-vercel.pptx](slides/microfrontends-on-vercel.pptx) in PowerPoint or Keynote.

## License

[MIT](LICENSE)
