/*
 * Hearthwell Supply theme script. No dependencies, no apps.
 * Every feature here is an upgrade: links and forms still work without JavaScript.
 * - Search and cart drawer use native <dialog> (focus containment, Escape to close).
 * - Cart changes use the Ajax Cart API with the Section Rendering API to redraw the drawer.
 */
(() => {
  const config = window.Hearthwell || { routes: {}, strings: {} };
  const routes = config.routes;
  const strings = config.strings;
  const DRAWER_SECTION = 'cart-drawer';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Status messages for screen readers ---------- */

  const statusEl = () => $('#CartStatus');
  function announce(message) {
    const el = statusEl();
    if (!el) return;
    el.textContent = '';
    window.setTimeout(() => {
      el.textContent = message;
    }, 50);
  }

  /* ---------- Dialogs ---------- */

  let lastTrigger = null;

  function openDialog(dialog, trigger) {
    if (!dialog || dialog.open) return;
    lastTrigger = trigger || document.activeElement;
    dialog.showModal();
    document.documentElement.classList.add('has-dialog');
  }

  function closeDialog(dialog) {
    if (!dialog || !dialog.open) return;
    dialog.close();
  }

  document.addEventListener('close', (event) => {
    if (!(event.target instanceof HTMLDialogElement)) return;
    document.documentElement.classList.remove('has-dialog');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    lastTrigger = null;
  }, true);

  document.addEventListener('click', (event) => {
    const closer = event.target.closest('[data-dialog-close]');
    if (closer) {
      closeDialog(closer.closest('dialog'));
      return;
    }
    // A click on the backdrop lands on the dialog element itself.
    if (event.target instanceof HTMLDialogElement && event.target.open) {
      const rect = event.target.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) closeDialog(event.target);
    }
  });

  /* ---------- Search ---------- */

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-search-open]');
    const dialog = $('#SearchDialog');
    if (!trigger || !dialog) return;
    event.preventDefault();
    openDialog(dialog, trigger);
    const input = $('input[type="search"]', dialog);
    if (input) {
      input.focus();
      input.select();
    }
  });

  /* ---------- Header dropdowns and mobile menu ---------- */

  function closeDetails(except) {
    $$('details[data-dropdown][open], details[data-menu-drawer][open]').forEach((d) => {
      if (d !== except) d.removeAttribute('open');
    });
  }

  document.addEventListener('click', (event) => {
    const inside = event.target.closest('details[data-dropdown], details[data-menu-drawer]');
    closeDetails(inside);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = $('details[data-dropdown][open], details[data-menu-drawer][open]');
    if (!open) return;
    open.removeAttribute('open');
    const summary = $('summary', open);
    if (summary) summary.focus();
  });

  document.addEventListener('focusout', (event) => {
    const details = event.target.closest('details[data-dropdown]');
    if (!details) return;
    window.setTimeout(() => {
      if (!details.contains(document.activeElement)) details.removeAttribute('open');
    }, 0);
  });

  /* ---------- Cart ---------- */

  const drawer = () => $('[data-cart-drawer]');
  const useDrawer = () => config.cartType === 'drawer' && drawer();

  function sectionIds() {
    const ids = [];
    if (drawer()) ids.push(DRAWER_SECTION);
    const page = $('[data-cart-page]');
    if (page && page.dataset.sectionId) ids.push(page.dataset.sectionId);
    return ids;
  }

  async function cartRequest(url, body) {
    const sections = sectionIds();
    const payload = Object.assign({}, body, sections.length ? {
      sections,
      sections_url: window.location.pathname,
    } : {});
    const response = await fetch(`${url}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok || data.status) {
      const error = new Error(data.description || data.message || strings.error);
      error.data = data;
      throw error;
    }
    return data;
  }

  function parse(html) {
    return new DOMParser().parseFromString(html, 'text/html');
  }

  function renderSections(sections) {
    if (!sections) return;
    const focusedLine = document.activeElement && document.activeElement.dataset
      ? document.activeElement.dataset.lineInput
      : null;
    const focusedInDrawer = drawer() && drawer().contains(document.activeElement);

    if (sections[DRAWER_SECTION] && drawer()) {
      const doc = parse(sections[DRAWER_SECTION]);
      const fresh = $('[data-cart-drawer-body]', doc);
      const current = $('[data-cart-drawer-body]', drawer());
      if (fresh && current) {
        current.replaceWith(fresh);
        updateCount(fresh.dataset.cartCountValue, fresh.dataset.cartCountLabel);
      }
    }

    const page = $('[data-cart-page]');
    if (page && sections[page.dataset.sectionId]) {
      const doc = parse(sections[page.dataset.sectionId]);
      const fresh = $('[data-cart-page]', doc);
      if (fresh) page.replaceWith(fresh);
    }

    enhanceQuantities();

    // Keep keyboard users where they were.
    if (focusedLine) {
      const scope = focusedInDrawer ? drawer() : $('[data-cart-page]');
      const input = scope && $(`[data-line-input="${focusedLine}"]`, scope);
      if (input) {
        input.focus();
        return;
      }
    }
    if (focusedInDrawer || (drawer() && drawer().open && !drawer().contains(document.activeElement))) {
      const title = $('#CartDrawerTitle');
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus();
      }
    }
  }

  function updateCount(count, label) {
    const value = Number(count) || 0;
    $$('[data-cart-count]').forEach((el) => {
      el.textContent = String(value);
      el.hidden = value === 0;
    });
    const link = $('#HeaderCart');
    if (link && label) link.setAttribute('aria-label', label);
  }

  async function changeLine(line, quantity, scope) {
    if (scope) scope.classList.add('is-busy');
    try {
      const data = await cartRequest(routes.cartChange, { line: Number(line), quantity: Number(quantity) });
      renderSections(data.sections);
      announce(quantity === 0 ? strings.removed : strings.updated);
    } catch (error) {
      announce(error.message || strings.error);
      if (scope) scope.classList.remove('is-busy');
    }
  }

  function enhanceQuantities() {
    $$('[data-qty] [data-qty-step]').forEach((btn) => {
      btn.hidden = false;
    });
    $$('[data-cart-form] [data-update-button]').forEach((btn) => {
      btn.hidden = true;
    });
  }

  document.addEventListener('click', (event) => {
    const step = event.target.closest('[data-qty-step]');
    if (step) {
      const input = $('input', step.closest('[data-qty]'));
      const by = Number(step.dataset.qtyStep) * (Number(input.step) || 1);
      const next = Math.max(0, (Number(input.value) || 0) + by);
      input.value = String(next);
      if (input.dataset.lineInput) {
        changeLine(input.dataset.lineInput, next, step.closest('.cart-line'));
      }
      return;
    }

    const remove = event.target.closest('[data-line-remove]');
    if (remove) {
      event.preventDefault();
      changeLine(remove.dataset.lineRemove, 0, remove.closest('.cart-line'));
      return;
    }

    const cartLink = event.target.closest('[data-cart-open]');
    if (cartLink && useDrawer()) {
      event.preventDefault();
      openDialog(drawer(), cartLink);
    }
  });

  let qtyTimer;
  document.addEventListener('change', (event) => {
    const input = event.target.closest('[data-line-input]');
    if (!input) return;
    window.clearTimeout(qtyTimer);
    qtyTimer = window.setTimeout(() => {
      changeLine(input.dataset.lineInput, Math.max(0, Number(input.value) || 0), input.closest('.cart-line'));
    }, 250);
  });

  // Enter in a quantity field updates that line instead of submitting to checkout.
  document.addEventListener('keydown', (event) => {
    const input = event.target.closest && event.target.closest('[data-line-input]');
    if (!input || event.key !== 'Enter') return;
    event.preventDefault();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* ---------- Product form ---------- */

  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('[data-product-form]');
    if (!form) return;
    if (config.cartType !== 'drawer' || !drawer()) return; // cart page mode: normal POST
    event.preventDefault();

    const button = $('[data-add-button]', form);
    const errorEl = $('[data-form-error]', form);
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    if (button) button.setAttribute('aria-disabled', 'true');

    const formData = new FormData(form);
    const item = { id: Number(formData.get('id')), quantity: Number(formData.get('quantity')) || 1 };
    const properties = {};
    for (const [key, value] of formData.entries()) {
      const match = key.match(/^properties\[(.+)\]$/);
      if (match && value !== '') properties[match[1]] = value;
    }
    if (Object.keys(properties).length) item.properties = properties;

    try {
      const data = await cartRequest(routes.cartAdd, { items: [item] });
      renderSections(data.sections);
      openDialog(drawer(), button);
      announce(strings.added);
    } catch (error) {
      if (errorEl) {
        errorEl.textContent = error.message || strings.error;
        errorEl.hidden = false;
      }
      announce(error.message || strings.error);
    } finally {
      if (button) button.removeAttribute('aria-disabled');
    }
  });

  /* ---------- Variant picker ---------- */

  function initVariantPicker(root) {
    const picker = $('[data-variant-picker]', root);
    const json = $('[data-variants]', root);
    const form = $('[data-product-form]', root);
    if (!picker || !json || !form) return;
    const variants = JSON.parse(json.textContent);
    const idInput = $('[data-variant-id]', form);
    const button = $('[data-add-button]', form);
    const label = $('[data-add-label]', form);
    const priceEl = $('[data-product-price] [data-price]', root);
    const soldOut = button ? button.dataset.soldOut || null : null;

    function selected() {
      return $$('fieldset', picker).map((fs) => {
        const checked = $('input:checked', fs);
        return checked ? checked.value : null;
      });
    }

    function markAvailability(current) {
      $$('input[data-option-index]', picker).forEach((input) => {
        const index = Number(input.dataset.optionIndex);
        const options = current.slice();
        options[index] = input.value;
        const match = variants.find((v) => v.options.every((o, i) => o === options[i]));
        input.classList.toggle('is-unavailable', !match || !match.available);
      });
    }

    function update() {
      const options = selected();
      const variant = variants.find((v) => v.options.every((o, i) => o === options[i]));
      options.forEach((value, i) => {
        const span = $(`[data-option-selected="${i}"]`, picker);
        if (span) span.textContent = value;
      });
      markAvailability(options);

      if (!variant) {
        if (button) button.disabled = true;
        if (label) label.textContent = button.dataset.unavailable || 'Unavailable';
        return;
      }
      idInput.value = variant.id;
      if (button) button.disabled = !variant.available;
      if (label) {
        label.textContent = variant.available ? (button.dataset.addText || label.textContent) : (soldOut || 'Sold out');
      }
      if (priceEl) {
        priceEl.classList.toggle('price--sale', Boolean(variant.compare));
        priceEl.innerHTML = variant.compare
          ? `<span class="price__now">${variant.price}</span><s class="price__was">${variant.compare}</s>`
          : `<span class="price__now">${variant.price}</span>`;
      }
      if (variant.media) {
        $$('[data-media-id]', root).forEach((li) => {
          li.classList.toggle('is-active', Number(li.dataset.mediaId) === variant.media);
        });
        const active = $(`[data-media-id="${variant.media}"]`, root);
        const list = active && active.parentElement;
        if (active && list && list.scrollWidth > list.clientWidth) {
          list.scrollTo({ left: active.offsetLeft - list.offsetLeft, behavior: 'auto' });
        }
      }
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
    }

    if (button) {
      button.dataset.addText = label ? label.textContent.trim() : '';
    }
    picker.addEventListener('change', update);
    markAvailability(selected());
  }

  /* ---------- Collection sort ---------- */

  document.addEventListener('change', (event) => {
    const select = event.target.closest('[data-sort-select]');
    if (select) select.form.submit();
  });

  /* ---------- Init ---------- */

  function init() {
    enhanceQuantities();
    $$('[data-product]').forEach(initVariantPicker);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Theme editor: re-run when a section reloads.
  document.addEventListener('shopify:section:load', (event) => {
    enhanceQuantities();
    $$('[data-product]', event.target).forEach(initVariantPicker);
  });
})();
