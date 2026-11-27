/**
 * Happy Birthday Website for Ovia
 * Main JavaScript module handling:
 * - Floating hearts animation
 * - Gallery lightbox
 * - Video loading optimization
 * - Scroll animations
 */

// Configuration
const CONFIG = {
  heartCount: 18,
  heartChars: ['♥', '♡', '❤', '💕', '💖', '💗', '💓', '💞'],
  galleryImages: [
    { src: '1.png', caption: 'Moment One' },
    { src: '2.png', caption: 'Moment Two' }
  ]
};

// State
let currentLightboxIndex = 0;
let heartsCreated = false;

// DOM Elements
const video = document.querySelector('.bg-video');
const heartsContainer = document.querySelector('.hearts-container');
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.querySelector('.lightbox');
const lightboxImage = document.querySelector('.lightbox-image');
const lightboxCaption = document.querySelector('.lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');

/**
 * Initialize the application
 */
function init() {
  setupVideoLoading();
  createFloatingHearts();
  setupGalleryLightbox();
  setupKeyboardNavigation();
  observeScrollAnimations();
}

/**
 * Handle video loading for smooth playback
 */
function setupVideoLoading() {
  if (!video) return;

  // Show video once it can play through
  video.addEventListener('canplaythrough', () => {
    video.classList.add('loaded');
  }, { once: true });

  // Fallback: show after 3 seconds even if not fully loaded
  setTimeout(() => {
    video.classList.add('loaded');
  }, 3000);

  // Handle video errors gracefully
  video.addEventListener('error', () => {
    console.warn('Video failed to load, showing poster instead');
    video.classList.add('loaded');
  });
}

/**
 * Create floating hearts animation
 */
function createFloatingHearts() {
  if (heartsCreated || !heartsContainer) return;
  heartsCreated = true;

  // Respect reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const count = CONFIG.heartCount;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart';
    heart.textContent = CONFIG.heartChars[Math.floor(Math.random() * CONFIG.heartChars.length)];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.animationDelay = `${Math.random() * -10}s`;
    heart.style.animationDuration = `${8 + Math.random() * 5}s`;
    heart.style.fontSize = `${0.8 + Math.random() * 0.8}rem`;
    heartsContainer.appendChild(heart);
  }
}

/**
 * Setup gallery lightbox functionality
 */
function setupGalleryLightbox() {
  if (!lightbox || !lightboxImage || !lightboxCaption) return;

  galleryItems.forEach((item, index) => {
    // Click to open
    item.addEventListener('click', () => openLightbox(index));

    // Keyboard support
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  // Close button
  lightboxClose.addEventListener('click', closeLightbox);

  // Navigation
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));

  // Click outside image to close
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Swipe support for mobile
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      navigateLightbox(diff > 0 ? 1 : -1);
    }
  }, { passive: true });
}

/**
 * Open lightbox at given index
 */
function openLightbox(index) {
  currentLightboxIndex = index;
  updateLightboxContent();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';

  // Focus management for accessibility
  lightboxClose.focus();

  // Trigger reflow for animation
  requestAnimationFrame(() => {
    lightbox.hidden = false;
  });
}

/**
 * Close lightbox
 */
function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
}

/**
 * Navigate lightbox (prev/next)
 */
function navigateLightbox(direction) {
  currentLightboxIndex = (currentLightboxIndex + direction + CONFIG.galleryImages.length) % CONFIG.galleryImages.length;
  updateLightboxContent();
}

/**
 * Update lightbox content
 */
function updateLightboxContent() {
  const image = CONFIG.galleryImages[currentLightboxIndex];
  lightboxImage.src = image.src;
  lightboxImage.alt = image.caption;
  lightboxCaption.textContent = image.caption;
}

/**
 * Setup keyboard navigation for lightbox
 */
function setupKeyboardNavigation() {
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;

    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        navigateLightbox(-1);
        break;
      case 'ArrowRight':
        navigateLightbox(1);
        break;
      case 'Tab':
        // Trap focus in lightbox
        trapFocus(e);
        break;
    }
  });
}

/**
 * Trap focus within lightbox
 */
function trapFocus(e) {
  const focusableElements = lightbox.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (e.shiftKey && document.activeElement === firstElement) {
    e.preventDefault();
    lastElement.focus();
  } else if (!e.shiftKey && document.activeElement === lastElement) {
    e.preventDefault();
    firstElement.focus();
  }
}

/**
 * Observe scroll animations for gallery items
 */
function observeScrollAnimations() {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  galleryItems.forEach(item => {
    item.style.animationPlayState = 'paused';
    observer.observe(item);
  });
}

/**
 * Preload gallery images for smoother lightbox
 */
function preloadGalleryImages() {
  CONFIG.galleryImages.forEach(({ src }) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    document.head.appendChild(link);
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    init();
    preloadGalleryImages();
  });
} else {
  init();
  preloadGalleryImages();
}

// Handle visibility change to pause/resume animations
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    document.querySelectorAll('.heart').forEach(heart => {
      heart.style.animationPlayState = 'paused';
    });
  } else {
    document.querySelectorAll('.heart').forEach(heart => {
      heart.style.animationPlayState = 'running';
    });
  }
});

// Export for potential testing
export { init, CONFIG };