// D Holmes Consulting: mobile menu, enquiry form and copy buttons.

const CONTACT_EMAIL = "danholmes123@gmail.com";

// Mobile menu
const menuButton = document.querySelector(".menu");
const nav = document.querySelector("#site-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

if (menuButton && nav) {
  menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuButton.focus();
    }
  });
}

// Copy to clipboard, with a short spoken/visible confirmation
async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = "Copied";
  } catch {
    statusEl.textContent = "Couldn't copy. Please select and copy it instead.";
  }
  clearTimeout(statusEl._timer);
  statusEl._timer = setTimeout(() => { statusEl.textContent = ""; }, 4000);
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", () => copyText(button.dataset.copy, button.parentElement.querySelector(".copy-status")));
});

// Enquiry form: checks the fields, then opens the visitor's email app with the message filled in
const form = document.querySelector("#enquiry");

if (form) {
  const fallback = form.querySelector("#form-fallback");
  let lastMessage = "";

  const checks = {
    name: (value) => value.trim().length > 0,
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
    message: (value) => value.trim().length > 0,
  };

  function validate(field) {
    const ok = checks[field.name](field.value);
    const error = form.querySelector(`#${field.id}-error`);
    error.hidden = ok;
    field.setAttribute("aria-invalid", String(!ok));
    const describedBy = (field.getAttribute("aria-describedby") || "").split(" ").filter((id) => id && id !== error.id);
    if (!ok) describedBy.push(error.id);
    if (describedBy.length) field.setAttribute("aria-describedby", describedBy.join(" "));
    else field.removeAttribute("aria-describedby");
    return ok;
  }

  Object.keys(checks).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener("blur", () => { if (field.value) validate(field); });
    field.addEventListener("input", () => { if (field.getAttribute("aria-invalid") === "true") validate(field); });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Object.keys(checks).map((name) => form.elements[name]);
    const invalid = fields.filter((field) => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = new FormData(form);
    const name = data.get("name").trim();
    const organisation = data.get("organisation").trim();
    const subject = `Enquiry: ${data.get("service")}${organisation ? ` (${organisation})` : ""}`;
    lastMessage = [
      data.get("message").trim(),
      "",
      `Name: ${name}`,
      `Email: ${data.get("email").trim()}`,
      organisation ? `Organisation: ${organisation}` : "",
      `Interested in: ${data.get("service")}`,
    ].filter((line, i, all) => line !== "" || i === 1).join("\n");

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastMessage)}`;

    fallback.hidden = false;
    fallback.focus();
  });

  form.querySelector("#copy-message").addEventListener("click", () => {
    copyText(lastMessage, fallback.querySelector(".copy-status"));
  });
}

// Footer year
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();
