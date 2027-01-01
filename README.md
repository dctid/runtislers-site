# Runtislers

The website at https://runtislers.com/. Plain HTML, CSS and JavaScript: no build step and nothing to install.

## Analytics

GoatCounter: https://runtislers.goatcounter.com/

The tracking code is at the bottom of `header.js`, so any page that loads the header is counted.

## Layout

    index.html              Home page (Runtisler definition)
    header.js               Shared navigation, local links and analytics
    styles/main.css         All styles
    audio/                  Pronunciation MP3s
    images/                 Photos (for example images/dear-deer-friends/)
    red-and-goldie/         Dog pages
    zeus/
    henley/
    dear-deer-friends/      Deer photo gallery
    pack-pals/              Dog friends photo gallery
    copious-critters/       Other animals photo gallery
    memes/                  Shenantislers meme gallery
    in-loco-pupentis/      Word entry
    shenantislers/          Word entry
    portmenage-a-trois/     Word entry
    portorgy/               Word entry
    sitemap.xml, robots.txt For search engines

## View it locally

Open `index.html` in a browser.

## Run the tests

With Node.js 18 or newer, run this from the site folder:

    node --test

## Publish

Push to `main`. GitHub Actions (`.github/workflows/pages.yml`) runs the tests and deploys to GitHub Pages only if they pass.

One-time setup: in the repository, go to Settings → Pages and set Source to "GitHub Actions".

## Add a page

1. Make a folder with an `index.html` in it.
2. In the page, link `../styles/main.css` and put `<script src="../header.js"></script>` at the start of `<body>`.
3. Add a description, canonical link and preview tags in `<head>` (copy them from an existing page).
4. Add the address to `sitemap.xml`.
5. To show it in the navigation, add a link in `header.js`.

Write links to pages as folders, such as `../zeus/`. When you open the files locally, `header.js` adds `index.html` so they still work.

## Add a deer photo

1. Resize it (about 1600 px on the long side) and remove location data.
2. Put it in `images/dear-deer-friends/`.
3. Copy a `<figure>` block in `dear-deer-friends/index.html` and update the file name, size, description and caption.

## Search engines

Submit `https://runtislers.com/sitemap.xml` in Google Search Console.
