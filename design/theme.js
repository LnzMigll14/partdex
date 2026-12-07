// Shared behavior for the /design screens.
// - Theme toggle: dark is the default; the choice is saved in localStorage.
//   (index pages also run a tiny inline script in <head> so there's no flash.)
// - SearchBar: "/" focuses it, Esc clears it.

(function () {
  const STORAGE_KEY = "partdex-theme";
  const root = document.documentElement;

  function currentTheme() {
    return root.dataset.theme === "light" ? "light" : "dark";
  }

  function updateToggleLabels() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-label", `Switch to ${next} theme`);
      button.title = `Switch to ${next} theme`;
    });
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // Storage can be blocked (private mode); the toggle still works for this page.
    }
    updateToggleLabels();
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  });

  updateToggleLabels();

  // SearchBar shortcuts
  const search = document.querySelector("[data-search-input]");
  if (!search) return;

  function isTypingTarget(element) {
    return (
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement ||
      (element instanceof HTMLElement && element.isContentEditable)
    );
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !isTypingTarget(event.target) && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      search.focus();
    }
  });

  search.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      search.value = "";
    }
  });
})();
