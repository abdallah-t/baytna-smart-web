/* Theme toggle — persisted, dispatches "themechange" for video/asset swapping */
(function () {
  const KEY = "baytna-theme";
  const root = document.documentElement;
  const saved = localStorage.getItem(KEY);
  if (saved) root.dataset.theme = saved;
  window.BaytnaTheme = () => root.dataset.theme || "dark";

  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("themeToggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      localStorage.setItem(KEY, next);
      window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
    });
  });
})();
