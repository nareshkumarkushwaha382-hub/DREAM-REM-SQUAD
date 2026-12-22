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

// DRS Wallpaper Download System
document.addEventListener("DOMContentLoaded", () => {
  const wallpaperCards = document.querySelectorAll(".wallpaper-card");

  wallpaperCards.forEach((card) => {
    const image = card.querySelector(".wallpaper-preview img");
    const button = card.querySelector("button");

    if (!image || !button) return;

    button.removeAttribute("onclick");

    button.addEventListener("click", async () => {
      const imageURL = image.getAttribute("src");
      const originalText = button.textContent;

      button.disabled = true;
      button.textContent = "Preparing...";

      try {
        const response = await fetch(imageURL);

        if (!response.ok) {
          throw new Error("Image could not be downloaded.");
        }

        const blob = await response.blob();
        const blobURL = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobURL;
        link.download = imageURL.split("/").pop() || "DRS-Wallpaper.png";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(blobURL);

        button.textContent = "Downloaded!";
      } catch (error) {
        console.error("DRS Download Error:", error);
        button.textContent = "Download Failed";
        alert("Unable to download wallpaper. Please try again.");
      }

      setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
      }, 2000);
    });
  });
});

// DRS Membership Registration
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("drs-join-form");
  if (!form) return;

  const message = document.getElementById("drs-join-message");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const member = {
      id: "DRS-" + Date.now(),
      username: form.elements.username.value.trim(),
      country: form.elements.country.value.trim(),
      email: form.elements.email.value.trim(),
      interest: form.elements.interest.value,
      joinedAt: new Date().toISOString()
    };

    try {
      const members = JSON.parse(
        localStorage.getItem("drs_members") || "[]"
      );

      if (!Array.isArray(members)) {
        throw new Error("Invalid member data");
      }

      members.push(member);
      localStorage.setItem("drs_members", JSON.stringify(members));

      message.textContent =
        "Welcome to DREAM REM SQUAD! Your registration is saved on this device.";

      message.style.color = "var(--primary)";
      form.reset();

    } catch (error) {
      console.error("DRS registration error:", error);
      message.textContent =
        "Registration could not be saved. Please try again.";
      message.style.color = "red";
    }
  });
});

/* =================================
   DRS SUPABASE MEMBERSHIP SYSTEM
================================= */

const DRS_SUPABASE_URL = "https://ohahrjzmrtubhfbbcybj.supabase.co";
const DRS_SUPABASE_KEY = "sb_publishable_ldxtTcc_MrVM0FOTXCkQ9w_Vrvy1YF7";

const drsSupabase = window.supabase.createClient(
  DRS_SUPABASE_URL,
  DRS_SUPABASE_KEY
);

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("drs-join-form");
  const message = document.getElementById("drs-join-message");

  if (!form || !message) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const button = form.querySelector('button[type="submit"]');

    const member = {
      display_name: form.elements.username.value.trim(),
      country: form.elements.country.value.trim(),
      favorite_section: form.elements.interest.value,
      message: form.elements.message?.value.trim() || ""
    };

    button.disabled = true;
    button.textContent = "Registering...";

    try {
      const { error } = await drsSupabase
        .from("members")
        .insert([member]);

      if (error) throw error;

      message.textContent =
        "Welcome to DREAM REM SQUAD! Registration successful.";

      message.style.color = "var(--primary)";
      form.reset();

    } catch (error) {
      console.error("DRS Registration Error:", error);

      message.textContent =
        "Registration failed. Please try again.";

      message.style.color = "red";

    } finally {
      button.disabled = false;
      button.textContent = "Join DRS";
    }
  });
});

// =====================================
// DRS LIVE MEMBER COUNTER
// =====================================

document.addEventListener("DOMContentLoaded", () => {
  const counter = document.getElementById("drs-member-count");

  if (!counter) return;

  async function updateDRSMemberCount() {
    try {
      const { data, error } = await drsSupabase.rpc(
        "get_drs_member_count"
      );

      if (error) throw error;

      counter.textContent = Number(data).toLocaleString("en-IN");

    } catch (error) {
      console.error("DRS Member Counter:", error);
      counter.textContent = "Unavailable";
    }
  }

  updateDRSMemberCount();

  // Refresh every 30 seconds
  setInterval(updateDRSMemberCount, 30000);
});

