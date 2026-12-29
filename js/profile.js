// DRS Member Profile

async function loadMemberProfile() {
  const message = document.getElementById("profile-message");

  try {
    const { data: { user }, error: authError } =
      await drsSupabase.auth.getUser();

    if (authError || !user) {
      window.location.href = "login.html";
      return;
    }

    // Find existing profile
    let { data: profile, error } = await drsSupabase
      .from("drs_profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw error;

    // Create profile automatically after first login
    if (!profile) {
      const metadata = user.user_metadata || {};

      const username = (
        metadata.username || "member_" + user.id.slice(0, 8)
      ).toLowerCase();

      const { data: newProfile, error: insertError } =
        await drsSupabase
          .from("drs_profiles")
          .insert({
            id: user.id,
            username,
            display_name: metadata.display_name || username
          })
          .select()
          .single();

      if (insertError) throw insertError;
      profile = newProfile;
    }

    document.getElementById("profile-display-name").textContent =
      profile.display_name;

    document.getElementById("profile-username").textContent =
      "@" + profile.username;

    document.getElementById("profile-bio").textContent =
      profile.bio || "No bio added yet.";

    document.getElementById("profile-country").textContent =
      profile.country || "Not set";

    document.getElementById("profile-favorite").textContent =
      profile.favorite_section || "Fan Art";

    document.getElementById("profile-joined").textContent =
      new Date(profile.created_at).toLocaleDateString();

    if (profile.avatar_url) {
      document.getElementById("profile-avatar").src =
        profile.avatar_url;
    }

  } catch (error) {
    message.textContent = "Error: " + error.message;
  }
}

// Edit profile
document.getElementById("edit-profile-btn")
  ?.addEventListener("click", () => {
    window.location.href = "edit-profile.html";
  });

// Logout
document.getElementById("logout-btn")
  ?.addEventListener("click", async () => {
    const { error } = await drsSupabase.auth.signOut();

    if (error) {
      document.getElementById("profile-message").textContent =
        error.message;
      return;
    }

    window.location.href = "login.html";
  });

loadMemberProfile();
