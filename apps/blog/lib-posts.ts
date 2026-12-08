export const POSTS = [
  { slug: "hello-world", title: "Hello, world", body: "First post from the blog zone." },
  { slug: "why-microfrontends", title: "Why microfrontends", body: "Teams ship on their own schedule behind one domain." },
];

// Docs content. Text between backticks renders as inline code.
export type Block =
  | { p: string }
  | { h: string }
  | { code: string }
  | { list: string[] }
  | { figure: "likes-same-page" | "likes-between-pages"; caption: string };

// Theory uses a made-up online store; the example articles are about MFE Lite itself.
export type Doc = {
  slug: string;
  part: "theory" | "example";
  title: string;
  summary: string;
  blocks: Block[];
  seeAlso?: { href: string; label: string }[];
};

export const DOCS: Doc[] = [
  {
    slug: "two-splits",
    part: "theory",
    title: "Two ways to split a frontend",
    summary: "Vertical and horizontal in theory, with an online store as the example: how each is composed, what the apps share, whom it fits, and how to choose.",
    blocks: [
      {
        p: "Three questions describe any way of splitting a frontend between teams: where it is composed, what the apps share at run time, and whom it fits. This page answers them for both splits, before any of MFE Lite's own code.",
      },
      {
        p: "The example here is made up, and typical: an online store at `acme.com`. One team builds the site (the home page and the content pages) as an app called `web`. Another team builds the shopping pages as an app called `shop`.",
      },
      { h: "Vertical: every page has one owner" },
      {
        list: [
          "Composed in front of the apps. A router picks one app for each request, by path, and that app returns the whole document. On Vercel the router is the microfrontends routing layer, and one file, `microfrontends.json`, lists which app owns which paths.",
          "Shared at run time: only the domain, so cookies and browser storage. Code is shared at build time, through packages. Memory is not shared at all.",
          "The boundary is a navigation: a link into the other app is a full page load.",
          "It fits teams that own whole sections of a site: marketing, docs, a dashboard, checkout.",
        ],
      },
      {
        p: "In the store: `/shop` and `/cart` belong to `shop`, and every other path belongs to `web`. A click from the home page to `/shop` loads a new document from another deployment; a click from `/shop` to `/shop/shoes` stays inside one app. The visitor sees `acme.com` the whole time.",
      },
      { h: "On Vercel: a group, a default app, child apps" },
      {
        list: [
          "Each app is its own Vercel project, with its own builds, deployments and rollbacks. A microfrontends group puts the projects behind one domain.",
          "The default app owns the domain and the routing file, and answers every path that no child app claims. In the store that is `web`.",
          "A child app answers only the paths the file gives it. In the store that is `shop`.",
          "Routing runs before any app code: before headers, redirects and the proxy. The default app's proxy never runs for a child's paths.",
          "With one project setting, Vercel skips a project that a commit does not affect. A change only under `apps/shop` builds only `shop`, while a change to a package both apps use builds both.",
        ],
      },
      { h: "Horizontal: one page, several owners" },
      {
        list: [
          "Composed inside the page. A host page leaves slots, and another app renders the component for each slot and deploys it on its own.",
          "Shared at run time: one document and one runtime. That means React, plus every module both apps list as shared, and that list is a contract between two deployments.",
          "The boundary is inside the page: nothing reloads, but every slot needs a fallback for when the other app is down.",
          "It fits a piece that sits on other teams' pages and must change without their redeploy: a header for many apps, a cart, recommendations.",
        ],
      },
      {
        p: "In the store: the home page belongs to `web`, but its cart button and its \"Featured products\" row are built and deployed by `shop`. When the shop team changes the cart button, the home page shows the new one on the next request, and `web` does not redeploy. On Vercel this is done with the `remote-components` library, which is still at 0.x.",
      },
      { h: "Same domain or another domain" },
      {
        p: "The remote does not have to live on the host's domain. The host's server fetches each component by URL, so any site that serves it will do. What changes is the browser's part: the component's JavaScript then comes from another origin.",
      },
      {
        list: [
          "Same domain: the remote is an app in the group, and `src` is a path such as `/components/cart`. The host's server reaches it through the group's routing, like a visitor, and the browser loads its JavaScript from the same origin. No CORS is involved.",
          "Another domain: the remote is a project with its own domain, outside the group, and `src` is a full URL such as `https://acme-widgets.com/components/reviews`. No routing file is involved. The library loads the remote's JavaScript with `fetch()`, so the remote must answer with CORS headers that name the host's origin.",
          "Either way the host renders per request, keeps an error boundary around each slot, and shares React with the remote.",
        ],
      },
      {
        p: "In the store: a reviews widget comes from another team's project at `acme-widgets.com`. Deploying it touches nothing on `acme.com`, and the project needs no place in the group. The price is the CORS setup. CORS also decides only which pages may run the widget's code in a browser: anyone can still fetch its HTML.",
      },
      { h: "Three ways to share a piece of UI" },
      {
        list: [
          "A workspace package shares source code at build time. A change goes live when every app that uses it redeploys, and it costs nothing at run time. In the store: buttons, the header, a price formatter.",
          "A vertical zone shares a domain, routed by path. A change goes live when that zone deploys, and the cost is a full page load at the zone's edge. In the store: `/shop` and `/checkout`.",
          "A remote component shares a page and its runtime. A change goes live when the remote deploys, while the hosts stay as they are. The cost is more JavaScript and two running apps that depend on each other. In the store: the cart button on every page.",
        ],
      },
      {
        p: "Rule of thumb: take the first of the three that gives the independence you need. That is also Vercel's guidance: start vertical, share code through workspace packages, and reach for horizontal only when a piece must update without redeploying the pages that show it.",
      },
      { h: "The same ideas in MFE Lite" },
      {
        p: "MFE Lite is a real site that checks this theory. Its shell plays the part of `web`, and this blog project plays the part of `shop`.",
      },
      {
        list: [
          "Vertical: `/blog` and `/docs` belong to the blog, and every other path belongs to the shell. See \"Routing\" and \"Links and assets across zones\".",
          "Horizontal: the shell's `/horizontal` page holds two components that the blog builds and deploys. See \"One page, two deployments\".",
          "Horizontal across domains: the shell's `/cross-origin` page holds two components from a third project on its own domain. See \"A remote on another domain\".",
          "A workspace package: `packages/ui`, with the header, `Link` and the badges.",
        ],
      },
    ],
    seeAlso: [{ href: "/lab.html#choose", label: "Lab: which one do you need?" }],
  },
  {
    slug: "state",
    part: "theory",
    title: "Where shared state can live",
    summary: "Five places to keep a value that two apps share, how far each one reaches, and five cases from an online store.",
    blocks: [
      {
        p: "Take the online store from \"Two ways to split a frontend\": `web` owns the home page and `shop` owns `/shop` and `/cart`. A visitor adds shoes to the cart on a shop page, then goes back to the home page. Where does the cart count in the header come from? A move between two zones is a full page load, and a page load discards everything in memory. So the first question about any value two apps share is where it is kept.",
      },
      { h: "Five places" },
      {
        list: [
          "Memory (React state, context, module variables): it ends with the page, and the next page starts empty. Good for live UI on one page.",
          "The URL (path and query): it travels with every link, and every zone's server and client can read it. Good for filters, selection and deep links. It is public, so nothing sensitive goes there.",
          "Browser storage (`localStorage`, IndexedDB): all zones are one origin, so they read the same keys, but only client code can. Good for preferences and drafts.",
          "A cookie on the shared domain: the browser sends it with every request, so every zone's server can read it and render the right HTML the first time. Good for a session, a language, a theme.",
          "A server (an API in front of a database): any zone, any device, any visitor. The source of truth.",
        ],
      },
      {
        p: "Between zones, memory never crosses. On one page, two apps can share memory too, but only through a module both load as one copy. Browser storage and cookies stay in the browser that wrote them; only a server reaches another visitor.",
      },
      { h: "Five cases" },
      { p: "For each case ask two questions: where does the truth live, and how does each app get it?" },
      {
        list: [
          "Who is signed in to the store: a session cookie on the shared domain. Every zone checks the session itself, through one shared auth package, because each app's proxy sees only its own paths.",
          "The cart count in the header: a server API that the shop team owns. Each zone's header calls the API; `web` never reads the shop's database.",
          "Theme, language, consent: a cookie. Each zone's server reads it and renders the right HTML the first time. Kept only in `localStorage`, the page would flash.",
          "Filters, search, the selected item: the URL, as in `/shop?size=42`. Links carry it between zones, the Back button works, and there is nothing to synchronise.",
          "Two widgets on one page that react to each other, such as an Add to cart button and the mini cart beside it: memory, as one shared context or a browser event. Both apps load one copy of the module, or agree on the event's name and payload.",
        ],
      },
      {
        p: "The sign-in case follows Vercel's microfrontends documentation. The other four are common practice, not something this demo tests: MFE Lite has no sign-in and no server store. It implements the last case with a Like button instead of a cart, described in \"Sharing state between zones\".",
      },
      { h: "Three things to avoid" },
      {
        list: [
          "`localStorage` as the main channel between apps: a server cannot read it, and nothing says who owns a key.",
          "One global store that every app reads and writes: it ties the apps' releases together again.",
          "One zone reading another team's database: the owning team's API is the boundary.",
        ],
      },
      {
        p: "The rule behind every case: decide where the truth lives first, then how each page gets a copy.",
      },
    ],
    seeAlso: [{ href: "/lab.html#state", label: "Lab: five places, three distances" }],
  },
  {
    slug: "getting-started",
    part: "example",
    title: "Getting started",
    summary: "Run both zones locally behind one proxy and check which zone answered.",
    blocks: [
      {
        p: "MFE Lite is a pnpm + Turborepo monorepo with two Next.js apps: `apps/shell` (the default app) and `apps/blog` (a child zone). `packages/ui` holds the header both apps share.",
      },
      { code: "pnpm install\npnpm dev   # shell :3000, blog :3001, microfrontends proxy :3024" },
      {
        p: "Open http://localhost:3024, not the app ports. The proxy on 3024 reads `apps/shell/microfrontends.json` and plays the part that Vercel's routing layer plays in production.",
      },
      { h: "Which zone answered?" },
      {
        p: "Every response carries `x-mfe-zone: shell` or `x-mfe-zone: blog`, set by that zone's `proxy.ts`. The badge in the header shows the same fact in the browser.",
      },
      {
        code: [
          "curl -sI localhost:3024/      | grep x-mfe-zone   # shell",
          "curl -sI localhost:3024/blog  | grep x-mfe-zone   # blog",
          "curl -sI localhost:3024/docs  | grep x-mfe-zone   # blog",
        ].join("\n"),
      },
      { h: "Tests" },
      {
        p: "`pnpm test` runs the routing contract tests in `apps/shell/__tests__/routing.test.ts` and the shared-likes tests in `apps/shell/__tests__/likes.test.ts`. `pnpm typecheck` and `pnpm build` cover the rest.",
      },
    ],
  },
  {
    slug: "routing",
    part: "example",
    title: "Routing",
    summary: "How one domain is split between two apps, decided before any app code runs.",
    blocks: [
      {
        p: "`microfrontends.json` in the default app is the only routing table. The shell declares no routes: it owns every path that nobody else claims. The blog claims three groups of paths:",
      },
      {
        code: [
          '{ "group": "blog", "paths": ["/blog", "/blog/:path*"] },',
          '{ "group": "docs", "paths": ["/docs", "/docs/:path*"] },',
          '{ "group": "components", "paths": ["/components", "/components/:path*"] }',
        ].join("\n"),
      },
      { h: "One decision, before any code runs" },
      {
        list: [
          "Vercel's routing layer matches the path against the table. `/blog`, `/docs` and `/components` go straight to the blog project; the shell never sees them.",
          "Every other path, `/` included, goes to the shell, which answers with its own page or its 404.",
        ],
      },
      { h: "Rules for the shell's matcher" },
      {
        list: [
          "The shell's `proxy.ts` only stamps `x-mfe-zone: shell`; it makes no routing decision.",
          "Its matcher excludes `_next/`, `vc-ap-` and the blog's `/blog`, `/docs` and `/components` paths, or the shell would shadow the blog and its assets.",
        ],
      },
      {
        p: "The routing tests check both: every sample path lands in the expected app, and the shell's matcher skips every path the blog owns.",
      },
    ],
    seeAlso: [{ href: "/lab.html#vertical", label: "Lab: vertical, a request step by step" }],
  },
  {
    slug: "links-and-assets",
    part: "example",
    title: "Links and assets across zones",
    summary: "What happens when a link crosses from one app to the other, and why the two apps' files never collide.",
    blocks: [
      {
        p: "The shared header uses `Link` from `@vercel/microfrontends/next/client` instead of `next/link`. It knows the routing table, because `withMicrofrontends` bakes it into each app at build time.",
      },
      {
        list: [
          "A link to a path in the same zone renders `next/link`: a client-side navigation, as in any Next.js app.",
          "A link to a path in the other zone renders a plain `<a>`: a full page load, because the other zone is a different deployment with its own JavaScript.",
        ],
      },
      {
        p: "`PrefetchCrossZoneLinks` in each layout adds speculation rules, so the browser can prefetch the other zone's pages before the click and the full page load feels close to instant.",
      },
      { h: "Assets" },
      {
        p: "Both apps are Next.js apps, so both would serve their files under `/_next/`. `withMicrofrontends` gives the child zone a hashed prefix instead, and Vercel routes that prefix to the blog:",
      },
      {
        code: [
          "/_next/static/...               # shell (default app)",
          "/vc-ap-5d190e/_next/static/...  # blog",
        ].join("\n"),
      },
      {
        p: "This is also why the shell's proxy matcher must skip `vc-ap-`: otherwise the shell would intercept the blog's files.",
      },
    ],
    seeAlso: [{ href: "/lab.html#setup", label: "Lab: where each piece lives" }],
  },
  {
    slug: "horizontal",
    part: "example",
    title: "One page, two deployments",
    summary: "How the shell's /horizontal page embeds components that the blog builds and deploys.",
    blocks: [
      {
        p: "Routing splits the site by path: each page comes from one app. The shell's `/horizontal` page goes one step further and puts both apps on one page: its own text, plus two components rendered by this blog project.",
      },
      {
        list: [
          "`/components/latest-posts`: a Server Component. It arrives as HTML and needs no JavaScript.",
          "`/components/reactions`: a Client Component with a Like button. Its JavaScript is built by the blog and hydrates inside the shell's page, and its count also shows in the shell's header (see \"Sharing state between zones\").",
        ],
      },
      { h: "How it is wired" },
      {
        p: "The blog wraps each component page in `ExposeRemoteComponent` from `remote-components`. The shell renders `ConsumeRemoteComponent` with a relative `src`, inside an error boundary and `Suspense`:",
      },
      {
        code: [
          "// apps/shell/app/horizontal/remote-slot.tsx",
          "<SlotBoundary label={label}>",
          "  <Suspense fallback={<div className=\"card\">Loading {label}…</div>}>",
          "    <ConsumeRemoteComponent src={src} />",
          "  </Suspense>",
          "</SlotBoundary>",
        ].join("\n"),
      },
      {
        list: [
          "On the server, the shell fetches `https://mfe-lite-shell.vercel.app/components/<name>`. That request goes through the same routing as a visitor's, so it reaches the blog's current production deployment.",
          "The page is rendered per request, so a blog deployment shows up on the next page load without a shell build.",
          "If the blog is down, the page still answers and each slot shows its fallback.",
        ],
      },
      { h: "What it costs" },
      {
        list: [
          "Each component renders in an open Shadow DOM: the blog's CSS stays inside it, and page-level selectors do not see it.",
          "The components bring the blog's own JavaScript, about as much as the shell's.",
          "Links inside a component are plain `<a>` tags: the component does not know which zone its host page belongs to.",
          "Preview deployments are behind Deployment Protection, so the page is demonstrated on production only.",
        ],
      },
      {
        p: "Each card says `served by: blog`, inside a dashed frame that the shell draws. After a blog-only deployment the cards change on the next request, while the shell's deployment is canceled as unaffected.",
      },
    ],
    seeAlso: [
      { href: "/horizontal", label: "The /horizontal page" },
      { href: "/lab.html#horizontal", label: "Lab: the horizontal page, step by step" },
    ],
  },
  {
    slug: "cross-origin",
    part: "example",
    title: "A remote on another domain",
    summary: "How the shell's /cross-origin page embeds components from a third project on its own domain, outside the group, and the CORS headers that takes.",
    blocks: [
      {
        p: "On `/horizontal` the remote is this blog: an app in the group, reached on the shell's own domain. The shell's `/cross-origin` page embeds two components from a third project, `mfe-lite-widgets`, that lives elsewhere: its own repo, its own Vercel project, its own domain `mfe-lite-widgets.vercel.app`, and no place in the microfrontends group.",
      },
      {
        list: [
          "`/components/hello`: a Server Component. It arrives as HTML.",
          "`/components/counter`: a Client Component. It shows where its code comes from and which origin it runs on, and counts clicks once it has hydrated.",
        ],
      },
      { h: "How it is wired" },
      { p: "The shell uses the same slot as on `/horizontal`, with a full URL as `src`:" },
      {
        code: [
          "// apps/shell/app/cross-origin/page.tsx",
          "const widgets = process.env.WIDGETS_ORIGIN ?? \"https://mfe-lite-widgets.vercel.app\";",
          "",
          "<RemoteSlot from=\"widgets\" src={`${widgets}/components/hello`} label=\"Hello\" />",
          "<RemoteSlot from=\"widgets\" src={`${widgets}/components/counter`} label=\"Counter\" />",
        ].join("\n"),
      },
      {
        list: [
          "The shell's server fetches each component from the widgets' domain directly. No routing file is involved, and requests between servers are not subject to CORS.",
          "The browser then loads the counter's JavaScript from the widgets' domain. `remote-components` does that with `fetch()`, so the widgets must answer with CORS headers that name the shell's origin.",
          "A widgets deployment comes from the widgets' own repo. It creates no deployment of the shell or the blog, and the next request to `/cross-origin` shows it.",
        ],
      },
      { h: "The CORS headers" },
      {
        p: "The widgets project allows one origin, the shell's, in its `proxy.ts`. The library's middleware does most of the work; two findings took a few more lines:",
      },
      {
        code: [
          "// mfe-lite-widgets/proxy.ts (shortened)",
          "const expose = withExposeRemoteComponents(undefined, { cors: { origin: SHELL_ORIGIN } });",
          "",
          "export async function proxy(request: NextRequest) {",
          "  const response = await expose(request);",
          "  if (!response.headers.has(\"access-control-allow-origin\")) {",
          "    response.headers.set(\"Access-Control-Allow-Origin\", ALLOWED[0]);",
          "  }",
          "  // and Vary: Origin, if it is not there yet",
          "  return response;",
          "}",
          "",
          "export const config = { matcher: [\"/components/:path*\", \"/_next/static/:path*\"] };",
        ].join("\n"),
      },
      {
        list: [
          "Vercel fills in `Access-Control-Allow-Origin: *` on a static file or prerendered page that has none. The library leaves the header out for an origin it does not allow, so at first every origin could read the widgets' JavaScript. Naming the shell's origin whenever the library set nothing closes that: a page on `mfe-lite-blog.vercel.app` is now blocked.",
          "`Vary: Origin` goes on every response. The library sends it only with its CORS headers, so a copy cached without them could be reused for the shell's CORS fetch, which then fails. It happened locally, where two ports of `localhost` are one site and share the browser's cache; two `*.vercel.app` projects are different sites.",
        ],
      },
      { h: "Good to know" },
      {
        list: [
          "CORS decides which pages may run the widgets' code in a browser. It hides nothing: anyone can open the component URLs, and any server can fetch them.",
          "Shared at run time: React and Next.js only. The widgets import none of MFE Lite's packages, so this page has no shared like count.",
          "With the widgets stopped (tested locally), the page still answers and each slot shows its fallback.",
          "A project outside the group takes no group slot, so the Hobby limit of two projects per group does not apply to it.",
          "Preview deployments are behind Deployment Protection, so the page is demonstrated on production only.",
        ],
      },
    ],
    seeAlso: [
      { href: "/cross-origin", label: "The /cross-origin page" },
      { href: "https://github.com/vinhnguyen221b/mfe-lite-widgets", label: "The widgets repo" },
      { href: "/lab.html#cross-origin", label: "Lab: a remote on another domain" },
    ],
  },
  {
    slug: "shared-state",
    part: "example",
    title: "Sharing state between zones",
    summary: "How a Like in a blog component writes into a React context that the shell owns, and how the count survives page loads.",
    blocks: [
      {
        p: "This is MFE Lite's own case of shared state: two widgets on one page, built by two apps.",
      },
      {
        p: "Press Like in the blog's card on `/horizontal` and the ♥ count in the header and the shell's panel follow. The header and the panel are rendered by the shell; the button is built by this blog project. All three read one React context, held by the shell.",
      },
      { h: "One module, shared" },
      {
        list: [
          "By default `remote-components` shares only `react`, `react-dom` and `next/*` between the shell and an embedded component. Everything else is bundled once per zone, so the blog would bring its own copy of a context and find no provider for it.",
          "Both apps therefore list one more module as shared. On `/horizontal`, the blog's import of it is the shell's live copy, so the blog's button finds the shell's provider.",
          "Each zone's root layout renders a `LikesProvider`. On a blog page like this one, the button uses the blog's own provider.",
        ],
      },
      {
        code: [
          "// apps/shell/next.config.ts and apps/blog/next.config.ts",
          "export default withRemoteComponentsConfig(withMicrofrontends(nextConfig), {",
          '  shared: ["@mfe-lite/ui/likes-context"],',
          "});",
        ].join("\n"),
      },
      {
        code: [
          "// apps/blog/app/components/reactions/reactions.tsx",
          'import { useLikesStore } from "@mfe-lite/ui/likes-context";',
          "",
          "const { count, like, owner } = useLikesStore();   // owner: \"shell\" on /horizontal, \"blog\" here",
          "<button data-store={owner} onClick={() => like?.()}>Like · {count}</button>",
        ].join("\n"),
      },
      {
        figure: "likes-same-page",
        caption: "On the same page, the blog's button writes into the shell's provider. Nothing is stored or sent.",
      },
      {
        p: "`apps/shell/__tests__/likes.test.ts` renders a provider and a consumer: from the same copy of the module they connect, from two separate copies (each zone bundling its own) the consumer gets `like: null`.",
      },
      { h: "Between pages" },
      {
        p: "Moving between a shell page and a blog page, or reloading, is a full page load: a new React tree and a new provider. The provider saves the count in `localStorage` under `mfe-lite:likes` and loads it when it mounts. Both zones are served from one origin, so they read the same key, and the browser's `storage` event updates other tabs.",
      },
      {
        figure: "likes-between-pages",
        caption: "Across pages, the two apps never talk to each other. They read and write the same key.",
      },
      { h: "What is shared, what is saved" },
      {
        list: [
          "The same page, both apps (`/horizontal`): shared. One React context, through `shared`; it updates at once and nothing is stored or sent.",
          "Another page, either app: saved. A new page builds a new provider, which loads the count this browser saved.",
          "Another tab: saved. The browser's `storage` event tells the other tab to load the saved count again.",
          "Another browser or visitor: neither. This demo has no server, so each browser keeps its own count.",
        ],
      },
      { h: "In production" },
      {
        p: "`localStorage` is this demo's stand-in. A real app would keep the count on a server, behind an API owned by the team that owns the feature: here this blog, for example an `/api/likes` route on a database such as Redis. The shell would call that API through the shared domain, never the database, and each layout would render the count from it, so the HTML shows the real number. The shared context would not change: it stays the in-page copy that updates at once when someone presses Like. Only where the provider loads and saves the count would change.",
      },
      { h: "Limits" },
      {
        list: [
          "Sharing happens in the browser. This blog renders the component's server HTML under its own layout; the shell's module takes over when the page loads.",
          "The shared module is an API between two deployments: this button runs against the shell's build of it. Change `count`, `like` and `owner` so both the old and the new side keep working.",
          "The count is per browser and per origin: the blog project's own domain keeps its own count. A count shared by every visitor would need server-side storage.",
          "If the blog is down, `/horizontal` shows a fallback in place of the button, and the shell's header and panel keep the saved count.",
        ],
      },
    ],
    seeAlso: [{ href: "/lab.html#one-like", label: "Lab: one Like, two apps" }],
  },
  {
    slug: "deploy",
    part: "example",
    title: "Deploying on Vercel Hobby",
    summary: "Two projects, one group, and the limits and surprises of the free plan.",
    blocks: [
      {
        p: "Each app is its own Vercel project with its own builds, deployments and rollbacks: `mfe-lite-shell` (Root Directory `apps/shell`) and `mfe-lite-blog` (Root Directory `apps/blog`). Each app's `vercel.json` builds only that app with `pnpm turbo build --filter=<package>`.",
      },
      { p: "A microfrontends group joins the two projects on the shell's domain:" },
      {
        code: [
          "vercel microfrontends create-group --name mfe-lite --default-app mfe-lite-shell \\",
          "  --project mfe-lite-shell --project mfe-lite-blog \\",
          "  --project-default-route mfe-lite-blog=/docs --yes",
        ].join("\n"),
      },
      { h: "Good to know" },
      {
        list: [
          "Hobby allows one microfrontends group per team, with two projects.",
          "`create-group` must list the default app among `--project` too.",
          "Deployments built before the group existed ignore `microfrontends.json`: redeploy both projects once after creating it.",
          "Vercel skips a project that a commit does not affect: a change only under `apps/blog` builds only the blog, while a change outside the apps (a doc at the repo root, for example) builds both.",
          "A failed blog build leaves the shell's current deployment up.",
        ],
      },
    ],
    seeAlso: [{ href: "/lab.html#setup", label: "Lab: try the checks yourself" }],
  },
];
