// DRS Account Signup

const signupForm = document.getElementById("signup-form");

if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const displayName = document.getElementById("display-name").value.trim();
    const username = document.getElementById("username").value.trim().toLowerCase();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("signup-message");

    message.textContent = "Creating your account...";

    try {
      const { data, error } = await drsSupabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            display_name: displayName
          }
        }
      });

      if (error) throw error;

      message.textContent = data.session
        ? "Account created! You can now log in."
        : "Account created! Check your email to confirm your account.";

      signupForm.reset();

    } catch (error) {
      message.textContent = error.message;
    }
  });
}
// DRS Account Login

const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("login-message");

    message.textContent = "Logging in...";

    try {
      const { data, error } = await drsSupabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      message.textContent = "Login successful!";

      window.location.href = "profile.html";

    } catch (error) {
      message.textContent = error.message;
    }
  });
}
