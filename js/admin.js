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
  loadAdminEvents();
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

// =====================================
// EVENT MANAGEMENT
// =====================================

const eventForm = document.getElementById("event-form");
const eventMessage = document.getElementById("event-status-message");
const eventsList = document.getElementById("admin-events-list");

let editingEventId = null;

// Add Cancel Edit button
const cancelEditButton = document.createElement("button");
cancelEditButton.type = "button";
cancelEditButton.textContent = "Cancel Edit";
cancelEditButton.className = "btn btn-outline";
cancelEditButton.hidden = true;

eventForm.appendChild(cancelEditButton);


// =====================================
// HTML SAFETY
// =====================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}


// =====================================
// DATE HELPERS
// =====================================

function toLocalDateTime(value) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}


// =====================================
// LOAD EVENTS
// =====================================

async function loadAdminEvents() {
  eventsList.textContent = "Loading events...";

  const { data, error } = await adminSupabase
    .from("drs_events")
    .select("*")
    .order("start_date", { ascending: true });

  if (error) {
    console.error(error);
    eventsList.textContent = "Could not load events.";
    return;
  }

  if (!data || data.length === 0) {
    eventsList.textContent = "No events found.";
    return;
  }

  eventsList.innerHTML = data.map(event => `
    <div class="admin-event">
      <h3>${escapeHTML(event.title)}</h3>

      <p>${escapeHTML(event.category)} |
         ${escapeHTML(event.status)}</p>

      <p>${escapeHTML(event.description)}</p>

      <p>
        Start: ${escapeHTML(new Date(event.start_date).toLocaleString())}
      </p>

      <p>
        End: ${escapeHTML(new Date(event.end_date).toLocaleString())}
      </p>

      <button
        type="button"
        class="btn btn-primary"
        data-action="edit"
        data-id="${event.id}">
        Edit
      </button>

      <button
        type="button"
        class="btn btn-outline"
        data-action="delete"
        data-id="${event.id}">
        Delete
      </button>
    </div>
  `).join("");
}


// =====================================
// CREATE / UPDATE EVENT
// =====================================

eventForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  eventMessage.textContent = "Saving event...";

  const title = document.getElementById("event-title").value.trim();
  const description = document.getElementById("event-description").value.trim();
  const category = document.getElementById("event-category").value;
  const startDate = document.getElementById("event-start").value;
  const endDate = document.getElementById("event-end").value;
  const rules = document.getElementById("event-rules").value.trim();
  const status = document.getElementById("event-status").value;

  if (new Date(endDate) <= new Date(startDate)) {
    eventMessage.textContent = "End date must be after start date.";
    return;
  }

  const eventData = {
    title,
    description,
    category,
    start_date: new Date(startDate).toISOString(),
    end_date: new Date(endDate).toISOString(),
    rules,
    status
  };

  let result;

  if (editingEventId !== null) {
    result = await adminSupabase
      .from("drs_events")
      .update(eventData)
      .eq("id", editingEventId);
  } else {
    result = await adminSupabase
      .from("drs_events")
      .insert([eventData]);
  }

  if (result.error) {
    console.error(result.error);
    eventMessage.textContent = "Error: " + result.error.message;
    return;
  }

  eventMessage.textContent =
    editingEventId !== null
      ? "Event updated successfully!"
      : "Event created successfully!";

  resetEventForm();
  await loadAdminEvents();
});


// =====================================
// RESET FORM
// =====================================

function resetEventForm() {
  editingEventId = null;
  eventForm.reset();

  eventForm.querySelector('button[type="submit"]').textContent =
    "Create Event";

  cancelEditButton.hidden = true;
}

cancelEditButton.addEventListener("click", () => {
  resetEventForm();
  eventMessage.textContent = "Edit cancelled.";
});


// =====================================
// EDIT / DELETE EVENTS
// =====================================

eventsList.addEventListener("click", async (e) => {
  const button = e.target.closest("button[data-action]");

  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "edit") {
    const { data: event, error } = await adminSupabase
      .from("drs_events")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !event) {
      alert("Could not load this event.");
      return;
    }

    editingEventId = event.id;

    document.getElementById("event-title").value = event.title;
    document.getElementById("event-description").value = event.description;
    document.getElementById("event-category").value = event.category;
    document.getElementById("event-start").value =
      toLocalDateTime(event.start_date);
    document.getElementById("event-end").value =
      toLocalDateTime(event.end_date);
    document.getElementById("event-rules").value = event.rules || "";
    document.getElementById("event-status").value = event.status;

    eventForm.querySelector('button[type="submit"]').textContent =
      "Save Changes";

    cancelEditButton.hidden = false;
    eventMessage.textContent = "Editing: " + event.title;

    eventForm.scrollIntoView({ behavior: "smooth" });
  }

  if (action === "delete") {
    const confirmed = confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    const { error } = await adminSupabase
      .from("drs_events")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      alert("Could not delete event: " + error.message);
      return;
    }

    if (String(editingEventId) === String(id)) {
      resetEventForm();
    }

    eventMessage.textContent = "Event deleted successfully!";
    await loadAdminEvents();
  }
});
