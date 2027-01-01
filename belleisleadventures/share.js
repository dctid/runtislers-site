const box = document.querySelector(".share");
const native = box.querySelector('[data-share="native"]');
const copy = box.querySelector('[data-share="copy"]');
native.hidden = !navigator.share;
native.onclick = () => navigator.share({ title: box.dataset.title, url: box.dataset.url }).catch(() => {});
copy.onclick = () => navigator.clipboard.writeText(box.dataset.url).then(() => (copy.textContent = "Link copied"));
