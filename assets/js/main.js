document.documentElement.classList.add("js");

const body = document.body;
const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const themeToggle = document.querySelector(".theme-toggle");
const reservationForm = document.querySelector("#reservation-form");
const reservationMessage = document.querySelector("#form-message");
const newsletterForm = document.querySelector("#newsletter-form");
const newsletterMessage = document.querySelector("#newsletter-message");
const filterButtons = document.querySelectorAll(".menu-filter");
const menuCards = document.querySelectorAll(".menu-card");
const revealItems = document.querySelectorAll(".reveal");
const yearNode = document.querySelector("#year");
const reservationDateInput = document.querySelector("#date");

const storedTheme = localStorage.getItem("filter-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initialTheme = storedTheme || (prefersDark ? "dark" : "light");

body.dataset.theme = initialTheme;

const setNavToggleState = (isOpen) => {
  navToggle?.setAttribute("aria-expanded", String(isOpen));
  navToggle?.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
};

const syncThemeToggle = () => {
  if (!themeToggle) {
    return;
  }

  const isDark = body.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
};

const closeMenu = () => {
  setNavToggleState(false);
  siteNav?.classList.remove("is-open");
};

const updateTheme = () => {
  const currentTheme = body.dataset.theme === "dark" ? "light" : "dark";
  body.dataset.theme = currentTheme;
  localStorage.setItem("filter-theme", currentTheme);
  syncThemeToggle();
};

setNavToggleState(false);
syncThemeToggle();

navToggle?.addEventListener("click", () => {
  if (!siteNav) {
    return;
  }

  const isOpen = siteNav.classList.toggle("is-open");
  setNavToggleState(isOpen);
});

document.querySelectorAll('.site-nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", closeMenu);
});

themeToggle?.addEventListener("click", updateTheme);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav?.classList.contains("is-open")) {
    closeMenu();
    navToggle?.focus();
  }
});

window.addEventListener("scroll", () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 12);
});

const applyFilter = (selectedFilter) => {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === selectedFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  menuCards.forEach((card) => {
    const cardCategory = card.dataset.category;
    const shouldShow = selectedFilter === "all" || cardCategory === selectedFilter;
    card.hidden = !shouldShow;
    card.setAttribute("aria-hidden", String(!shouldShow));
  });
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyFilter(button.dataset.filter);
  });
});

applyFilter("all");

if (reservationDateInput) {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  reservationDateInput.min = `${yyyy}-${mm}-${dd}`;
}

const buildMailtoLink = (subject, lines) => {
  const query = new URLSearchParams({
    subject,
    body: lines.join("\n"),
  });

  return `mailto:hello@filtercoffeeparlor.com?${query.toString()}`;
};

reservationForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(reservationForm);
  const guestName = String(formData.get("name") || "").trim();
  const guestEmail = String(formData.get("email") || "").trim();
  const guestPhone = String(formData.get("phone") || "").trim();
  const reservationDate = String(formData.get("date") || "").trim();
  const reservationTime = String(formData.get("time") || "").trim();
  const guestCount = String(formData.get("guests") || "").trim();
  const mailtoLink = buildMailtoLink("Reservation Request", [
    `Name: ${guestName}`,
    `Email: ${guestEmail}`,
    `Phone: ${guestPhone}`,
    `Date: ${reservationDate}`,
    `Time: ${reservationTime}`,
    `Guests: ${guestCount}`,
  ]);

  reservationMessage.textContent = `Thanks, ${guestName || "there"}. Your email app is opening with your reservation request.`;
  window.location.href = mailtoLink;
  reservationForm.reset();
});

newsletterForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(newsletterForm);
  const emailAddress = String(formData.get("newsletter-email") || "").trim();
  const mailtoLink = buildMailtoLink("Newsletter Sign Up", [
    `Please add this email address to the FILTER Coffee Parlor newsletter: ${emailAddress}`,
  ]);

  newsletterMessage.textContent = "Your email app is opening with your newsletter sign-up request.";
  window.location.href = mailtoLink;
  newsletterForm.reset();
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
    }
  );

  revealItems.forEach((item) => {
    revealObserver.observe(item);
  });
}

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}
