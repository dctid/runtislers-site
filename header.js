(() => {
  const script = document.currentScript;
  // Folder this file is in (the site root), so links work from any page
  const root = new URL(".", script.src).href;

  script.insertAdjacentHTML("beforebegin", `
    <header>
      <nav aria-label="Main navigation">
        <a class="logo-link" href="${root}"><img src="${root}images/logo.png" width="72" height="72" alt="Home"></a>
        <a href="${root}red-and-goldie/">Red &amp; Goldie</a>
        <a href="${root}zeus/">Zeus</a>
        <a href="${root}henley/">Henley</a>
        <details class="nav-more">
          <summary>Et Cetera-tislers</summary>
          <div class="nav-menu">
            <a href="${root}dear-deer-friends/">Dear Deer Friends</a>
            <a href="${root}pack-pals/">Pack Pals</a>
            <a href="${root}copious-critters/">Copious Critters</a>
            <a href="${root}memes/">Shenantislers</a>
            <a href="${root}belleisleadventures/">#BelleIsleAdventures</a>
            <a href="${root}wandertislers/">Wandertislers</a>
          </div>
        </details>
      </nav>
    </header>
  `);

  // Close the "More" menu on a click elsewhere or Esc
  const menu = script.previousElementSibling.querySelector?.(".nav-more");
  if (menu) {
    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") menu.open = false;
    });
  }

  // Highlight the link for the current page
  const clean = (url) => url.split(/[?#]/)[0].replace(/index\.html$/, "");
  script.previousElementSibling.querySelectorAll("a").forEach((link) => {
    if (clean(link.href) === clean(location.href)) {
      link.setAttribute("aria-current", "page");
    }
  });
})();

// Opened straight from disk (file://), add "index.html" to folder links so they
// work. On a web server the links stay clean.
(() => {
  if (location.protocol !== "file:") return;
  const root = new URL(".", document.currentScript.src).href;

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("a[href]").forEach((link) => {
      const url = new URL(link.href);
      if (url.href.startsWith(root) && url.pathname.endsWith("/")) {
        url.pathname += "index.html";
        link.href = url.href;
      }
    });
  });
})();

// Click-to-enlarge photos
(() => {
  const viewer = document.createElement("script");
  viewer.src = new URL("lightbox.js", document.currentScript.src).href;
  document.head.appendChild(viewer);
})();

// GoatCounter analytics
(() => {
  const counter = document.createElement("script");
  counter.async = true;
  counter.src = "https://gc.zgo.at/count.js";
  counter.dataset.goatcounter = "https://runtislers.goatcounter.com/count";
  document.head.appendChild(counter);
})();
