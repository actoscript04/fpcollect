(function() {
  const STORAGE_KEY = 'shopify_wishlist';

  const Wishlist = {
    get() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
      } catch (e) {
        console.error('Error reading wishlist from localStorage:', e);
        return [];
      }
    },

    save(wishlist) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
        // Dispatch event
        document.dispatchEvent(new CustomEvent('wishlist:updated', { detail: wishlist }));
      } catch (e) {
        console.error('Error writing wishlist to localStorage:', e);
      }
    },

    add(handle) {
      if (!handle) return;
      const wishlist = this.get();
      if (!wishlist.includes(handle)) {
        wishlist.push(handle);
        this.save(wishlist);
      }
    },

    remove(handle) {
      if (!handle) return;
      const wishlist = this.get();
      const index = wishlist.indexOf(handle);
      if (index > -1) {
        wishlist.splice(index, 1);
        this.save(wishlist);
      }
    },

    toggle(handle) {
      if (!handle) return;
      const wishlist = this.get();
      if (wishlist.includes(handle)) {
        this.remove(handle);
      } else {
        this.add(handle);
      }
    },

    has(handle) {
      if (!handle) return false;
      return this.get().includes(handle);
    },

    updateBadgeCount() {
      const count = this.get().length;
      const bubbles = document.querySelectorAll('.wishlist-count-bubble');
      
      bubbles.forEach(bubble => {
        if (count > 0) {
          bubble.textContent = count;
          bubble.style.display = 'flex';
        } else {
          bubble.textContent = '';
          bubble.style.display = 'none';
        }
      });
    },

    updateProductButtons() {
      const toggles = document.querySelectorAll('[data-wishlist-toggle]');
      toggles.forEach(btn => {
        const handle = btn.getAttribute('data-product-handle');
        if (!handle) return;

        const isInWishlist = this.has(handle);
        if (isInWishlist) {
          btn.classList.add('is-active');
          const textSpan = btn.querySelector('.wishlist-btn-text');
          if (textSpan) {
            textSpan.textContent = ''; // write here "Wishlisted for selected"
          }
        } else {
          btn.classList.remove('is-active');
          const textSpan = btn.querySelector('.wishlist-btn-text');
          if (textSpan) {
            textSpan.textContent = 'ADD TO WISHLIST';
          }
        }
      });
    }
  };

  // Expose globally
  window.Wishlist = Wishlist;

  // Initialize on DOM load
  document.addEventListener('DOMContentLoaded', () => {
    Wishlist.updateBadgeCount();
    Wishlist.updateProductButtons();

    // Event delegation for wishlist toggle clicks
    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wishlist-toggle]');
      if (!btn) return;

      e.preventDefault();
      e.stopPropagation();

      const handle = btn.getAttribute('data-product-handle');
      if (handle) {
        Wishlist.toggle(handle);
      }
    });
  });

  // Listen for updates to sync UI elements
  document.addEventListener('wishlist:updated', () => {
    Wishlist.updateBadgeCount();
    Wishlist.updateProductButtons();
  });
})();
