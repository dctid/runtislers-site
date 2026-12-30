// Click a photo to see it large. Click again or press Esc to close.
(() => {
  const start = () => {
    const photos = document.querySelectorAll("main figure img");
    if (!photos.length) return;

    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.innerHTML = '<button type="button" aria-label="Close photo"><img alt=""></button>';
    document.body.appendChild(dialog);
    const large = dialog.querySelector("img");
    dialog.addEventListener("click", () => dialog.close());

    photos.forEach((photo) => {
      // Photos already inside a link are clickable; others get a button role
      const link = photo.closest("a");
      const target = link || photo;
      if (!link) {
        photo.tabIndex = 0;
        photo.setAttribute("role", "button");
      }

      const open = (event) => {
        // Let Ctrl/Cmd-click still open a linked photo in a new tab
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        large.src = photo.currentSrc || photo.src;
        large.alt = photo.alt;
        dialog.showModal();
      };

      target.addEventListener("click", open);
      if (!link) {
        photo.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") open(event);
        });
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
