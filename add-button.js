// Shows the "Add an adventure" link only on devices where it was switched on.
// Visit the page with #add to switch it on, or #hide to switch it off.
// This only tidies the page: the build ignores issues from untrusted authors.
(() => {
  const link = document.querySelector(".add-story");
  if (!link) return;

  const apply = () => {
    let on = location.hash === "#add";
    try {
      if (on) localStorage.setItem("can-add", "yes");
      if (location.hash === "#hide") localStorage.removeItem("can-add");
      on = localStorage.getItem("can-add") === "yes";
    } catch {
      // Storage is blocked: the link shows only while #add is in the address
    }
    link.hidden = !on;
  };

  apply();
  window.addEventListener("hashchange", apply);
})();
