/* ==========================================================================
   DREAM REM SQUAD (DRS) - Main Vanilla JavaScript (Static / Render Ready)
   Handles Mobile Navigation, Spoiler Reveals, Gallery Filters/Search,
   Lightbox Modals, and Back-to-Top Behavior. No external backend required.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navLinks = document.getElementById('nav-links');

  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      backToTopBtn.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const filterButtons = document.querySelectorAll('#filter-buttons button');
  const artCards = document.querySelectorAll('.art-card');
  const artSearchInput = document.getElementById('art-search');

  function filterGallery() {
    const activeBtn = document.querySelector('#filter-buttons button.active');
    const categoryFilter = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
    const query = artSearchInput ? artSearchInput.value.toLowerCase().trim() : '';

    artCards.forEach(card => {
      const category = card.getAttribute('data-category') || '';
      const title = (card.getAttribute('data-title') || '').toLowerCase();
      const artist = (card.getAttribute('data-artist') || '').toLowerCase();
      const matchesCat = categoryFilter === 'all' || category === categoryFilter;
      const matchesText = title.includes(query) || artist.includes(query);
      card.style.display = matchesCat && matchesText ? 'block' : 'none';
    });
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterGallery();
    });
  });

  if (artSearchInput) {
    artSearchInput.addEventListener('input', filterGallery);
  }

  const artModal = document.getElementById('art-modal');
  const modalClose = document.getElementById('modal-close');
  if (artModal && artCards.length > 0) {
    artCards.forEach(card => {
      card.addEventListener('click', () => {
        const titleEl = document.getElementById('modal-title');
        const artistEl = document.getElementById('modal-artist');
        const sourceEl = document.getElementById('modal-source');
        if (titleEl) titleEl.textContent = card.getAttribute('data-title') || 'Artwork';
        if (artistEl) artistEl.textContent = `Artist: ${card.getAttribute('data-artist') || 'Unknown Artist'}`;
        if (sourceEl) sourceEl.textContent = `Source / Credit: ${card.getAttribute('data-source') || 'Coming Soon'}`;
        artModal.classList.add('active');
      });
    });

    const closeModal = () => artModal.classList.remove('active');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    artModal.addEventListener('click', (e) => {
      if (e.target === artModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && artModal.classList.contains('active')) closeModal();
    });
  }
});

function revealSpoiler(boxId) {
  const spoilerBox = document.getElementById(boxId);
  if (spoilerBox) {
    spoilerBox.classList.add('revealed');
  }
}
