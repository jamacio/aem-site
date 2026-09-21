# AEM GraphQL API (Content Fragments)

## Table of contents
- [Where to create the query](#where-to-create-the-query)
- [Persisted vs dynamic query](#persisted-vs-dynamic-query)
- [Calling from the server side](#calling-from-the-server-side)
- [Official SDK](#official-sdk)
- [Authentication](#authentication)
- [The token-in-browser problem](#the-token-in-browser-problem)
- [Common errors](#common-errors)

## Where to create the query

GraphiQL IDE on the author:

```
https://author-p<program>-e<environment>.adobeaemcloud.com/aem/graphiql.html
```

The GraphiQL IDE is the preferred method for developing, testing, and persisting queries before taking them to production. There's also a cURL route, doing a `PUT` to `/graphql/persist.json/<config>/<label>`, useful when you need to customize caching.

Persisted queries always use the endpoint of the corresponding Sites configuration: the global endpoint gives access to every Content Fragment Model; a configuration-specific endpoint only gives access to that configuration's models. The same query saved via the global endpoint and via a specific-configuration endpoint are **two different queries**, at different paths.

Adobe's recommendation: persist first on the author and then transfer to the production publish, which is what applications actually consume.

## Persisted vs dynamic query

| | Persisted | Dynamic |
|---|---|---|
| Endpoint | `/graphql/execute.json/<config>/<name>` | `/content/_cq_graphql/<config>/endpoint.json` |
| Method | GET | POST |
| CDN caching | yes | no |
| Query in payload | **ignored** | used |
| When to use | production, predictable data | query assembled at runtime |

Variables in a persisted query go in the path, separated by `;`:

```
/graphql/execute.json/my-project/products-all;limit=10;category=drinks
```

## Calling from the server side

Node 18+, no dependencies:

```js
// lib/aem.js
const AEM_HOST = process.env.AEM_HOST;   // https://author-pXXXX-eYYYY.adobeaemcloud.com
const TOKEN = process.env.AEM_TOKEN;     // never hardcode this

export async function runPersistedQuery(name, vars = {}) {
  const params = Object.entries(vars)
    .map(([k, v]) => `;${k}=${encodeURIComponent(v)}`)
    .join('');

  const res = await fetch(`${AEM_HOST}/graphql/execute.json/${name}${params}`, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) throw new Error(`AEM ${res.status}: ${await res.text()}`);

  const { data, errors } = await res.json();
  if (errors) throw new Error(JSON.stringify(errors));
  return data;
}
```

Dynamic query:

```js
const res = await fetch(`${AEM_HOST}/content/_cq_graphql/my-project/endpoint.json`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    query: `query { productList { items { _path title price } } }`,
  }),
});
```

## Official SDK

`@adobe/aem-headless-client-js` wraps the same behavior. It's initialized with `serviceURL` and `endpoint`, and `runPersistedQuery(name, variables)` executes the query; the data comes back in the response's `data` field. The `endpoint` isn't used when invoking a persisted query — it only matters for dynamic queries.

In frameworks with server-side rendering (Next.js, for example), the pattern is to call the headless client inside `getServerSideProps()` or equivalent, keeping the token out of the client bundle.

## Authentication

Querying the **author** always requires authentication. Options:

- **Local development token** — generated in the program's Developer Console, under Integrations. Valid for a few hours. Good for manual testing and development.
- **Service credentials / OAuth server-to-server** — for real usage. The backend exchanges the credentials for an access token and renews it automatically.

Querying the **publish** instance for public content usually requires no token, which is why the publish endpoint is the natural destination for open applications.

On the 30-day trial, the Developer Console may not be unlocked. If it isn't, test against a local AEM SDK or against the public delivery endpoint.

## The token-in-browser problem

Block code runs in the browser. Any token placed there is visible to any visitor — including in `localStorage`, an "obfuscated" variable, or a repo config file. There's no secure way to hide a secret in front-end code.

Three legitimate approaches:

1. **Public delivery endpoint** — published content, no token. The simplest option when it fits the need.
2. **Serverless proxy** — an App Builder action (Adobe I/O Runtime), an edge function, or any backend of yours holds the token, calls AEM, and returns the trimmed-down JSON. The block calls the proxy. Bonus: you control caching and the response format.
3. **Build time** — a Node script runs the query and writes a `.json` file into the repository. Works when the data changes rarely and content isn't personalized.

## Common errors

- **Empty response, no error** → the persisted query wasn't published. Publish it.
- **Returns more fields than requested in the POST** → you're hitting the persisted endpoint, which ignores the payload. Edit the `.gql` or use the dynamic endpoint.
- **401/403** → expired token (the local dev token lasts only a few hours) or wrong host (author vs publish).
- **CORS** → direct call from the browser to the author. Route it through a proxy.
- **Query disappears after recreating the environment** → persisted queries live under `/conf/...`; on the trial, everything is wiped at the end of the period. Version-control the `.gql` files.
