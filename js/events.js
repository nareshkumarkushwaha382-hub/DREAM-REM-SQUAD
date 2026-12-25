// =====================================
// DREAM REM SQUAD - PUBLIC EVENTS
// =====================================

const eventsSupabase = window.supabase.createClient(
  "https://ohahrjzmrtubhfbbcybj.supabase.co",
  "sb_publishable_ldxtTcc_MrVM0FOTXCkQ9w_Vrvy1YF7"
);

const eventsGrid = document.getElementById("events-grid");

function escapeEventHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatEventDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

async function loadPublicEvents() {
  eventsGrid.textContent = "Loading events...";

  const { data, error } = await eventsSupabase
    .from("drs_events")
    .select("*")
    .order("start_date", { ascending: true });

  if (error) {
    console.error("Events loading error:", error);
    eventsGrid.textContent = "Unable to load events. Please try again later.";
    return;
  }

  if (!data || data.length === 0) {
    eventsGrid.textContent = "No events scheduled yet. Stay tuned!";
    return;
  }

  eventsGrid.innerHTML = data.map(event => `
    <article class="event-card">

      <span class="event-category">
        ${escapeEventHTML(event.category)}
      </span>

      <h2>${escapeEventHTML(event.title)}</h2>

      <p>${escapeEventHTML(event.description)}</p>

      <div class="event-details">
        <p><strong>Starts:</strong>
          ${escapeEventHTML(formatEventDate(event.start_date))}
        </p>

        <p><strong>Ends:</strong>
          ${escapeEventHTML(formatEventDate(event.end_date))}
        </p>

        <p><strong>Status:</strong>
          ${escapeEventHTML(event.status)}
        </p>
      </div>

      ${
        event.rules
          ? `<div class="event-rules">
               <h3>Event Rules</h3>
               <p>${escapeEventHTML(event.rules).replace(/\n/g, "<br>")}</p>
             </div>`
          : ""
      }
${
  ["upcoming", "ongoing"].includes(event.status)
    ? `
      <div class="event-registration">
        <h3>Join This Event</h3>

        <form class="event-register-form" data-event-id="${event.id}">
          <input
            type="text"
            name="display_name"
            placeholder="Your DRS display name"
            minlength="2"
            maxlength="30"
            required
          >

          <button type="submit" class="btn btn-primary">
            Register Now
          </button>
        </form>

        <p class="registration-message" aria-live="polite"></p>
      </div>
    `
    : `<p class="event-closed">Registration closed.</p>`
}
    </article>
  `).join("");
}

loadPublicEvents();
// =====================================
// EVENT REGISTRATION
// =====================================

eventsGrid.addEventListener("submit", async (e) => {
  const form = e.target.closest(".event-register-form");

  if (!form) return;

  e.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  const message = form.nextElementSibling;

  const displayName = form.elements.display_name.value.trim();
  const eventId = Number(form.dataset.eventId);

  if (displayName.length < 2 || displayName.length > 30) {
    message.textContent = "Name must contain 2-30 characters.";
    return;
  }

  button.disabled = true;
  message.textContent = "Submitting registration...";

  const { error } = await eventsSupabase
    .from("drs_event_registrations")
    .insert({
      event_id: eventId,
      display_name: displayName
    });

  button.disabled = false;

  if (error) {
    console.error("Registration error:", error);

    message.textContent = error.code === "23505"
      ? "This name is already registered!"
      : "Registration failed. Please try again.";

    return;
  }

  message.textContent = "Registration successful!";
  form.reset();
});
