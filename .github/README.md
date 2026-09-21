# AEM Site Trial

An [Adobe Experience Manager Edge Delivery Services](https://www.aem.live/) project, built on the [aem-boilerplate-xwalk](https://github.com/aemsitestrial/aem-boilerplate-xwalk) template and authored through the [Universal Editor](https://www.aem.live/developer/universal-editor). Content lives in AEM Author; code lives here and deploys on every push to `main`.

## Environments

URLs follow the pattern `https://<branch>--<repo>--<org>.aem.page` (preview) and `.aem.live` (live). Example, for this trial instance:

```
Preview: https://main--vibrantdolphin12101--aemsitestrial.aem.page/
Live: https://main--vibrantdolphin12101--aemsitestrial.aem.live/
```

> This project runs on the [aem.live 30-day trial](https://www.aem.live/developer/ue-trial). The sandbox (AEM Author, and the URLs above) is deleted 30 days after signup — everything committed to this repo survives, but the environments themselves will need to be recreated and the URLs above will change.

## Blocks

Custom blocks live under [`blocks/`](../blocks):

| Block | Purpose |
|---|---|
| `header` | Site header, loads the nav fragment |
| `footer` | Site footer |
| `hero` | Hero banner |
| `cards` | Card grid |
| `columns` | Multi-column layout |
| `fragment` | Includes another AEM page as a fragment |
| `menu` | Store navigation, rendered from the commerce GraphQL category tree ([details](../blocks/menu/menu.js)) |

Components are registered for the Universal Editor via each block's `_<name>.json` file, merged into the root `component-definition.json`, `component-models.json`, and `component-filters.json` by `npm run build:json`.

## Prerequisites

- Node.js 18.3.x or newer
- AEM Cloud Service release 2024.8 or newer (>= 17465)

## Local development

```bash
npm install
npm i -g @adobe/aem-cli   # once
aem up                    # opens http://localhost:3000
```

`aem up` serves the code from your machine and proxies content from the AEM Author environment, so JS/CSS changes are visible without any build or deploy step.

## Linting

```bash
npm run lint       # JS + CSS
npm run lint:fix
```

## Documentation

- [www.aem.live](https://www.aem.live/) — Edge Delivery Services docs
- [Universal Editor](https://www.aem.live/developer/universal-editor)
- [Block Collection](https://www.aem.live/developer/block-collection)
