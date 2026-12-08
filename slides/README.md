# Slides: Microfrontends on Vercel

The 27-slide deck that goes with this repo. View it at https://claude.ai/artifact/7ghfQy5MmuoU4tgMAtZ4zD.

It runs theory first, then the example:

| Slides | Part |
|---|---|
| 1–3 | Why microfrontends, and when not to use them |
| 4–10 | Theory, vertical split: the idea, then how Vercel routes, links, deploys and previews it |
| 11–13 | Theory, horizontal split: the idea, remote components, and choosing between three ways to share UI |
| 14–15 | Theory, shared state: where it can live, and five cases in practice |
| 16–23 | The example: MFE Lite, five claims, and one slide that checks each |
| 24–25 | Live demo, then the scoreboard: five claims, five checks |
| 26–27 | Trade-offs and lessons from the build |

The theory uses a made-up store, `acme.com`, with a `web` app and a `shop` app. In MFE Lite the shell plays `web` and the blog plays `shop`.

## Files

- `microfrontends-on-vercel.pptx`: the same 27 slides as a 16:9 PowerPoint file, for reports and offline use. Each slide is a picture of the rendered slide, so the text in it cannot be edited.
- `deck.json`: the title, the slide order, the sections and the fonts.

The slides themselves live in the deck at the link above; the PowerPoint file is a snapshot of them.
