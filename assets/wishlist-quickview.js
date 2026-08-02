/**
 * LUXURY FASHION SHOPIFY THEME - WISHLIST & QUICK VIEW CONTROLLER
 * Uses localStorage for instant bookmarking & modal Quick View rendering
 */

class LuxuryWishlistManager {
  constructor() {
    this.storageKey = 'luxury_wishlist_items';
    this.items = this.loadItems();
    this.initEventListeners();
    this.updateUI();
  }

  loadItems() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.warn('LocalStorage error reading wishlist:', e);
      return [];
    }
  }

  saveItems() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
      this.updateUI();
    } catch (e) {
      console.warn('LocalStorage error saving wishlist:', e);
    }
  }

  has(handle) {
    return this.items.some((item) => item.handle === handle);
  }

  toggle(handle, productData = {}) {
    if (this.has(handle)) {
      this.items = this.items.filter((item) => item.handle !== handle);
    } else {
      this.items.push({
        handle: handle,
        title: productData.title || handle,
        price: productData.price || '',
        image: productData.image || '',
        url: productData.url || `/products/${handle}`
      });
    }
    this.saveItems();
    return this.has(handle);
  }

  getCount() {
    return this.items.length;
  }

  updateUI() {
    // 1. Update header wishlist count bubbles
    const countBubbles = document.querySelectorAll('[data-wishlist-count]');
    countBubbles.forEach((el) => {
      el.textContent = this.getCount();
      el.style.display = this.getCount() > 0 ? 'inline-flex' : 'none';
    });

    // 2. Update active states on wishlist heart buttons
    const toggleBtns = document.querySelectorAll('[data-wishlist-toggle]');
    toggleBtns.forEach((btn) => {
      const handle = btn.getAttribute('data-product-handle');
      if (handle) {
        if (this.has(handle)) {
          btn.classList.add('is-active');
          btn.setAttribute('aria-label', 'Remove from Wishlist');
        } else {
          btn.classList.remove('is-active');
          btn.setAttribute('aria-label', 'Add to Wishlist');
        }
      }
    });

    // 3. Render items in drawer if open
    this.renderDrawerContent();
  }

  renderDrawerContent() {
    const container = document.getElementById('WishlistDrawerItems');
    if (!container) return;

    if (this.items.length === 0) {
      container.innerHTML = `
        <div class="wishlist-empty-state" style="text-align:center; padding: 48px 24px;">
          <p class="text-luxury-subheading" style="margin-bottom: 12px;">Your Wishlist is Empty</p>
          <p class="text-luxury-body" style="margin-bottom: 24px;">Save your favorite fashion pieces to buy later.</p>
          <a href="/collections/all" class="btn-luxury-primary" onclick="window.LuxuryWishlistDrawer.close()">Explore New Arrivals</a>
        </div>
      `;
      return;
    }

    container.innerHTML = this.items.map((item) => `
      <div class="wishlist-drawer__item" style="display:flex; align-items:center; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--color-luxury-border);">
        <a href="${item.url}" style="width: 72px; height: 90px; border-radius: 8px; overflow: hidden; background: var(--color-luxury-bg-secondary); flex-shrink: 0;">
          ${item.image ? `<img src="${item.image}" alt="${item.title}" style="width:100%; height:100%; object-fit:cover;">` : ''}
        </a>
        <div style="flex-grow:1;">
          <a href="${item.url}" class="font-serif-luxury" style="font-size: 1.1rem; text-decoration: none; color: var(--color-luxury-black);">${item.title}</a>
          ${item.price ? `<p class="text-luxury-subheading" style="font-size: 0.8rem; margin-top: 4px;">${item.price}</p>` : ''}
        </div>
        <button class="btn-luxury-secondary" style="padding: 10px 16px; font-size: 0.72rem;" onclick="window.LuxuryQuickView.open('${item.handle}')">Quick View</button>
        <button onclick="window.LuxuryWishlist.toggle('${item.handle}')" style="background:none; border:none; cursor:pointer; font-size: 1.2rem; color: var(--color-luxury-gray-light);">&times;</button>
      </div>
    `).join('');
  }

  initEventListeners() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wishlist-toggle]');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        const handle = btn.getAttribute('data-product-handle');
        const title = btn.getAttribute('data-product-title') || handle;
        const price = btn.getAttribute('data-product-price') || '';
        const image = btn.getAttribute('data-product-image') || '';
        const url = btn.getAttribute('data-product-url') || `/products/${handle}`;

        this.toggle(handle, { title, price, image, url });
      }
    });
  }
}

