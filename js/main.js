/* ==========================================================================
   DREAM REM SQUAD (DRS) - Main Vanilla JavaScript (Static / Render Ready)
   Handles Mobile Navigation, Spoiler Reveals, Gallery Filters/Search,
   Lightbox Modals, and Back-to-Top Behavior. No external backend required.
   ========================================================================== */
// =====================================
// DRS SUPABASE CONNECTION
// =====================================

const drsSupabase = window.supabase.createClient(
  "https://ohahrjzmrtubhfbbcybj.supabase.co",
  "sb_publishable_ldxtTcc_MrVM0FOTXCkQ9w_Vrvy1YF7"
);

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
});
 

function revealSpoiler(boxId) {
  const spoilerBox = document.getElementById(boxId);
  if (spoilerBox) {
    spoilerBox.classList.add('revealed');
  }
}


// =====================================
// DRS WALLPAPER DOWNLOAD SYSTEM
// =====================================

document.addEventListener("DOMContentLoaded", () => {
  const wallpaperCards = document.querySelectorAll(".wallpaper-card");

  wallpaperCards.forEach((card) => {
    const image = card.querySelector(".wallpaper-preview img");
    const button = card.querySelector("button");

    if (!image || !button) return;

    button.addEventListener("click", async () => {
      const imageURL = image.getAttribute("src");
      const originalText = button.textContent;

      button.disabled = true;
      button.textContent = "Preparing...";

      try {
        const response = await fetch(imageURL);

        if (!response.ok) {
          throw new Error(`Image request failed: ${response.status}`);
        }

        const blob = await response.blob();

        if (!blob.type.startsWith("image/")) {
          throw new Error("The requested file is not an image.");
        }

        const blobURL = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobURL;
        link.download = imageURL.split("/").pop().split("?")[0]
          || "DRS-Wallpaper.png";

        document.body.appendChild(link);
        link.click();
        link.remove();

        // Allow browser time to start the download.
        setTimeout(() => URL.revokeObjectURL(blobURL), 3000);

        button.textContent = "Download Started!";

      } catch (error) {
        console.error("DRS Wallpaper Download Error:", error);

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


/* =================================
   DRS SUPABASE MEMBERSHIP SYSTEM
================================= */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("drs-join-form");
  const message = document.getElementById("drs-join-message");

  if (!form || !message) return;

  if (!window.supabase) {
    console.error("Supabase library not loaded.");
    message.textContent = "Registration system unavailable.";
    return;
  }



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
  .from("drs_members")
  .insert([member]);

   if (error) {
  if (error.code === "23505") {
    throw new Error("This username is already registered!");
  }
  throw error;
}

   

      message.textContent =
        "Welcome to DREAM REM SQUAD! Registration successful.";

      message.style.color = "var(--primary)";
      form.reset();

    } catch (error) {
      console.error("DRS Registration Error:", error);

      message.textContent =
        "Registration failed: " + error.message;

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
  setInterval(updateDRSMemberCount, 30000);
});

// ========================================
// DRS PUBLIC FAN ART GALLERY
// ========================================

document.addEventListener("DOMContentLoaded", () => {
  const uploadForm = document.getElementById("art-upload-form");
  const gallery = document.getElementById("gallery-grid");

  if (!uploadForm || !gallery) return;

  const status = document.getElementById("art-upload-status");
  const uploadButton = document.getElementById("art-upload-btn");

  const bucket = "drs-artworks";

  // Load public artworks

async function loadArtworks() {
  gallery.innerHTML = "<p>Loading artworks...</p>";

  const { data, error } = await drsSupabase
    .from("drs_artworks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    gallery.innerHTML = "<p>Could not load artworks.</p>";
    return;
  }

  if (!data.length) {
    gallery.innerHTML = "<p>No artworks yet. Be the first to share!</p>";
    return;
  }

  gallery.innerHTML = "";

  data.forEach(art => {
    const { data: imageData } = drsSupabase.storage
      .from("drs-artworks")
      .getPublicUrl(art.image_path);

    const card = document.createElement("article");
    card.className = "art-card";
    card.dataset.category = art.category;
    card.dataset.title = art.title.toLowerCase();
    card.dataset.artist = art.artist_name.toLowerCase();

    const image = document.createElement("img");
    image.src = imageData.publicUrl;
    image.alt = art.title;
    image.loading = "lazy";
    image.style.width = "100%";
    image.style.height = "220px";
    image.style.objectFit = "cover";

    const info = document.createElement("div");
    info.className = "art-info";

    const title = document.createElement("h3");
    title.textContent = art.title;

    const artist = document.createElement("p");
    artist.textContent = `Artist: ${art.artist_name}`;

    const category = document.createElement("p");
    category.textContent = `Category: ${art.category}`;

    info.append(title, artist, category);
    card.append(image, info);
    gallery.appendChild(card);
  });

  applyArtFilters();
}

// Search and category filters
let activeArtFilter = "all";

function applyArtFilters() {
  const search = document
    .getElementById("art-search")
    ?.value.trim().toLowerCase() || "";

  gallery.querySelectorAll(".art-card").forEach(card => {
    const matchesCategory =
      activeArtFilter === "all" ||
      card.dataset.category === activeArtFilter;

    const matchesSearch =
      card.dataset.title.includes(search) ||
      card.dataset.artist.includes(search);

    card.style.display =
      matchesCategory && matchesSearch ? "" : "none";
  });
}

document.getElementById("filter-buttons")
  ?.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    activeArtFilter = button.dataset.filter;

    document.querySelectorAll("#filter-buttons button")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");
    applyArtFilters();
  });

document.getElementById("art-search")
  ?.addEventListener("input", applyArtFilters);

// Full-size artwork preview
gallery.addEventListener("click", event => {
  const card = event.target.closest(".art-card");
  if (!card) return;

  const image = card.querySelector("img");
  if (!image) return;

  const modal = document.getElementById("art-modal");
  if (!modal) return;

  const preview = modal.querySelector(".art-placeholder");

  if (preview) {
    preview.innerHTML = "";

    const fullImage = document.createElement("img");
    fullImage.src = image.src;
    fullImage.alt = image.alt;
    fullImage.style.width = "100%";
    fullImage.style.maxHeight = "70vh";
    fullImage.style.objectFit = "contain";

    preview.appendChild(fullImage);
  }

  document.getElementById("modal-title").textContent =
    card.querySelector("h3").textContent;

  document.getElementById("modal-artist").textContent =
    card.querySelector(".art-info p").textContent;

  document.getElementById("modal-source").textContent =
    "Shared with the DRS community";

  modal.classList.add("active");
});

// Close preview
document.getElementById("modal-close")
  ?.addEventListener("click", () => {
    document.getElementById("art-modal")
      ?.classList.remove("active");
  });

document.getElementById("art-modal")
  ?.addEventListener("click", event => {
    if (event.target.id === "art-modal") {
      event.currentTarget.classList.remove("active");
    }
  });

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.getElementById("art-modal")
      ?.classList.remove("active");
  }
});

 


  // Upload artwork
  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = document.getElementById("art-title").value.trim();
    const artist = document.getElementById("art-artist").value.trim();
    const category = document.getElementById("art-category").value;
    const description = document.getElementById("art-description").value.trim();
    const file = document.getElementById("art-image").files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      status.textContent = "Only JPG, PNG and WebP images are allowed.";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      status.textContent = "Image must be smaller than 5 MB.";
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const imagePath = `${crypto.randomUUID()}-${safeName}`;

    uploadButton.disabled = true;
    status.textContent = "Uploading artwork...";

    try {
      const { error: uploadError } = await drsSupabase.storage
        .from(bucket)
        .upload(imagePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await drsSupabase
        .from("drs_artworks")
        .insert([{
          title,
          artist_name: artist,
          category,
          description,
          image_path: imagePath
        }]);

      if (insertError) {
        await drsSupabase.storage.from(bucket).remove([imagePath]);
        throw insertError;
      }

      status.textContent = "Artwork uploaded successfully!";
      uploadForm.reset();
      await loadArtworks();

    } catch (error) {
      console.error("DRS artwork upload:", error);
      status.textContent = "Upload failed: " + error.message;
    } finally {
      uploadButton.disabled = false;
    }
  });

  loadArtworks();
});
// =====================================
// DRS LIVE CLOCK
// =====================================

