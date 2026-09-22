/*
 * Syncs the commerce category tree into the "menu" block's authored content,
 * so the store menu is served as plain server-rendered HTML — no client-side
 * fetch, no JS required for the links themselves to exist or work.
 *
 * Run manually:
 *   AEM_HOST=... AEM_TOKEN=... AEM_BLOCK_PATH=... node tools/menu-sync/sync-menu.js
 *
 * Or on a schedule (e.g. a GitHub Action) with the same env vars set as secrets.
 *
 * Required env vars:
 *   AEM_HOST        e.g. https://author-p12345-e123456.adobeaemcloud.com
 *   AEM_TOKEN       local dev token (Developer Console > Integrations) or a
 *                   service credentials access token
 *   AEM_BLOCK_PATH  JCR path to the menu block instance, e.g.
 *                   /content/<site>/<page>/jcr:content/root/section/menu
 *
 * Optional env vars:
 *   GRAPHQL_ENDPOINT  defaults to the commerce GraphQL endpoint below
 *   CATEGORY_ID       defaults to 84
 */

const DEFAULT_ENDPOINT = 'https://84ab-2804-7f0-b9c3-7e32-b3bf-c667-6801-495.ngrok-free.app/graphql';
const DEFAULT_CATEGORY_ID = 84;

const CATEGORY_MENU_QUERY = `
  query GetCategories($id: Int!) {
    category(id: $id) {
      name
      include_in_menu
      url_path
      url_suffix
      children {
        children_count
        id
        include_in_menu
        name
        position
        url_path
        url_suffix
        children {
          children_count
          id
          include_in_menu
          name
          position
          url_path
          url_suffix
        }
      }
    }
  }
`;

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

async function fetchCategoryMenu(endpoint, categoryId) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: CATEGORY_MENU_QUERY,
      variables: { id: categoryId },
    }),
  });

  if (!res.ok) throw new Error(`Menu GraphQL request failed: ${res.status}`);

  const { data, errors } = await res.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data?.category;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function categoryUrl(category) {
  if (!category.url_path) return '#';
  return `/${category.url_path}${category.url_suffix || ''}`;
}

function buildMenuHtml(categories) {
  const items = [...categories]
    .filter((category) => category.include_in_menu)
    .sort((a, b) => a.position - b.position)
    .map((category) => {
      const href = escapeHtml(categoryUrl(category));
      const name = escapeHtml(category.name);
      const children = category.children?.length ? buildMenuHtml(category.children) : '';
      return `<li><a href="${href}">${name}</a>${children}</li>`;
    })
    .join('');
  return `<ul>${items}</ul>`;
}

async function updateBlockContent(host, token, blockPath, html) {
  const res = await fetch(`${host}${blockPath}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ menuContent: html }),
  });

  if (!res.ok) throw new Error(`AEM content update failed: ${res.status} ${await res.text()}`);
}

async function run() {
  const aemHost = requireEnv('AEM_HOST');
  const aemToken = requireEnv('AEM_TOKEN');
  const blockPath = requireEnv('AEM_BLOCK_PATH');
  const endpoint = process.env.GRAPHQL_ENDPOINT || DEFAULT_ENDPOINT;
  const categoryId = Number(process.env.CATEGORY_ID || DEFAULT_CATEGORY_ID);

  // eslint-disable-next-line no-console
  console.log(`Fetching category ${categoryId} from ${endpoint}...`);
  const category = await fetchCategoryMenu(endpoint, categoryId);

  if (!category?.children?.length) {
    throw new Error('Category has no menu-eligible children — aborting to avoid wiping the menu.');
  }

  const html = buildMenuHtml(category.children);

  // eslint-disable-next-line no-console
  console.log(`Writing menu content to ${blockPath}...`);
  await updateBlockContent(aemHost, aemToken, blockPath, html);

  // eslint-disable-next-line no-console
  console.log('Menu synced. Remember to Preview + Publish the page in the Sidekick.');
}

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('menu sync failed:', error.message);
  process.exitCode = 1;
});
