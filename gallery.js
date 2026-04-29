/* =====================================================
   GALLERY PAGE — gallery.js
   Features:
   - Category filter with smooth hide/show
   - Lightbox with keyboard navigation
   - Swipe support on mobile
===================================================== */

/* ---- Filter logic ---- */
const filters = document.querySelectorAll('.gal-filter');
const items = document.querySelectorAll('.gal-item');
const emptyMsg = document.getElementById('galEmpty');

filters.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active tab
        filters.forEach(f => f.classList.remove('active'));
        btn.classList.add('active');

        // Scroll active pill into view on mobile
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

        const cat = btn.dataset.filter;

        // Show/hide items
        let visible = 0;
        items.forEach(item => {
            const match = cat === 'all' || item.dataset.cat === cat;
            item.classList.toggle('hidden', !match);
            if (match) visible++;
        });

        // Show empty state if nothing matches
        emptyMsg.style.display = visible === 0 ? 'block' : 'none';
    });
});


/* ---- Lightbox ---- */
const lightbox = document.getElementById('lightbox');
const backdrop = document.getElementById('lbBackdrop');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

let currentIndex = 0;
let visibleItems = [];

// Build list of currently visible items
function getVisible() {
    return [...items].filter(i => !i.classList.contains('hidden'));
}

// Open lightbox at a given index
function openLightbox(index) {
    visibleItems = getVisible();
    currentIndex = index;
    showSlide(currentIndex);
    lightbox.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
}

// Update image and caption
function showSlide(index) {
    const item = visibleItems[index];
    const img = item.querySelector('img');
    const caption = item.querySelector('.gal-caption');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = caption ? caption.textContent : '';

    // Hide prev/next at boundaries
    lbPrev.style.opacity = index === 0 ? '0.3' : '1';
    lbNext.style.opacity = index === visibleItems.length - 1 ? '0.3' : '1';
}

// Close lightbox
function closeLightbox() {
    lightbox.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
}

// Attach open trigger to each zoom button
items.forEach((item, i) => {
    const zoomBtn = item.querySelector('.gal-zoom');
    // Clicking the card or zoom button opens lightbox
    [item, zoomBtn].forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            const visible = getVisible();
            const idx = visible.indexOf(item);
            if (idx !== -1) openLightbox(idx);
        });
    });
});

lbClose.addEventListener('click', closeLightbox);
backdrop.addEventListener('click', closeLightbox);

lbPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentIndex > 0) showSlide(--currentIndex);
});

lbNext.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentIndex < visibleItems.length - 1) showSlide(++currentIndex);
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && currentIndex > 0) showSlide(--currentIndex);
    if (e.key === 'ArrowRight' && currentIndex < visibleItems.length - 1) showSlide(++currentIndex);
});

// Touch/swipe support
let touchStartX = 0;

lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

lightbox.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) < 40) return; // ignore small taps
    if (diff > 0 && currentIndex < visibleItems.length - 1) showSlide(++currentIndex);
    if (diff < 0 && currentIndex > 0) showSlide(--currentIndex);
}, { passive: true });
