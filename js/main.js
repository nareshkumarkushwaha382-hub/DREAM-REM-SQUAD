/* ==========================================================================
   DREAM REM SQUAD (DRS) - Main Vanilla JavaScript
   Handles Supabase Pledge Counter, Mobile Navigation, Spoiler Reveals,
   Gallery Filters/Search, Lightbox Modals, and Back-to-Top Behavior.
   ========================================================================== */

const SUPABASE_URL = 'https://ohahrjzmrtubhfbbcybj.supabase.co.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ldxtTcc_MrVM0FOTXCkQ9w_Vrvy1YF7';
const DRS_PLEDGED_KEY = 'drs_joined_supabase';

const drsSupabase = (
  window.supabase &&
  typeof window.supabase.createClient === 'function' &&
  SUPABASE_URL.startsWith('https://') &&
  !SUPABASE_URL.includes('YOUR_PROJECT_REF')
)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function renderMemberCounter(count) {
  const counterEl = document.getElementById('member-counter');
  if (counterEl) {
    const numeric = Number(count);
    counterEl.textContent = Number.isFinite(numeric) && numeric >= 0
      ? numeric.toLocaleString()
      : '0';
  }
}

function setJoinStatus(id, message) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = message;
  }
}

function markBrowserPledged() {
  try {
    localStorage.setItem(DRS_PLEDGED_KEY, 'true');
  } catch (_) {
    // Ignore storage errors in restricted browser modes
  }
}

function syncJoinButtons() {
  let pledged = false;
  try {
    pledged = localStorage.getItem(DRS_PLEDGED_KEY) === 'true';
  } catch (_) {
    pledged = false;
  }

  const heroBtn = document.getElementById('hero-join-btn');
  const pageBtn = document.getElementById('join-page-btn');

  if (heroBtn) {
    heroBtn.textContent = pledged ? 'PLEDGED TO DRS' : 'JOIN DRS';
  }
  if (pageBtn) {
    pageBtn.textContent = pledged ? 'Pledged to DRS' : 'Pledge to DRS';
  }
}

async function fetchLiveMemberCount() {
  if (!drsSupabase) {
    renderMemberCounter(0);
    return;
  }

  const { data, error } = await drsSupabase
    .from('drs_stats')
    .select('member_count')
    .eq('id', 'global')
    .single();

  if (error || !data) {
    renderMemberCounter(0);
    return;
  }

  renderMemberCounter(data.member_count);
}

async function handleSupabaseJoin(statusElId) {
  if (!drsSupabase) {
    setJoinStatus(
      statusElId,
      'Set SUPABASE_URL and SUPABASE_ANON_KEY in js/main.js to connect live Supabase counts.'
    );
    return;
  }

  const { data, error } = await drsSupabase.rpc('increment_drs_members');
  if (error) {
    setJoinStatus(statusElId, 'Could not update DRS count. Verify Supabase table and RPC setup.');
    return;
  }

  markBrowserPledged();
  syncJoinButtons();
  renderMemberCounter(data);
  setJoinStatus(statusElId, 'DRS pledge recorded in Supabase. Full user accounts remain Coming Soon.');
}

function subscribeToMemberUpdates() {
  if (!drsSupabase) return;

  drsSupabase
    .channel('drs-member-count')
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'drs_stats', filter: 'id=eq.global' },
      (payload) => {
        if (payload.new && typeof payload.new.member_count !== 'undefined') {
          renderMemberCounter(payload.new.member_count);
        }
      }
    )
    .subscribe();
}

document.addEventListener('DOMContentLoaded', () => {
  syncJoinButtons();
  fetchLiveMemberCount();
  subscribeToMemberUpdates();

  const heroJoinBtn = document.getElementById('hero-join-btn');
  if (heroJoinBtn) {
    heroJoinBtn.addEventListener('click', () => handleSupabaseJoin('join-status-msg'));
  }

  const pageJoinBtn = document.getElementById('join-page-btn');
  if (pageJoinBtn) {
    pageJoinBtn.addEventListener('click', () => handleSupabaseJoin('join-page-status'));
  }

  /* 1. Mobile Navigation Toggle */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navLinks = document.getElementById('nav-links');

  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburgerBtn.setAttribute('aria-expanded', navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }

  /* 2. Back-to-Top Button Logic */
  const backToTopBtn = document.getElementById('back-to-top');

  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  /* 3. Fan Art Gallery Filtering & Search */
  const filterButtons = document.querySelectorAll('#filter-buttons button');
  const artCards = document.querySelectorAll('.art-card');
  const artSearchInput = document.getElementById('art-search');

  function filterGallery() {
    const activeFilterBtn = document.querySelector('#filter-buttons button.active');
    const currentCategory = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
    const searchQuery = artSearchInput ? artSearchInput.value.toLowerCase().trim() : '';

    artCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const title = card.getAttribute('data-title').toLowerCase();
      const artist = card.getAttribute('data-artist').toLowerCase();

      const matchesCategory = (currentCategory === 'all' || category === currentCategory);
      const matchesSearch = (title.includes(searchQuery) || artist.includes(searchQuery));

      if (matchesCategory && matchesSearch) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (filterButtons.length > 0) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterGallery();
      });
    });
  }

  if (artSearchInput) {
    artSearchInput.addEventListener('input', filterGallery);
  }

  /* 4. Lightbox Modal Behavior for Fan Art */
  const artModal = document.getElementById('art-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalArtist = document.getElementById('modal-artist');
  const modalSource = document.getElementById('modal-source');

  if (artModal && artCards.length > 0) {
    artCards.forEach(card => {
      card.addEventListener('click', () => {
        const title = card.getAttribute('data-title');
        const artist = card.getAttribute('data-artist');
        const source = card.getAttribute('data-source');

        if (modalTitle) modalTitle.textContent = title;
        if (modalArtist) modalArtist.textContent = `Artist: ${artist}`;
        if (modalSource) modalSource.textContent = `Source / Credit: ${source}`;

        artModal.classList.add('active');
      });
    });

    const closeModalFunc = () => {
      artModal.classList.remove('active');
    };

    if (modalClose) {
      modalClose.addEventListener('click', closeModalFunc);
    }

    artModal.addEventListener('click', (e) => {
      if (e.target === artModal) {
        closeModalFunc();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && artModal.classList.contains('active')) {
        closeModalFunc();
      }
    });
  }
});

/* 5. Spoiler Reveal Helper Function */
function revealSpoiler(boxId) {
  const spoilerBox = document.getElementById(boxId);
  if (spoilerBox) {
    spoilerBox.classList.add('revealed');
  }
}
  
