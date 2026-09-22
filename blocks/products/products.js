const DEFAULT_ENDPOINT = 'https://4462-2804-7f0-b9c3-7e32-4ea4-c3b5-219d-94c8.ngrok-free.app/graphql';
const DEFAULT_CATEGORY_ID = 2;
const DEFAULT_PAGE_SIZE = 12;

const PRODUCTS_BY_CATEGORY_QUERY = `
  query GetProductsByCategory($id: Int!, $pageSize: Int!, $currentPage: Int!) {
    category(id: $id) {
      name
      products(pageSize: $pageSize, currentPage: $currentPage) {
        total_count
        items {
          id
          sku
          name
          url_key
          url_suffix
          small_image {
            url
            label
          }
          price_range {
            minimum_price {
              regular_price {
                value
                currency
              }
              final_price {
                value
                currency
              }
            }
          }
        }
      }
    }
  }
`;

/**
 * Reads the key/value config table the author can place inside the block
 * (e.g. "Category ID" / "2", "Endpoint" / "https://...", "Page Size" / "12").
 * @param {Element} block The products block element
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

async function fetchCategoryProducts(endpoint, categoryId, pageSize, currentPage) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: PRODUCTS_BY_CATEGORY_QUERY,
      variables: {
        id: categoryId, pageSize, currentPage,
      },
    }),
  });

  if (!res.ok) throw new Error(`Products GraphQL request failed: ${res.status}`);

  const { data, errors } = await res.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data?.category;
}

function productUrl(product) {
  if (!product.url_key) return '#';
  return `/${product.url_key}${product.url_suffix || ''}`;
}

function formatPrice(priceRange) {
  const money = priceRange?.minimum_price?.final_price;
  if (!money) return '';
  return new Intl.NumberFormat(navigator.language, {
    style: 'currency',
    currency: money.currency,
  }).format(money.value);
}

function buildProductCard(product) {
  const li = document.createElement('li');
  li.className = 'products-item';

  const link = document.createElement('a');
  link.className = 'products-item-link';
  link.href = productUrl(product);

  if (product.small_image?.url) {
    const img = document.createElement('img');
    img.className = 'products-item-image';
    img.src = product.small_image.url;
    img.alt = product.small_image.label || product.name;
    img.loading = 'lazy';
    link.append(img);
  }

  const name = document.createElement('span');
  name.className = 'products-item-name';
  name.textContent = product.name;
  link.append(name);

  const price = document.createElement('span');
  price.className = 'products-item-price';
  price.textContent = formatPrice(product.price_range);
  link.append(price);

  li.append(link);
  return li;
}

/**
 * Loads products for a category from the commerce GraphQL endpoint
 * and renders them as a product grid.
 * @param {Element} block The products block element
 */
export default async function decorate(block) {
  const config = readConfig(block);
  const endpoint = config.endpoint || DEFAULT_ENDPOINT;
  const categoryId = Number(config.categoryid || DEFAULT_CATEGORY_ID);
  const pageSize = Number(config.pagesize) || DEFAULT_PAGE_SIZE;
  block.textContent = '';

  let category;
  try {
    category = await fetchCategoryProducts(endpoint, categoryId, pageSize, 1);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('products block: could not load products', error);
    block.innerHTML = '<p class="products-error">Products could not be loaded.</p>';
    return;
  }

  const items = category?.products?.items;
  if (!items?.length) {
    block.innerHTML = '<p class="products-error">No products found for this category.</p>';
    return;
  }

  const ul = document.createElement('ul');
  ul.className = 'products-list';
  items.forEach((product) => ul.append(buildProductCard(product)));
  block.append(ul);
}
