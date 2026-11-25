(() => {
  "use strict";

  const root = document.documentElement;
  const storageKey = "chang-theme";
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch {
    // Use the default theme if the browser blocks local storage.
  }
  root.dataset.theme = savedTheme === "dark" ? "dark" : "light";

  document.addEventListener("DOMContentLoaded", () => {
    const themeToggle = document.querySelector(".theme-toggle");
    const themeLabel = document.querySelector(".theme-label");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function updateThemeControls() {
      const isDark = root.dataset.theme === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
      themeLabel.textContent = isDark ? "Light theme" : "Dark theme";
      themeColor.setAttribute("content", isDark ? "#171d23" : "#f8f7f4");
    }

    updateThemeControls();
    themeToggle.hidden = false;
    themeToggle.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(storageKey, root.dataset.theme);
      } catch {
        // The new theme still applies for this visit.
      }
      updateThemeControls();
    });

    const sections = [...document.querySelectorAll("main > section[id]")];
    const navLinks = [...document.querySelectorAll(".section-nav .nav-link")];

    function markSection(id) {
      for (const link of navLinks) {
        if (link.hash === `#${id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    }

    function updateCurrentSection() {
      const readingLine = Math.min(window.innerHeight * 0.25, 180);
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= readingLine) current = section;
      }
      // The last section can be too short to reach the reading line.
      const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 4;
      if (atBottom) current = sections[sections.length - 1];
      markSection(current.id);
    }

    let scrollScheduled = false;
    function scheduleSectionUpdate() {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(() => {
        updateCurrentSection();
        scrollScheduled = false;
      });
    }

    // Native anchors handle navigation. Scrolling and history changes update the active link.
    window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
    window.addEventListener("resize", scheduleSectionUpdate);
    window.addEventListener("hashchange", scheduleSectionUpdate);
    window.addEventListener("load", scheduleSectionUpdate, { once: true });
    updateCurrentSection();

    document.querySelector("#copyright-year").textContent = String(new Date().getFullYear());
  });
})();
