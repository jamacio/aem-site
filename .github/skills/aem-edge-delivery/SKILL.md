---
name: aem-edge-delivery
description: Development on Adobe Experience Manager (AEM) with Edge Delivery Services, Universal Editor, and aem.live's free 30-day trial. Use whenever the user mentions AEM, Adobe Experience Manager, Edge Delivery Services, EDS, Universal Editor, aem.live, blocks, clientlibs, Content Fragments, AEM GraphQL, aem-cli, adobeaemcloud.com, or AEM boilerplate repositories — including when they only describe the problem ("my AEM site won't load the CSS", "how do I fetch data from a Content Fragment", "how do I create a new component for the author") without naming the technology. Covers: setting up the trial environment, cloning and running the project locally, writing JS/CSS blocks, registering components in the Universal Editor, safely consuming the AEM GraphQL API, and the difference between EDS and classic AEM (6.5 / Core Components / clientlibs).
---

# AEM Edge Delivery Services

Practical guide for working on AEM projects with Edge Delivery Services (EDS) and Universal Editor, including the free trial environment.

## Before answering: identify the AEM model

The user could be in one of two very different worlds, and the wrong answer costs them hours. Figure out which one before giving instructions:

| Signal | Model | How to develop |
|---|---|---|
| `*.aem.live`, `*.aem.page`, Universal Editor, GitHub boilerplate, `aem up` | **Edge Delivery Services** | Blocks in plain JS/CSS, deploy via `git push` |
| `localhost:4502`, `ui.apps`, Maven, HTL, clientlibs, `/apps/...` | **Classic AEM** (6.5 or traditional AEMaaCS) | Maven project, clientlibs, deploy via package |

EDS replaces AEM Publish/Dispatcher and the traditional way of building experiences with Core Components. In EDS **there are no clientlibs, JCR, Sling, or HTL**. If the user asks about clientlibs while on an EDS project, flag the incompatibility instead of improvising.

Details on both models are in `references/classic-aem.md`.

## Fundamental EDS rules

These four rules explain almost every mistake made by people coming from classic AEM:

1. **Nobody writes HTML files.** The page's HTML is generated from content the author creates. Your code receives already-rendered DOM and transforms it.
2. **There is no build or pipeline.** `git push` to the `main` branch publishes the code in seconds.
3. **Code and content are separate.** Code comes from GitHub; content comes from AEM Author (or from Google Drive/SharePoint, depending on the project).
4. **Everything runs in the browser.** There is no server-side runtime of your own inside EDS — if you need a secret (token, API key), it goes to an external proxy.

## Standard workflow

When the user asks to create or change something in an EDS project, follow this order:

```bash
git clone https://github.com/<org>/<repo>.git
cd <repo>
npm install
npm i -g @adobe/aem-cli   # one time only
aem up                    # opens localhost:3000
```

`aem up` serves the **code** from the local machine and fetches the **content** from the remote environment through a proxy. That's why you can iterate on JS/CSS without any deployment.

Publishing: `git push` ships the code; the author publishes the content via the Sidekick (Preview → Publish).

## Writing a block

A block is a folder under `blocks/` with two files sharing the same name. The boilerplate's `scripts/aem.js` automatically loads the JS and CSS for every block present on the page — there's no manual import. The folder name must match exactly the block name used in the content.

```
blocks/
  products/
    products.js
    products.css
```

The JS exports a default `decorate` that receives the block's element already in the DOM:

```js
export default async function decorate(block) {
  const config = block.textContent.trim();  // reads what the author wrote
  block.textContent = '';                   // clears it
  // ... build the new DOM and append it to the block
}
```

Scope all CSS under the block's class (`.products .list { ... }`) so styles don't leak into the rest of the page.

Full patterns — reading a config table, optimized images, lazy loading, `decorateIcons`, async blocks — are in `references/blocks.md`. Read that file before writing a non-trivial block.

## Registering components in the Universal Editor

For the author to be able to insert the block into a page, it must be declared in three files at the repo root:

- `component-definition.json` — what shows up in the component list
- `component-models.json` — the editable fields
- `component-filters.json` — where the component can be inserted

Schemas and a full example are in `references/universal-editor.md`.

## Consuming AEM GraphQL

The Content Fragments GraphQL API is the way to get structured data. Two approaches:

- **Persisted query** (`/graphql/execute.json/<config>/<name>`) — executed via HTTP GET, so it's cacheable. The default choice for production.
- **Dynamic query** (POST to `/content/_cq_graphql/<config>/endpoint.json`) — for queries assembled at runtime. Not cached.

Common trap: the persisted query endpoint **ignores any query sent in the POST body** — it only executes the saved `.gql`. If the user complains that the response includes fields they didn't ask for, this is almost always why.

Another trap: the persisted query must be **published**. If it isn't, the API returns empty data instead of an error.

**Never put an authentication token in block code.** The block runs in the browser and the token would be exposed to any visitor. The three legitimate approaches are described in `references/graphql.md`, along with Node code examples and credential configuration.

## Free 30-day trial

If the user wants an AEM environment without an enterprise license, the way to go is the Edge Delivery Services trial at `https://www.aem.live/developer/ue-trial`. It provides an AEM Cloud Author, a preview site, a live site, and a GitHub repository, all pre-configured.

Two warnings worth repeating to the user: **the environment is deleted after 30 days** (whatever is on GitHub survives, the rest doesn't), and **it's not for practicing classic AEM** — it has no clientlibs or JCR.

Step-by-step signup and pitfalls are in `references/trial.md`.

## How to communicate

A lot of people arrive in this ecosystem confusing AEM (Experience Manager) with Adobe Commerce, or trying to find a self-service trial that doesn't exist for classic AEM. When the question is ambiguous, ask which product before writing long instructions — a short question beats three answers about the wrong product.

When there's no free path to what the user wants, say so directly instead of suggesting a workaround that won't work. SDK and Quickstart downloads are restricted to accounts from provisioned organizations; a personal email won't solve it.
