// =====================================
// DREAM REM SQUAD - ADMIN SYSTEM
// =====================================

const adminSupabase = window.supabase.createClient(
  "https://ohahrjzmrtubhfbbcybj.supabase.co",
  "sb_publishable_ldxtTcc_MrVM0FOTXCkQ9w_Vrvy1YF7"
);

const loginForm = document.getElementById("admin-login-form");
const loginSection = document.getElementById("admin-login");
const dashboard = document.getElementById("admin-dashboard");
const loginStatus = document.getElementById("login-status");


// =====================================
// CHECK ADMIN ACCESS
// =====================================

async function verifyAdmin() {
  const { data: { user }, error } =
    await adminSupabase.auth.getUser();

  if (error || !user) {
    showLogin();
    return;
  }

  const { data, error: adminError } = await adminSupabase
    .from("drs_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !data) {
    await adminSupabase.auth.signOut();
    showLogin();
    return;
  }

  showDashboard();
}

function showLogin() {
  loginSection.style.display = "block";
  dashboard.style.display = "none";
}

function showDashboard() {
  loginSection.style.display = "none";
  dashboard.style.display = "block";
}


// =====================================
// ADMIN LOGIN
// =====================================

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  loginStatus.textContent = "Checking login...";

  const email = document.getElementById("admin-email").value.trim();
  const password = document.getElementById("admin-password").value;

  const { error } = await adminSupabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginStatus.textContent = "Login failed. Check your credentials.";
    return;
  }

  await verifyAdmin();

  if (dashboard.style.display !== "none") {
    loginStatus.textContent = "";
  } else {
    loginStatus.textContent = "This account is not authorized.";
  }
});


// =====================================
// LOGOUT
// =====================================

document.getElementById("admin-logout").addEventListener("click", async () => {
  await adminSupabase.auth.signOut();
  showLogin();
  loginStatus.textContent = "You have logged out.";
});


// =====================================
// INITIAL SESSION CHECK
// =====================================

verifyAdmin();
