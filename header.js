(() => {
  const script = document.currentScript;
  // Folder this file is in (the site root), so links work from any page
  const root = new URL(".", script.src).href;

  script.insertAdjacentHTML("beforebegin", `
    <header>
      <nav aria-label="Main navigation">
        <a class="logo-link" href="${root}index.html"><img src="${root}images/logo.png" width="72" height="72" alt="Home"></a>
        <a href="${root}red-and-goldie/index.html">Red &amp; Goldie</a>
        <a href="${root}zeus/index.html">Zeus</a>
        <a href="${root}henley/index.html">Henley</a>
        <a href="${root}dear-deer-friends/index.html">Dear Deer Friends</a>
      </nav>
    </header>
  `);

  // Highlight the link for the current page
  const clean = (url) => url.split(/[?#]/)[0].replace(/index\.html$/, "");
  script.previousElementSibling.querySelectorAll("a").forEach((link) => {
    if (clean(link.href) === clean(location.href)) {
      link.setAttribute("aria-current", "page");
    }
  });
})();

// On a web server, drop "index.html" from links within the site.
// Opened straight from disk (file://), links are left alone so they still work.
(() => {
  if (location.protocol === "file:") return;
  const root = new URL(".", document.currentScript.src).href;

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("a[href]").forEach((link) => {
      const url = new URL(link.href);
      if (url.href.startsWith(root) && url.pathname.endsWith("/index.html")) {
        url.pathname = url.pathname.slice(0, -"index.html".length);
        link.href = url.href;
      }
    });
  });
})();

// GoatCounter analytics
(() => {
  const counter = document.createElement("script");
  counter.async = true;
  counter.src = "https://gc.zgo.at/count.js";
  counter.dataset.goatcounter = "https://runtislers.goatcounter.com/count";
  document.head.appendChild(counter);
})();
