/**
 * Lumina Image Gallery
 * Modern Vanilla JavaScript Implementation
 * Features:
 *  - Responsive Category Filtering with dynamic item counts & animated transitions
 *  - Fullscreen Accessible Lightbox Modal
 *  - Next/Previous image cycling (within active category filter)
 *  - Keyboard navigation (Escape, ArrowLeft, ArrowRight, Enter/Space activation)
 *  - Click outside & touch swipe support
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightboxModal');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxCategory = document.getElementById('lightboxCategory');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxSpinner = document.getElementById('lightboxSpinner');

  // --- State ---
  let activeFilter = 'all';
  let visibleItems = [...galleryItems];
  let currentImageIndex = 0;
  let lastFocusedElement = null;

  // Touch swipe tracking variables
  let touchStartX = 0;
  let touchEndX = 0;

  // --- Initialize Dynamic Category Counts ---
  function updateCategoryCounts() {
    const counts = { all: galleryItems.length };
    galleryItems.forEach(item => {
      const cat = item.dataset.category;
      counts[cat] = (counts[cat] || 0) + 1;
    });

    Object.keys(counts).forEach(cat => {
      const countEl = document.getElementById(`count-${cat}`);
      if (countEl) {
        countEl.textContent = counts[cat];
      }
    });
  }

  // --- Filtering Logic ---
  function applyFilter(category) {
    activeFilter = category;

    // Update filter button states
    filterButtons.forEach(btn => {
      const isSelected = btn.dataset.filter === category;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', isSelected.toString());
    });

    // Filter gallery items with smooth entrance animation
    visibleItems = [];
    galleryItems.forEach((item, index) => {
      const matches = category === 'all' || item.dataset.category === category;

      if (matches) {
        visibleItems.push(item);
        item.classList.remove('hide');
        item.classList.remove('fade-in');
        // Trigger reflow to restart CSS animation cleanly
        void item.offsetWidth;
        item.classList.add('fade-in');
        item.style.animationDelay = `${index * 0.04}s`;
      } else {
        item.classList.add('hide');
        item.classList.remove('fade-in');
      }
    });
  }

  // Filter button click events
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;
      applyFilter(category);
    });
  });

  // --- Lightbox Functions ---
  function openLightbox(item) {
    lastFocusedElement = document.activeElement;

    // Find index of clicked item within visible/filtered items
    const index = visibleItems.indexOf(item);
    currentImageIndex = index !== -1 ? index : 0;

    loadLightboxImage(currentImageIndex);

    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling

    // Focus close button for accessibility
    setTimeout(() => {
      lightboxCloseBtn.focus();
    }, 100);
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Restore focus to original gallery card
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function loadLightboxImage(index) {
    if (!visibleItems.length) return;

    const currentItem = visibleItems[index];
    const imgElement = currentItem.querySelector('.img-wrapper img');
    const titleElement = currentItem.querySelector('.item-title');
    const metaElement = currentItem.querySelector('.item-meta');
    const categoryName = currentItem.dataset.category;

    // Show loading spinner
    lightboxSpinner.classList.add('loading');
    lightboxImage.classList.add('switching');

    const highResUrl = imgElement.getAttribute('src');
    const altText = imgElement.getAttribute('alt') || 'Gallery image';

    // Preload image
    const tempImg = new Image();
    tempImg.src = highResUrl;
    tempImg.onload = () => {
      lightboxImage.src = highResUrl;
      lightboxImage.alt = altText;
      lightboxSpinner.classList.remove('loading');
      lightboxImage.classList.remove('switching');
    };

    // Update metadata & counter
    lightboxTitle.textContent = titleElement ? titleElement.textContent : '';
    lightboxMeta.textContent = metaElement ? metaElement.textContent : '';
    lightboxCategory.textContent = categoryName.charAt(0).toUpperCase() + categoryName.slice(1);
    lightboxCounter.textContent = `${index + 1} / ${visibleItems.length}`;
  }

  function showNextImage() {
    if (!visibleItems.length) return;
    currentImageIndex = (currentImageIndex + 1) % visibleItems.length;
    loadLightboxImage(currentImageIndex);
  }

  function showPrevImage() {
    if (!visibleItems.length) return;
    currentImageIndex = (currentImageIndex - 1 + visibleItems.length) % visibleItems.length;
    loadLightboxImage(currentImageIndex);
  }

  // --- Attach Gallery Item Listeners ---
  galleryItems.forEach(item => {
    // Click to open
    item.addEventListener('click', () => {
      openLightbox(item);
    });

    // Keyboard accessibility: Enter or Space to open
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  // --- Lightbox Control Listeners ---
  lightboxNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showNextImage();
  });

  lightboxPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showPrevImage();
  });

  lightboxCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  // Close when clicking outside content (on backdrop)
  lightboxBackdrop.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // --- Global Keyboard Navigation ---
  document.addEventListener('keydown', (e) => {
    const isLightboxOpen = lightbox.classList.contains('active');
    if (!isLightboxOpen) return;

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        closeLightbox();
        break;
      case 'ArrowRight':
        e.preventDefault();
        showNextImage();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        showPrevImage();
        break;
      case 'Tab':
        // Trap focus inside lightbox modal
        trapFocus(e);
        break;
    }
  });

  // Accessible focus trap inside modal
  function trapFocus(e) {
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusables = Array.from(lightbox.querySelectorAll(focusableSelectors))
      .filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null);

    if (focusables.length === 0) return;

    const firstEl = focusables[0];
    const lastEl = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      }
    } else {
      if (document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  }

  // --- Touch Swipe Navigation on Mobile ---
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50; // Minimum distance for swipe in px
    const diff = touchEndX - touchStartX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff < 0) {
        // Swiped Left -> Next image
        showNextImage();
      } else {
        // Swiped Right -> Previous image
        showPrevImage();
      }
    }
  }

  // Initial setup
  updateCategoryCounts();
  applyFilter('all');
});
