// DRS Edit Profile

const editForm = document.getElementById("edit-profile-form");

async function loadEditProfile() {
  const { data: { user }, error: authError } =
    await drsSupabase.auth.getUser();

  if (authError || !user) {
    window.location.href = "login.html";
    return;
  }

  const { data: profile, error } = await drsSupabase
    .from("drs_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    document.getElementById("edit-profile-message").textContent =
      error.message;
    return;
  }

  document.getElementById("edit-display-name").value =
    profile.display_name;

  document.getElementById("edit-username").value =
    profile.username;

  document.getElementById("edit-bio").value =
    profile.bio || "";

  document.getElementById("edit-country").value =
    profile.country || "";

  document.getElementById("edit-favorite").value =
  profile.favorite_section || "Fan Art";

document.getElementById("edit-avatar-preview").src =
  profile.avatar_url || "assets/drs-logo.png";
}
editForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = document.getElementById("edit-profile-message");
  message.textContent = "Saving changes...";

  const { data: { user }, error: authError } =
    await drsSupabase.auth.getUser();

  if (authError || !user) {
    window.location.href = "login.html";
    return;
  }

  const username = document
    .getElementById("edit-username")
    .value.trim()
    .toLowerCase();

  const displayName = document
    .getElementById("edit-display-name")
    .value.trim();

  const bio = document.getElementById("edit-bio").value.trim();
  const country = document.getElementById("edit-country").value.trim();
  const favorite = document.getElementById("edit-favorite").value;
const avatarFile = document.getElementById("edit-avatar").files[0];
let avatarUrl = null;

if (avatarFile) {
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/webp"
  ];

  if (!allowedTypes.includes(avatarFile.type)) {
    message.textContent = "Please select a PNG, JPG or WebP image.";
    return;
  }

  if (avatarFile.size > 2 * 1024 * 1024) {
    message.textContent = "Image must be smaller than 2 MB.";
    return;
  }

  const extension = avatarFile.type === "image/png"
    ? "png"
    : avatarFile.type === "image/webp" ? "webp" : "jpg";

  const filePath = `${user.id}/${Date.now()}.${extension}`;

  const { error: uploadError } = await drsSupabase.storage
    .from("drs-avatars")
    .upload(filePath, avatarFile);

  if (uploadError) {
    message.textContent = uploadError.message;
    return;
  }

  const { data: publicData } = drsSupabase.storage
    .from("drs-avatars")
    .getPublicUrl(filePath);

  avatarUrl = publicData.publicUrl;
}
  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    message.textContent =
      "Username must be 3-24 characters using lowercase letters, numbers or underscores.";
    return;
  }

  const { error } = await drsSupabase
    .from("drs_profiles")
    .update({
  username,
  display_name: displayName,
  bio,
  country,
  favorite_section: favorite,
  ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
  updated_at: new Date().toISOString()
})
    .eq("id", user.id);

  if (error) {
    message.textContent =
      error.code === "23505"
        ? "That username is already taken."
        : error.message;
    return;
  }

  message.textContent = "Profile updated successfully!";
  setTimeout(() => {
    window.location.href = "profile.html";
  }, 1000);
});
document.getElementById("edit-avatar")
  ?.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (file) {
      document.getElementById("edit-avatar-preview").src =
        URL.createObjectURL(file);
    }
  });
loadEditProfile();
