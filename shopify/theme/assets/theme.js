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

  // A tap outside an open phone menu only closes the menu: the page behind it is dimmed,
  // so the tap must not follow a link or press a button there.
  document.addEventListener(
    'click',
    (event) => {
      const inside = event.target.closest('details[data-dropdown], details[data-menu-drawer]');
      const drawer = document.querySelector('details[data-menu-drawer][open]');
      if (drawer && !inside) {
        event.preventDefault();
        event.stopPropagation();
      }
      closeDetails(inside);
    },
    true
  );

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

  const isBotCheck = (response) => response.status === 429
    || (response.headers.get('content-type') || '').includes('text/html');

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
    // Shopify can answer with an HTML bot check (HTTP 429) instead of cart data. Flag it so the
    // caller can fall back to a normal form post, which lets Shopify show its own check page.
    // (Normal answers from the .js endpoints are served as JavaScript or JSON, never HTML.)
    if (isBotCheck(response)) {
      const error = new Error(strings.error);
      error.fallback = true;
      throw error;
    }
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
    const lineEl = scope && scope.closest ? scope.closest('.cart-line') || scope : null;
    if (lineEl && lineEl.hasAttribute('data-sample')) {
      const holder = lineEl.closest('[data-sample-count]');
      const input = $('[data-line-input]', lineEl);
      const before = Number(input && input.defaultValue) || 0;
      const total = Number(holder && holder.dataset.sampleCount) || 0;
      if (quantity > before && total - before + quantity > SAMPLE_LIMIT) {
        if (input) input.value = String(before);
        announce(strings.sampleLimitCart);
        const errorHost = lineEl.closest('form');
        let note = errorHost && $('[data-sample-error]', errorHost);
        if (errorHost && !note) {
          note = document.createElement('p');
          note.className = 'form-error';
          note.setAttribute('data-sample-error', '');
          note.setAttribute('role', 'alert');
          errorHost.prepend(note);
        }
        if (note) note.textContent = strings.sampleLimitCart;
        return;
      }
    }
    if (scope) scope.classList.add('is-busy');
    try {
      const data = await cartRequest(routes.cartChange, { line: Number(line), quantity: Number(quantity) });
      renderSections(data.sections);
      announce(quantity === 0 ? strings.removed : strings.updated);
    } catch (error) {
      if (error.fallback) {
        window.location.href = routes.cart;
        return;
      }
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

  /* ---------- Free sample limit (browser-side demo rule) ---------- */

  // A real store would enforce this on the server with a Cart and Checkout Validation Function.
  // Here the theme checks the live cart before adding a sample and before raising a sample line.
  const SAMPLE_LIMIT = Number(config.sampleLimit) || 5;
  const isSampleItem = (item) => (item.options_with_values || []).some((o) => o.value === 'Free sample')
    || Boolean(item.properties && item.properties._sample);

  async function samplesInCart() {
    const response = await fetch(`${routes.cart}.js`, { headers: { Accept: 'application/json' } });
    if (isBotCheck(response)) {
      const error = new Error(strings.error);
      error.fallback = true;
      throw error;
    }
    const cart = await response.json();
    return cart.items.filter(isSampleItem).reduce((sum, item) => sum + item.quantity, 0);
  }

  /* ---------- Product forms (buy and free sample) ---------- */

  function showFormError(form, message) {
    const errorEl = $('[data-form-error]', form);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    announce(message);
  }

  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('[data-product-form]');
    if (!form) return;
    event.preventDefault();

    const isSample = form.hasAttribute('data-sample-form');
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
      if (isSample && (await samplesInCart()) + item.quantity > SAMPLE_LIMIT) {
        showFormError(form, strings.sampleLimit);
        return;
      }
      const data = await cartRequest(routes.cartAdd, { items: [item] });
      if (!useDrawer()) {
        window.location.href = routes.cart;
        return;
      }
      renderSections(data.sections);
      addedFeedback(button);
      openDialog(drawer(), button);
      announce(isSample ? strings.sampleAdded : strings.added);
    } catch (error) {
      if (error.fallback) {
        form.submit();
        return;
      }
      showFormError(form, error.message || strings.error);
    } finally {
      if (button) button.removeAttribute('aria-disabled');
    }
  });

  /* ---------- Motion: add-to-cart feedback, count-up stats, marquee pause ---------- */

  function addedFeedback(button) {
    $$('[data-cart-count]').forEach((el) => {
      el.classList.remove('is-bumped');
      if (!reducedMotion()) {
        void el.offsetWidth;
        el.classList.add('is-bumped');
      }
    });
    if (!button || button.classList.contains('is-added')) return;
    const label = button.querySelector('[data-add-label]') || button;
    const before = label.innerHTML;
    button.classList.add('is-added');
    label.textContent = strings.addedShort || 'Added';
    window.setTimeout(() => {
      button.classList.remove('is-added');
      label.innerHTML = before;
    }, 1800);
  }

  function initCounts() {
    const els = $$('[data-count]');
    if (!els.length || reducedMotion() || !('IntersectionObserver' in window)) return;
    const run = (el) => {
      const end = Number(el.dataset.count) || 0;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          run(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    els.forEach((el) => {
      // Tabular figures and a fixed width: counting causes no layout shift.
      el.style.display = 'inline-block';
      el.style.minWidth = `${String(el.dataset.count).length}ch`;
      io.observe(el);
    });
  }

  function initMarquees() {
    $$('[data-marquee]').forEach((root) => {
      const toggle = $('[data-marquee-toggle]', root);
      if (!toggle || toggle.dataset.ready) return;
      toggle.dataset.ready = '1';
      toggle.addEventListener('click', () => {
        const paused = root.classList.toggle('is-paused');
        toggle.setAttribute('aria-pressed', String(paused));
      });
    });
  }

  /* ---------- Variant picker, swatches and gallery ---------- */

  function setImage(img, data) {
    if (!img || !data) return;
    const widths = [480, 720, 960, 1200, 1400];
    img.srcset = data.widths.map((url, i) => `${url} ${widths[i]}w`).join(', ');
    img.src = data.widths[data.widths.length - 1];
    img.alt = data.alt || '';
  }

  function initVariantPicker(root) {
    const picker = $('[data-variant-picker]', root);
    const json = $('[data-variants]', root);
    const form = $('[data-product-form]:not([data-sample-form])', root);
    if (!picker || !json || !form) return;
    const { variants, purchaseIndex } = JSON.parse(json.textContent);
    const idInput = $('[data-variant-id]', form);
    const button = $('[data-add-button]', form);
    const label = $('[data-add-label]', form);
    const addText = label ? label.textContent.trim() : '';
    const priceEl = $('[data-product-price] [data-price]', root);
    const sampleForm = $('[data-sample-form]', root);
    const sampleId = sampleForm && $('[data-sample-id]', sampleForm);
    const calc = $('[data-calc]', root);

    const matches = (variant, options, purchase) => options.every((value, i) => {
      if (i === purchaseIndex) return variant.options[i] === purchase;
      return value === null || variant.options[i] === value;
    });

    function selected() {
      const options = variants[0].options.map(() => null);
      $$('input[data-option-index]:checked', picker).forEach((input) => {
        options[Number(input.dataset.optionIndex)] = input.value;
      });
      return options;
    }

    function markAvailability(current) {
      $$('input[data-option-index]', picker).forEach((input) => {
        const options = current.slice();
        options[Number(input.dataset.optionIndex)] = input.value;
        const match = variants.find((v) => matches(v, options, 'Box'));
        input.classList.toggle('is-unavailable', !match || !match.available);
      });
    }

    function update() {
      const options = selected();
      const variant = variants.find((v) => matches(v, options, 'Box'));
      options.forEach((value, i) => {
        const span = $(`[data-option-selected="${i}"]`, picker);
        if (span && value !== null) span.textContent = value;
      });
      markAvailability(options);

      if (!variant) {
        if (button) button.disabled = true;
        if (label) label.textContent = button.dataset.unavailable;
        return;
      }
      idInput.value = variant.id;
      if (button) button.disabled = !variant.available;
      if (label) label.textContent = variant.available ? addText : button.dataset.soldOut;
      if (priceEl) {
        priceEl.classList.toggle('price--sale', Boolean(variant.compare));
        priceEl.innerHTML = variant.compare
          ? `<span class="price__now">${variant.price}</span><s class="price__was">${variant.compare}</s>`
          : `<span class="price__now">${variant.price}</span>`;
      }

      // Swatches change both the close-up and the room view.
      setImage($('[data-main-figure] img', root), variant.image);
      const roomFigure = $('[data-room-figure]', root);
      if (roomFigure) {
        roomFigure.hidden = !variant.room;
        setImage($('[data-room-figure] img', root), variant.room);
        const caption = $('[data-room-caption]', root);
        if (caption) caption.textContent = variant.options[0];
      }

      if (sampleForm && purchaseIndex >= 0) {
        const sample = variants.find((v) => matches(v, options, 'Free sample'));
        sampleForm.hidden = !sample;
        if (sample && sampleId) sampleId.value = sample.id;
      }
      if (calc) {
        calc.dataset.priceCents = variant.priceCents;
        calc.dispatchEvent(new Event('recalc'));
      }

      root.dispatchEvent(new CustomEvent('hw:variant', { bubbles: true, detail: variant }));

      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
    }

    picker.addEventListener('change', update);
    markAvailability(selected());
  }

  /* ---------- Flooring calculator: square feet + 10% waste -> boxes and price ---------- */

  function initCalculator(root) {
    const calc = $('[data-calc]', root);
    if (!calc) return;
    const input = $('[data-calc-input]', calc);
    const output = $('[data-calc-output]', calc);
    const apply = $('[data-calc-apply]', calc);
    const quantity = $('[data-product-form]:not([data-sample-form]) [data-quantity]', root);
    const coverage = Number(calc.dataset.coverage);
    const fmtMoney = new Intl.NumberFormat(config.locale || 'en', { style: 'currency', currency: config.currency || 'USD' });
    const fmtNumber = new Intl.NumberFormat(config.locale || 'en', { maximumFractionDigits: 1 });
    let boxes = 0;

    function run() {
      const raw = input.value.trim();
      const area = Number(raw);
      if (raw === '') {
        output.textContent = strings.calcEmpty;
        apply.hidden = true;
        return;
      }
      if (!Number.isFinite(area) || area < 1 || area > 20000) {
        output.textContent = strings.calcInvalid;
        apply.hidden = true;
        return;
      }
      const withWaste = area * 1.1;
      boxes = Math.ceil(withWaste / coverage);
      const total = (boxes * Number(calc.dataset.priceCents)) / 100;
      output.textContent = strings.calcResult
        .replace('[area]', fmtNumber.format(withWaste))
        .replace('[boxes]', String(boxes))
        .replace('[total]', fmtMoney.format(total));
      apply.textContent = strings.calcApply.replace('[boxes]', String(boxes));
      apply.hidden = !quantity;
    }

    let timer;
    input.addEventListener('input', () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 300);
    });
    input.addEventListener('change', run);
    calc.addEventListener('recalc', run);
    apply.addEventListener('click', () => {
      if (!quantity || !boxes) return;
      quantity.value = String(boxes);
      quantity.focus();
      announce(apply.textContent);
    });
  }


  /* ---------- 3D viewer (S4) ---------- */

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentSwatch = null;

  function toLinear(hex) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    return [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }).concat(1);
  }

  function recolour(viewer, detail) {
    const mv = viewer && $('model-viewer', viewer);
    if (!mv || !mv.model || !detail || !detail.swatch) return;
    const target = viewer.dataset.recolour || 'finish';
    const name = String(detail.options && detail.options[0] || '').toLowerCase();
    for (const material of mv.model.materials) {
      if (material.name !== target) continue;
      material.pbrMetallicRoughness.setBaseColorFactor(toLinear(detail.swatch));
      if (target === 'finish' && material.pbrMetallicRoughness.setRoughnessFactor) {
        const rough = name.includes('matte') ? 0.6 : name.includes('polished') ? 0.12 : name.includes('aged') ? 0.5 : 0.32;
        material.pbrMetallicRoughness.setRoughnessFactor(rough);
      }
    }
  }

  function loadModelViewer() {
    return new Promise((resolve, reject) => {
      if (window.customElements && window.customElements.get('model-viewer')) {
        resolve();
        return;
      }
      if (!window.Shopify || typeof window.Shopify.loadFeatures !== 'function') {
        reject(new Error('3D viewer unavailable'));
        return;
      }
      window.Shopify.loadFeatures([{
        name: 'model-viewer-ui',
        version: '1.0',
        onLoad: (errors) => (errors ? reject(errors) : resolve()),
      }]);
    });
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-viewer3d-open]');
    if (!button) return;
    const viewer = button.closest('[data-viewer3d]');
    const stage = $('[data-viewer3d-stage]', viewer);
    const template = $('[data-viewer3d-template]', viewer);
    const status = $('[data-viewer3d-status]', viewer);
    if (status) status.textContent = strings.viewerLoading;
    button.setAttribute('aria-disabled', 'true');
    try {
      await loadModelViewer();
      const mv = template.content.firstElementChild.cloneNode(true);
      mv.setAttribute('loading', 'eager');
      mv.setAttribute('reveal', 'auto');
      mv.setAttribute('tabindex', '0');
      if (!reducedMotion()) {
        mv.setAttribute('auto-rotate', '');
        mv.setAttribute('auto-rotate-delay', '1500');
        mv.setAttribute('rotation-per-second', '18deg');
      }
      mv.addEventListener('load', () => {
        recolour(viewer, currentSwatch);
        if (status) status.textContent = strings.viewerReady;
      }, { once: true });
      stage.querySelectorAll('.viewer3d__poster, [data-viewer3d-open]').forEach((el) => el.remove());
      stage.append(mv);
      stage.classList.add('is-live');
      mv.focus();
    } catch {
      if (status) status.textContent = strings.error;
      button.removeAttribute('aria-disabled');
    }
  });

  document.addEventListener('hw:variant', (event) => {
    currentSwatch = event.detail;
    $$('[data-viewer3d]').forEach((viewer) => recolour(viewer, currentSwatch));
  });

  // Start from the variant shown on load.
  function initialSwatch() {
    const json = $('[data-variants]');
    const idInput = $('[data-variant-id]');
    if (!json || !idInput) return;
    const { variants } = JSON.parse(json.textContent);
    currentSwatch = variants.find((v) => String(v.id) === String(idInput.value)) || null;
  }

  /* ---------- Room kit builder (S4) ---------- */

  function initBundle(root) {
    const form = $('[data-bundle-form]', root);
    if (!form) return;
    const money = new Intl.NumberFormat(config.locale || 'en', { style: 'currency', currency: config.currency || 'USD' });
    const linesEl = $('[data-bundle-lines]', root);
    const totalEl = $('[data-bundle-total]', root);
    const errorEl = $('[data-bundle-error]', root);
    const addButton = $('[data-bundle-add]', root);
    const steps = $$('[data-step]', root).map((fieldset) => ({
      fieldset,
      qty: Number(fieldset.dataset.qty) || 1,
      label: fieldset.dataset.label,
      products: JSON.parse($('[data-step-products]', fieldset).textContent),
      select: $('[data-variant-select]', fieldset),
      selectLabel: $('[data-variant-label]', fieldset),
    }));

    const activeKit = () => $('input[name="kit"]:checked', form);

    function fillSelect(step) {
      const handle = $('input[type="radio"]:checked', step.fieldset)?.value;
      const product = step.products.find((p) => p.handle === handle);
      if (!product) return;
      const previous = step.select.value;
      step.select.innerHTML = '';
      for (const v of product.variants) {
        const option = new Option(`${v.name} – ${money.format(v.price / 100)}`, v.id);
        option.disabled = !v.available;
        step.select.append(option);
      }
      if ([...step.select.options].some((o) => o.value === previous)) step.select.value = previous;
      step.selectLabel.textContent = product.option || step.selectLabel.textContent;
    }

    function chosen() {
      const kit = activeKit();
      return steps
        .filter((step) => step.fieldset.closest('[data-kit-panel]').dataset.kitPanel === kit.value)
        .map((step) => {
          const handle = $('input[type="radio"]:checked', step.fieldset)?.value;
          const product = step.products.find((p) => p.handle === handle);
          const variant = product && product.variants.find((v) => String(v.id) === step.select.value);
          return product && variant ? { step, product, variant } : null;
        })
        .filter(Boolean);
    }

    function render() {
      const kit = activeKit();
      $$('[data-kit-panel]', root).forEach((panel) => {
        panel.hidden = panel.dataset.kitPanel !== kit.value;
      });
      const items = chosen();
      linesEl.innerHTML = '';
      let total = 0;
      for (const { step, product, variant } of items) {
        const li = document.createElement('li');
        li.className = 'bundle__line';
        const name = document.createElement('span');
        name.textContent = `${step.qty} × ${product.title}, ${variant.name}`;
        const price = document.createElement('span');
        price.textContent = money.format((variant.price * step.qty) / 100);
        li.append(name, price);
        linesEl.append(li);
        total += variant.price * step.qty;
      }
      totalEl.textContent = money.format(total / 100);
      addButton.disabled = items.length === 0 || items.some(({ variant }) => !variant.available);
    }

    form.addEventListener('change', (event) => {
      const step = steps.find((s) => s.fieldset.contains(event.target));
      if (step && event.target.type === 'radio') fillSelect(step);
      if (errorEl) errorEl.hidden = true;
      render();
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const kitTitle = activeKit().dataset.kitTitle;
      const bundleId = `kit-${Date.now().toString(36)}`;
      const items = chosen().map(({ step, variant }) => ({
        id: variant.id,
        quantity: step.qty,
        properties: { 'Room kit': kitTitle, _bundle_id: bundleId },
      }));
      addButton.setAttribute('aria-disabled', 'true');
      try {
        const data = await cartRequest(routes.cartAdd, { items });
        if (!useDrawer()) {
          window.location.href = routes.cart;
          return;
        }
        renderSections(data.sections);
        openDialog(drawer(), addButton);
        announce(strings.bundleAdded.replace('[kit]', kitTitle));
      } catch (error) {
        if (error.fallback) {
          window.location.href = routes.cart;
          return;
        }
        errorEl.textContent = error.message || strings.error;
        errorEl.hidden = false;
        announce(errorEl.textContent);
      } finally {
        addButton.removeAttribute('aria-disabled');
      }
    });

    steps.forEach(fillSelect);
    render();
  }

  /* ---------- Collection filters and sort (S5) ---------- */

  // The filter form is a plain GET form, so it works without JavaScript. With JavaScript each
  // change redraws the section through the Section Rendering API and the URL follows with
  // history.pushState, so the back button and shared links keep the same filters.
  const facetsRoot = () => $('[data-facets]');
  const narrow = () => window.matchMedia('(max-width: 799px)').matches;
  let facetTimer = null;
  let facetRequest = null;

  function facetQuery(form) {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (String(value).trim() !== '') params.append(key, value);
    }
    return params.toString();
  }

  function openGroups(root) {
    return $$('details.facet', root).map((d) => d.open);
  }

  async function renderFacets(query, { push = true, focus = null } = {}) {
    const root = facetsRoot();
    if (!root) return;
    const pageUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    const sectionUrl = `${window.location.pathname}?${query ? `${query}&` : ''}section_id=${root.dataset.sectionId}`;
    if (facetRequest) facetRequest.abort();
    facetRequest = new AbortController();
    const groups = openGroups(root);
    const panelOpen = $('[data-facets-panel]', root)?.open;
    root.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(sectionUrl, { signal: facetRequest.signal, headers: { Accept: 'text/html' } });
      if (!response.ok) throw new Error(String(response.status));
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const next = $('[data-facets]', doc);
      if (!next) throw new Error('No filter section in the response');
      root.innerHTML = next.innerHTML;
      // Keep what the visitor had open.
      $$('details.facet', root).forEach((d, i) => {
        if (groups[i] !== undefined) d.open = groups[i];
      });
      const panel = $('[data-facets-panel]', root);
      if (panel && panelOpen !== undefined) panel.open = narrow() ? panelOpen : true;
      if (push) window.history.pushState({ facets: true }, '', pageUrl);
      const count = $('[data-facets-count]', root);
      if (count) announce(count.textContent.trim());
      const target = (focus && document.getElementById(focus)) || null;
      if (target) target.focus();
      else if (focus === 'count' && count) count.focus();
    } catch (error) {
      if (error.name === 'AbortError') return;
      // Bot check or network trouble: load the filtered page normally.
      window.location.href = pageUrl;
    } finally {
      root.removeAttribute('aria-busy');
    }
  }

  document.addEventListener('change', (event) => {
    const form = event.target.closest('[data-facets-form]');
    if (!form) return;
    window.clearTimeout(facetTimer);
    const delay = event.target.matches('[data-price-input]') ? 400 : 0;
    const focus = event.target.id;
    facetTimer = window.setTimeout(() => renderFacets(facetQuery(form), { focus }), delay);
  });

  document.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-facets-form]');
    if (!form) return;
    event.preventDefault();
    renderFacets(facetQuery(form), { focus: 'count' });
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-facets-link]');
    if (!link || !facetsRoot() || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const url = new URL(link.href, window.location.href);
    renderFacets(url.searchParams.toString(), { focus: 'count' });
  });

  window.addEventListener('popstate', () => {
    if (facetsRoot()) renderFacets(window.location.search.slice(1), { push: false });
  });

  function initFacets() {
    const panel = $('[data-facets-panel]');
    if (!panel) return;
    // On small screens the filters start folded away; the chips and the badge show what is on.
    if (narrow()) panel.open = false;
  }

  /* ---------- Init ---------- */

  function init() {
    initCounts();
    initMarquees();
    enhanceQuantities();
    initialSwatch();
    initFacets();
    $$('[data-bundle]').forEach(initBundle);
    $$('[data-product]').forEach((root) => {
      initVariantPicker(root);
      initCalculator(root);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Theme editor: re-run when a section reloads.
  document.addEventListener('shopify:section:load', (event) => {
    enhanceQuantities();
    $$('[data-bundle]', event.target).forEach(initBundle);
    $$('[data-product]', event.target).forEach((root) => {
      initVariantPicker(root);
      initCalculator(root);
    });
  });
})();
