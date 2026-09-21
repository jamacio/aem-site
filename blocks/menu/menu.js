import { moveInstrumentation } from '../../scripts/scripts.js';

function closeAllDropdowns(nav) {
  nav.querySelectorAll('.menu-drop[aria-expanded="true"]').forEach((item) => {
    item.setAttribute('aria-expanded', 'false');
  });
}

/**
 * Turns each <li> that has a nested <ul> into a keyboard/click-accessible
 * dropdown. The links themselves already work with no JS at all — this
 * only adds the toggle affordance and aria-expanded state.
 * @param {Element} nav The menu-nav element
 */
function decorateDropdowns(nav) {
  nav.querySelectorAll('li').forEach((li) => {
    const submenu = li.querySelector(':scope > ul');
    if (!submenu) return;

    li.classList.add('menu-drop');
    li.setAttribute('aria-expanded', 'false');

    const link = li.querySelector(':scope > a');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'menu-drop-toggle';
    toggle.setAttribute('aria-label', `${link ? link.textContent.trim() : 'submenu'} - toggle submenu`);
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const expanded = li.getAttribute('aria-expanded') === 'true';
      li.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    });
    (link || submenu).before(toggle);
  });

  nav.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') closeAllDropdowns(nav);
  });
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) closeAllDropdowns(nav);
  });
}

/**
 * Renders the store menu. The actual category links are content authored
 * by the sync script (see tools/menu-sync), so they are already present
 * server-side, before any JS runs. This decorate() only wires up the
 * dropdown interaction on top of that existing markup.
 * @param {Element} block The menu block element
 */
export default function decorate(block) {
  const content = block.querySelector('ul');

  if (!content) {
    block.innerHTML = '<p class="menu-error">Menu is empty. Run the category sync script.</p>';
    return;
  }

  const nav = document.createElement('nav');
  nav.className = 'menu-nav';
  nav.setAttribute('aria-label', 'Menu');
  moveInstrumentation(block, nav);
  nav.append(content);
  block.replaceChildren(nav);

  decorateDropdowns(nav);
}