class LuxuryWishlistDrawerController {
  open() {
    const drawer = document.getElementById('LuxuryWishlistDrawer');
    if (drawer) {
      drawer.classList.add('is-open');
      drawer.style.visibility = 'visible';
      drawer.style.opacity = '1';
      document.body.style.overflow = 'hidden';
      if (window.LuxuryWishlist) window.LuxuryWishlist.renderDrawerContent();
    }
  }

  close() {
    const drawer = document.getElementById('LuxuryWishlistDrawer');
    if (drawer) {
      drawer.classList.remove('is-open');
      drawer.style.visibility = 'hidden';
      drawer.style.opacity = '0';
      document.body.style.overflow = '';
    }
  }
}

class LuxuryQuickViewController {
  async open(handle) {
    if (!handle) return;
    const modal = document.getElementById('LuxuryQuickViewModal');
    const content = document.getElementById('LuxuryQuickViewContent');
    if (!modal || !content) return;

    modal.style.display = 'flex';
    content.innerHTML = `<div style="padding: 48px; text-align: center;"><p class="text-luxury-subheading">Loading luxury piece...</p></div>`;

    try {
      const response = await fetch(`/products/${handle}?view=quick-view`);
      if (response.ok) {
        const html = await response.text();
        content.innerHTML = html;
      } else {
        // Fallback quick view UI if custom view template isn't available
        const jsonResponse = await fetch(`/products/${handle}.js`);
        const product = await jsonResponse.json();
        content.innerHTML = this.renderFallbackQuickView(product);
      }
    } catch (e) {
      content.innerHTML = `<div style="padding: 48px; text-align:center;"><p class="text-luxury-subheading">Unable to load product</p></div>`;
    }
  }

  close() {
    const modal = document.getElementById('LuxuryQuickViewModal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  renderFallbackQuickView(product) {
    const priceFormatted = (product.price / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    const imgUrl = product.featured_image ? product.featured_image : '';
    return `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 32px; padding: 32px; max-width: 860px; background: var(--color-luxury-white); border-radius: var(--radius-lg); position: relative;">
        <button onclick="window.LuxuryQuickView.close()" style="position: absolute; top: 16px; right: 16px; background:none; border:none; font-size: 1.8rem; cursor:pointer;">&times;</button>
        <div style="aspect-ratio: 3/4; background: var(--color-luxury-bg-secondary); border-radius: var(--radius-md); overflow:hidden;">
          ${imgUrl ? `<img src="${imgUrl}" alt="${product.title}" style="width:100%; height:100%; object-fit:cover;">` : ''}
        </div>
        <div style="display:flex; flex-direction:column; justify-content:center; text-align:left;">
          <p class="text-luxury-subheading" style="margin-bottom: 8px;">${product.vendor || 'LUXURY ATELIER'}</p>
          <h3 class="heading-luxury-lg" style="margin-bottom: 16px;">${product.title}</h3>
          <p class="font-serif-luxury" style="font-size: 1.8rem; margin-bottom: 24px; color: var(--color-luxury-gold);">${priceFormatted}</p>
          <p class="text-luxury-body" style="margin-bottom: 32px;">${product.description ? product.description.replace(/<[^>]*>?/gm, '').substring(0, 160) + '...' : ''}</p>
          <a href="/products/${product.handle}" class="btn-luxury-primary" style="text-align:center;">View Full Piece Details</a>
        </div>
      </div>
    `;
  }
}

// Export controllers globally
window.LuxuryWishlist = new LuxuryWishlistManager();
window.LuxuryWishlistDrawer = new LuxuryWishlistDrawerController();
window.LuxuryQuickView = new LuxuryQuickViewController();