function updateDRSClock() {
  const timeElement = document.getElementById("drs-clock-time");
  const dateElement = document.getElementById("drs-clock-date");

  if (!timeElement || !dateElement) return;

  const now = new Date();

  timeElement.textContent = now.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: true,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  dateElement.textContent = now.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

updateDRSClock();
setInterval(updateDRSClock, 1000);

// =====================================
// DRS COMMUNITY WALLPAPER UPLOAD
// =====================================

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("wallpaperUploadForm");

  if (!form) return;

  const titleInput = document.getElementById("wallpaperTitle");
  const artistInput = document.getElementById("wallpaperArtist");
  const categoryInput = document.getElementById("wallpaperCategory");
  const descriptionInput = document.getElementById("wallpaperDescription");
  const fileInput = document.getElementById("wallpaperFile");
  const uploadButton = document.getElementById("wallpaperUploadBtn");
  const status = document.getElementById("wallpaperUploadStatus");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const file = fileInput.files[0];

    if (!file) {
      status.textContent = "Please choose a wallpaper.";
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      status.textContent = "Only JPG, PNG and WebP images are allowed.";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      status.textContent = "Image must be smaller than 10 MB.";
      return;
    }

    const title = titleInput.value.trim();
    const artist = artistInput.value.trim();

    if (title.length < 2 || artist.length < 2) {
      status.textContent = "Title and name must contain at least 2 characters.";
      return;
    }

    uploadButton.disabled = true;
    uploadButton.textContent = "Uploading...";
    status.textContent = "Uploading your wallpaper...";

    try {
      const extension = file.name.split(".").pop().toLowerCase();
      const filePath = `${crypto.randomUUID()}.${extension}`;

      // Upload image to Supabase Storage
      const { error: uploadError } = await drsSupabase.storage
        .from("drs-wallpapers")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Save wallpaper information
      const { error: databaseError } = await drsSupabase
        .from("drs_wallpapers")
        .insert({
          title,
          artist_name: artist,
          category: categoryInput.value,
          image_path: filePath,
          description: descriptionInput.value.trim() || null
        });

      if (databaseError) throw databaseError;

      status.textContent = "Wallpaper uploaded successfully!";
      form.reset();

    } catch (error) {
      console.error("DRS Wallpaper Upload Error:", error);
      status.textContent = `Upload failed: ${error.message}`;
    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = "Upload Wallpaper";
    }
  });
});
