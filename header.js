(() => {
  const script = document.currentScript;
  // Folder this file is in (the site root), so links work from any page
  const root = new URL(".", script.src).href;

  script.insertAdjacentHTML("beforebegin", `
    <header>
      <nav aria-label="Main navigation">
        <a href="${root}index.html">Home</a>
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

// GoatCounter analytics
(() => {
  const counter = document.createElement("script");
  counter.async = true;
  counter.src = "https://gc.zgo.at/count.js";
  counter.dataset.goatcounter = "https://runtislers.goatcounter.com/count";
  document.head.appendChild(counter);
})();
