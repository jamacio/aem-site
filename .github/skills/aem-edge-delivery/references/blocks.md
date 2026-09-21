# Blocks in Edge Delivery Services

## Table of contents
- [Anatomy](#anatomy)
- [The decoration cycle](#the-decoration-cycle)
- [Reading config from content](#reading-config-from-content)
- [Full example](#full-example)
- [CSS](#css)
- [Images](#images)
- [Async blocks and performance](#async-blocks-and-performance)
- [Debugging](#debugging)

## Anatomy

```
blocks/
  block-name/
    block-name.js    # export default function decorate(block)
    block-name.css   # styles scoped by .block-name
```

The folder, the JS, the CSS, and the block name in the content all need to match. `scripts/aem.js` builds the path from the name — getting the name wrong results in a silent 404 and an unstyled block.

## The decoration cycle

The boilerplate renders the author's content into raw DOM and then calls each block's `decorate`. You receive an element like this:

```html
<div class="products block" data-block-name="products" data-block-status="loaded">
  <div>
    <div>category</div>
    <div>drinks</div>
  </div>
  <div>
    <div>limit</div>
    <div>10</div>
  </div>
</div>
```

Each row of the author's table becomes a child `<div>`; each cell, a grandchild `<div>`. Your job is to read this, clean it up, and build the final markup.

## Reading config from content

Key/value table pattern:

```js
function readConfig(block) {
  const config = {};
  [...block.children].forEach((row) => {
    const [keyCell, valueCell] = row.children;
    if (keyCell && valueCell) {
      config[keyCell.textContent.trim().toLowerCase()] = valueCell.textContent.trim();
    }
  });
  return config;
}
```

Item list pattern (each row is a card):

```js
const items = [...block.children].map((row) => ({
  image: row.querySelector('picture'),
  title: row.children[1]?.textContent.trim(),
}));
```

Block variations become extra classes: a block named `products (featured)` in the content generates `class="products featured block"`. Use this for style variants instead of creating duplicate blocks.

## Full example

```js
// blocks/products/products.js
import { createOptimizedPicture } from '../../scripts/aem.js';

function readConfig(block) {
  const config = {};
  [...block.children].forEach((row) => {
    const [k, v] = row.children;
    if (k && v) config[k.textContent.trim().toLowerCase()] = v.textContent.trim();
  });
  return config;
}

export default async function decorate(block) {
  const { category = 'all', limit = '12' } = readConfig(block);
  block.textContent = '';

  let items = [];
  try {
    const res = await fetch(`/api/products?category=${encodeURIComponent(category)}&limit=${limit}`);
    if (!res.ok) throw new Error(res.status);
    ({ items } = await res.json());
  } catch (e) {
    block.innerHTML = '<p class="products-error">Could not load products.</p>';
    return;
  }

  const ul = document.createElement('ul');
  ul.className = 'products-list';

  items.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'products-card';
    li.innerHTML = `
      <h3>${p.title}</h3>
      <p class="products-price">${p.price}</p>
    `;
    if (p.image) {
      li.prepend(createOptimizedPicture(p.image, p.title, false, [{ width: '480' }]));
    }
    ul.append(li);
  });

  block.append(ul);
}
```

Always handle the error case. A block that throws an exception leaves a visible hole on the page, and the author has no way to diagnose it.

## CSS

```css
/* blocks/products/products.css */
.products .products-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.products .products-card img {
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

/* variant */
.products.featured .products-card {
  border: 2px solid var(--link-color);
}
```

Use the CSS variables already defined in the boilerplate's `styles/styles.css` (`--background-color`, `--text-color`, `--link-color`, `--body-font-family`) instead of hardcoded colors — that way the block follows the site's theme.

Every selector starts with the block's class. Block CSS leaking into the page is one of the most common causes of hard-to-track bugs in EDS.

## Images

Use `createOptimizedPicture` from `scripts/aem.js` instead of a raw `<img>`. It generates a `<picture>` with WebP and `srcset`, which is a big part of the performance EDS promises.

For images coming from AEM via GraphQL, prefer the `_dynamicUrl` field from the AEM GraphQL APIs, which returns a URL without a host — you prefix it with the host of the AEM service you're querying.

## Async blocks and performance

Above-the-fold blocks block the LCP. If the block does a `fetch`, consider:

- rendering a skeleton immediately and filling it in afterward;
- reserving height via CSS (`min-height`, `aspect-ratio`) to avoid layout shift;
- marking the block as `eager` only when it's actually above the fold.

## Debugging

- Unstyled block → folder name differs from the block name in the content.
- `data-block-status="loading"` stuck → exception inside `decorate`. Check the console.
- Content doesn't show up in `aem up` → need to run Preview in the Sidekick; the proxy fetches the preview version.
- Changed the JS and nothing happens → hard reload; `aem up` doesn't invalidate module cache in every browser.
