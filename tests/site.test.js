// Run from the site folder with:  node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { pathToFileURL } = require("url");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const pages = ["index.html", "belleisleadventures/index.html", "wandertislers/index.html", "dear-deer-friends/index.html",
"pack-pals/index.html",
  "copious-critters/index.html",
  "shenantislers/index.html", "memes/index.html",
  "in-loco-pupentis/index.html",
  "portmenage-a-trois/index.html", "portorgy/index.html"];
const address = (page) => "https://runtislers.com/" + page.replace("index.html", "");

// Every local href/src in a file must point to something that exists
function checkLinks(file, html, base) {
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"|new Audio\("[^"]+"\)/g)) {
    if (!ref || /^(https?:|\/\/|#|mailto:)/.test(ref)) continue;
    let target = path.join(root, base, ref.replace("${root}", "./"));
    if (ref.endsWith("/") || ref === "${root}") target = path.join(target, "index.html");
    assert.ok(fs.existsSync(target), `${file}: broken link ${ref}`);
  }
}

test("navigation links work", () => checkLinks("header.js", read("header.js"), "."));

for (const page of pages) {
  test(`${page}: links, images and audio exist`, () => {
    const html = read(page);
    const base = path.dirname(page);
    checkLinks(page, html, base);
    for (const [, ref] of html.matchAll(/new Audio\("([^"]+)"\)/g)) {
      assert.ok(fs.existsSync(path.join(root, base, ref)), `missing audio ${ref}`);
    }
  });

  test(`${page}: header, meta tags and sitemap`, () => {
    const html = read(page);
    assert.match(html, /<script src="[./]*header\.js">/);
    assert.match(html, /<meta name="description" content=".+">/);
    assert.ok(html.includes(`<link rel="canonical" href="${address(page)}">`), "canonical");
    assert.ok(read("sitemap.xml").includes(`<loc>${address(page)}</loc>`), "sitemap");
  });
}

test("images have descriptions", () => {
  for (const page of pages) {
    for (const [img] of read(page).matchAll(/<img\b[^>]*>/g)) {
      assert.match(img, /alt="[^"]+"/, `${page}: ${img}`);
    }
  }
});

// Run header.js against a stand-in page and return what happens to a folder link
function linkAfterHeader(pageUrl, scriptUrl) {
  const link = { href: new URL("zeus/", scriptUrl).href, setAttribute() {} };
  const ready = [];
  const script = {
    src: scriptUrl,
    insertAdjacentHTML() {},
    previousElementSibling: { querySelectorAll: () => [] },
  };
  vm.runInNewContext(read("header.js"), {
    URL,
    location: new URL(pageUrl),
    document: {
      currentScript: script,
      addEventListener: (event, fn) => ready.push(fn),
      querySelectorAll: () => [link],
      createElement: () => ({ dataset: {} }),
      head: { appendChild() {} },
    },
  });
  ready.forEach((fn) => fn());
  return link.href;
}

test("local files get index.html added to links", () => {
  const base = pathToFileURL(root + "/").href;
  assert.ok(linkAfterHeader(base + "index.html", base + "header.js").endsWith("zeus/index.html"));
});

test("the live site keeps clean links", () => {
  const base = "https://runtislers.com/";
  assert.strictEqual(linkAfterHeader(base, base + "header.js"), base + "zeus/");
});

test("header keeps the three dogs on top and the rest under Et Cetera-tislers", () => {
  const source = read("header.js");
  const [top, rest] = source.split('<details class="nav-more">');
  for (const page of ["red-and-goldie", "zeus", "henley"]) {
    assert.ok(top.includes(`\${root}${page}/`), page);
  }
  for (const page of ["dear-deer-friends", "pack-pals", "copious-critters", "memes"]) {
    assert.ok(rest.includes(`\${root}${page}/`), page);
  }
});

test("header.js loads the photo viewer", () => {
  const added = [];
  const script = {
    src: "https://runtislers.com/header.js",
    insertAdjacentHTML() {},
    previousElementSibling: { querySelectorAll: () => [] },
  };
  vm.runInNewContext(read("header.js"), {
    URL,
    location: new URL("https://runtislers.com/"),
    document: {
      currentScript: script,
      createElement: () => ({ dataset: {} }),
      head: { appendChild: (el) => added.push(el.src) },
    },
  });
  assert.ok(added.includes("https://runtislers.com/lightbox.js"));
});

// Run lightbox.js against a stand-in page holding one photo
function lightbox({ linked }) {
  const element = (extra) => ({
    on: {},
    addEventListener(event, fn) { this.on[event] = fn; },
    ...extra,
  });
  const link = linked ? element() : null;
  const photo = element({
    src: "zeus.jpg", alt: "Zeus", closest: () => link, setAttribute() {},
  });
  const large = {};
  const dialog = element({
    open: false,
    querySelector: () => large,
    showModal() { this.open = true; },
    close() { this.open = false; },
  });
  vm.runInNewContext(read("lightbox.js"), {
    document: {
      readyState: "complete",
      querySelectorAll: () => [photo],
      createElement: () => dialog,
      body: { appendChild() {} },
    },
  });
  return { photo, link, large, dialog };
}

const press = (extra) => {
  const event = { prevented: false, preventDefault() { this.prevented = true; }, ...extra };
  return event;
};

for (const linked of [true, false]) {
  test(`clicking a ${linked ? "linked" : "plain"} photo opens it, clicking again closes it`, () => {
    const { photo, link, large, dialog } = lightbox({ linked });
    const click = press();
    (link || photo).on.click(click);
    assert.ok(dialog.open && click.prevented);
    assert.strictEqual(large.src, "zeus.jpg");
    assert.strictEqual(large.alt, "Zeus");
    dialog.on.click();
    assert.ok(!dialog.open);
  });
}

test("Enter opens a plain photo from the keyboard", () => {
  const { photo, dialog } = lightbox({ linked: false });
  photo.on.keydown(press({ key: "Enter" }));
  assert.ok(dialog.open);
});

test("Ctrl-click still follows a photo's link", () => {
  const { link, dialog } = lightbox({ linked: true });
  const click = press({ ctrlKey: true });
  link.on.click(click);
  assert.ok(!dialog.open && !click.prevented);
});
test("adventures: trusted authors only, newest adventure date first", () => {
const { parse, newestFirst, storyPage } = require("../scripts/build-adventures.js");
const issue = (number, date, who = "OWNER") => ({ number, title: "<b>Walk</b>", author_association: who,
body: `### Date of the adventure\n\n${date}\n\n### Story\n\nHello\n\n### Photos\n\n_No response_` });
const list = [issue(1, "2026-08-01"), issue(2, "2025-01-01"), issue(3, "2026-12-01")].map(parse).sort(newestFirst);
assert.deepStrictEqual(list.map((s) => s.id), [3, 1, 2]);
assert.strictEqual(parse(issue(4, "2026-01-01", "NONE")), null);
assert.strictEqual(parse(issue(5, "2026-02-31")), null);
assert.ok(!storyPage(list[0], []).includes("<b>"));
});

test("the add link stays hidden until a device is switched on with #add", () => {
  const saved = {};
  const show = (hash) => {
    const link = { hidden: true };
    vm.runInNewContext(read("add-button.js"), {
      location: { hash },
      localStorage: {
        getItem: (k) => saved[k] ?? null,
        setItem: (k, v) => { saved[k] = v; },
        removeItem: (k) => { delete saved[k]; },
      },
      document: { querySelector: () => link },
      window: { addEventListener() {} },
    });
    return !link.hidden;
  };
  assert.strictEqual(show(""), false);
  assert.strictEqual(show("#add"), true);
  assert.strictEqual(show(""), true);
  assert.strictEqual(show("#hide"), false);
});
