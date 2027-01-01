// Turns story issues into pages inside _site/
const fs = require("fs");
const { execFileSync } = require("child_process");

// The date heading in each story form says which page the story belongs to
const SECTIONS = {
  adventure: { dir: "belleisleadventures", name: "#BelleIsleAdventures" },
  wander: { dir: "wandertislers", name: "Wandertislers" },
};

const TRUSTED = ["OWNER", "MEMBER", "COLLABORATOR"];
const PHOTO = /https:\/\/(?:github\.com\/user-attachments\/assets|user-images\.githubusercontent\.com)\/[^\s"')>]+/g;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function parse(issue) {
  if (issue.pull_request || !TRUSTED.includes(issue.author_association)) return null;
  const body = (issue.body || "").replace(/\r/g, "");
  const m = body.match(/^### Date of the (adventure|wander)\n+(.+?)\n+### Story\n+([\s\S]*?)(?:\n+### Photos\n+([\s\S]*))?$/);
  if (!m) return null;
  const date = m[2].trim();
  const when = new Date(date + "T12:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(when) || when.toISOString().slice(0, 10) !== date) {
    console.log(`::warning::Story #${issue.number} skipped: date must be YYYY-MM-DD`);
    return null;
  }
  return {
    id: issue.number, title: issue.title, date, section: m[1],
    nice: when.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" }),
    text: m[3].trim(), photos: (m[4] || "").match(PHOTO) || [],
  };
}

const newestFirst = (a, b) => b.date.localeCompare(a.date) || b.id - a.id;

async function savePhotos(story, dir) {
  const saved = [];
  for (const [i, url] of story.photos.entries()) {
    const raw = `${dir}/raw`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      const video = (res.headers?.get("content-type") || "").startsWith("video/");
      const name = video ? `video-${i + 1}.mp4` : `photo-${i + 1}.jpg`;
      // Both paths shrink the file and remove hidden data such as GPS location
      if (video) {
        execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-map", "0:v:0", "-map", "0:a:0?",
          "-map_metadata", "-1", "-vf", "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
          "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart", `${dir}/${name}`]);
      } else {
        execFileSync("convert", [`${raw}[0]`, "-auto-orient", "-resize", "1600x1600>", "-strip", `${dir}/${name}`]);
      }
      saved.push(name);
    } catch (e) {
      console.log(`::warning::Story #${story.id}: attachment ${i + 1} skipped (${e.message})`);
    }
    fs.rmSync(raw, { force: true });
  }
  return saved;
}

function storyPage(s, photos) {
  const section = SECTIONS[s.section];
  const url = `https://runtislers.com/${section.dir}/${s.id}/`;
  const title = esc(s.title), summary = esc(s.text.replace(/\s+/g, " ").slice(0, 150));
  const cover = photos.find((p) => p.endsWith(".jpg"));
  const image = cover ? url + cover : "https://runtislers.com/runtislers.png";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} — ${section.name}</title>
  <meta name="description" content="${summary}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${summary}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="../../favicon.ico">
  <link rel="stylesheet" href="../../styles/main.css">
</head>
<body>
  <script src="../../header.js"></script>
  <main>
    <h1>${title}</h1>
    <p class="plural">${s.nice}</p>
${s.text.split(/\n{2,}/).map((p) => `    <p class="word-history story-text">${esc(p)}</p>`).join("\n")}
    <div class="gallery">
${photos.map((p, i) => p.endsWith(".mp4")
  ? `      <figure><video src="${p}" controls playsinline preload="metadata" style="display:block;width:100%;height:auto"></video></figure>`
  : `      <figure><img src="${p}" alt="${title}, photo ${i + 1}"></figure>`).join("\n")}
    </div>
    <p class="share" data-url="${url}" data-title="${title}">
      <button type="button" data-share="native" hidden>Share</button>
      <a href="sms:?&amp;body=${encodeURIComponent(s.title + " " + url)}">Text this story</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}">Post to Facebook</a>
      <a href="https://www.threads.net/intent/post?text=${encodeURIComponent(s.title + " " + url)}">Threads</a>
      <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(s.title + " " + url)}">X</a>
      <a href="https://bsky.app/intent/compose?text=${encodeURIComponent(s.title + " " + url)}">Bluesky</a>
      <a href="https://wa.me/?text=${encodeURIComponent(s.title + " " + url)}">WhatsApp</a>
      <a href="mailto:?subject=${encodeURIComponent(s.title)}&amp;body=${encodeURIComponent(url)}">Email</a>
      <button type="button" data-share="photos" hidden>Share photos</button>
      <button type="button" data-share="copy">Copy link</button>
    </p>
    <p><a href="../">All adventures</a></p>
  </main>
  <script src="../../belleisleadventures/share.js"></script>
</body>
</html>
`;
}

async function main() {
  const issues = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues?state=open&per_page=100&page=${page}`,
      { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } });
    if (!res.ok) throw new Error(`Could not read stories: ${res.status}`);
    const batch = await res.json();
    issues.push(...batch);
    if (batch.length < 100) break;
  }
  const stories = issues.map(parse).filter(Boolean).sort(newestFirst);
  for (const [key, section] of Object.entries(SECTIONS)) {
    const items = [];
    for (const s of stories.filter((story) => story.section === key)) {
      const dir = `_site/${section.dir}/${s.id}`;
      fs.mkdirSync(dir, { recursive: true });
      const photos = await savePhotos(s, dir);
      fs.writeFileSync(`${dir}/index.html`, storyPage(s, photos));
      const cover = photos.find((p) => p.endsWith(".jpg"));
      const thumb = cover ? `<img src="${s.id}/${cover}" alt="" loading="lazy">` : "";
      items.push(`<article class="adventure"><a href="${s.id}/">${thumb}<h2>${esc(s.title)}</h2></a><p class="plural">${s.nice}</p></article>`);
    }
    if (items.length) {
      const file = `_site/${section.dir}/index.html`;
      const html = fs.readFileSync(file, "utf8");
      fs.writeFileSync(file, html.replace(/<!-- stories -->[\s\S]*<!-- \/stories -->/, () => items.join("\n")));
    }
  }
}

module.exports = { parse, newestFirst, storyPage };
if (require.main === module) main();
