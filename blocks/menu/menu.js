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

/**
 * Reads the key/value config table the author can place inside the block
 * (e.g. "Category ID" / "84", "Endpoint" / "https://...").
 * @param {Element} block The menu block element
 */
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

function categoryUrl(category) {
  if (!category.url_path) return '#';
  return `/${category.url_path}${category.url_suffix || ''}`;
}

function buildMenuList(categories) {
  const ul = document.createElement('ul');
  [...categories]
    .filter((category) => category.include_in_menu)
    .sort((a, b) => a.position - b.position)
    .forEach((category) => {
      const li = document.createElement('li');

      const link = document.createElement('a');
      link.href = categoryUrl(category);
      link.textContent = category.name;
      li.append(link);

      if (category.children?.length) {
        li.classList.add('menu-drop');
        li.setAttribute('aria-expanded', 'false');

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'menu-drop-toggle';
        toggle.setAttribute('aria-label', `${category.name} - toggle submenu`);
        toggle.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const expanded = li.getAttribute('aria-expanded') === 'true';
          li.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        });
        link.after(toggle);

        li.append(buildMenuList(category.children));
      }

      ul.append(li);
    });
  return ul;
}

function closeAllDropdowns(nav) {
  nav.querySelectorAll('.menu-drop[aria-expanded="true"]').forEach((item) => {
    item.setAttribute('aria-expanded', 'false');
  });
}

/**
 * Loads the store's category tree from the commerce GraphQL endpoint
 * and renders it as a multi-level menu.
 * @param {Element} block The menu block element
 */
export default async function decorate(block) {
  const config = readConfig(block);
  const endpoint = config.endpoint || DEFAULT_ENDPOINT;
  const categoryId = Number(config.categoryid || DEFAULT_CATEGORY_ID);
  block.textContent = '';

  let category;
  try {
    category = await fetchCategoryMenu(endpoint, categoryId);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('menu block: could not load categories', error);
    block.innerHTML = '<p class="menu-error">Menu could not be loaded.</p>';
    return;
  }

  if (!category?.children?.length) {
    block.innerHTML = '<p class="menu-error">Menu could not be loaded.</p>';
    return;
  }

  const nav = document.createElement('nav');
  nav.className = 'menu-nav';
  nav.setAttribute('aria-label', category.name || 'Menu');
  nav.append(buildMenuList(category.children));
  block.append(nav);

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) closeAllDropdowns(nav);
  });
  nav.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') closeAllDropdowns(nav);
  });
}
