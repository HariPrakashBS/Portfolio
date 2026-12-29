/* =========================================================
   Hari Prakash B - Portfolio interactions
   1 Setup | 2 Mobile menu | 3 Header + back-to-top
   4 Active nav link | 5 Scroll reveal | 6 Contact form
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // ---------- 1. SETUP ----------
  // The "js" class lets CSS hide .reveal items ONLY when JavaScript is running.
  document.documentElement.classList.add("js");
  document.getElementById("year").textContent = new Date().getFullYear();

  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");
  const backToTop = document.getElementById("backToTop");

  // ---------- 2. MOBILE MENU ----------
  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  navToggle.addEventListener("click", () => {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });

  // Close the menu after choosing a link
  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  // Close with the Escape key (keyboard friendly)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  // Reset the menu if the window becomes wide again
  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) setMenu(false);
  });

  // ---------- 3. HEADER STYLE + BACK TO TOP ----------
  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 10);
    backToTop.classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ---------- 4. ACTIVE NAV LINK ----------
  // Highlights the link of the section that crosses the middle of the screen.
  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              const isActive = link.getAttribute("href") === "#" + entry.target.id;
              link.classList.toggle("active", isActive);
              if (isActive) link.setAttribute("aria-current", "true");
              else link.removeAttribute("aria-current");
            });
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // ---------- 5. SCROLL REVEAL ----------
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target); // animate once
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    // Old browsers: just show everything
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  // ---------- 6. CONTACT FORM ----------
  const form = document.getElementById("contactForm");
  const statusBox = document.getElementById("formStatus");

  // Validation rules: one function per field. Return "" when valid, or an error message.
  const rules = {
    name: (v) => (v.trim().length < 2 ? "Enter your name (at least 2 characters)." : ""),
    email: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com.",
    subject: (v) => (v.trim().length < 3 ? "Enter a subject (at least 3 characters)." : ""),
    message: (v) => (v.trim().length < 10 ? "Write a message of at least 10 characters." : ""),
  };

  function validateField(name) {
    const input = form.elements[name];
    const message = rules[name](input.value);
    const wrapper = input.closest(".field");
    wrapper.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    document.getElementById(name + "Error").textContent = message;
    return !message;
  }

  // Validate a field when the user leaves it, and clear errors while they fix it
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => validateField(name));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("invalid")) validateField(name);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    statusBox.textContent = "";
    statusBox.classList.remove("ok");

    // Check every field (don't stop at the first error)
    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      const firstInvalid = form.querySelector(".invalid input, .invalid textarea");
      if (firstInvalid) firstInvalid.focus();
      statusBox.textContent = "Please fix the highlighted fields.";
      return;
    }

    /* BACKEND NOTE:
       A static site cannot send email by itself. As a working fallback, we open the
       visitor's email app with everything pre-filled. To send automatically instead,
       replace this block with a fetch() call to Formspree, Netlify Forms or your own API. */
    const body =
      "Name: " + form.elements.name.value.trim() +
      "\nEmail: " + form.elements.email.value.trim() +
      "\n\n" + form.elements.message.value.trim();

    const mailto =
      "mailto:haribs2345@gmail.com?subject=" + encodeURIComponent(form.elements.subject.value.trim()) +
      "&body=" + encodeURIComponent(body);

    window.location.href = mailto;
    statusBox.textContent = "Your email app should open with the message ready to send.";
    statusBox.classList.add("ok");
    form.reset();
  });
});
